-- ════════════════════════════════════════════════════════════════════════════
-- Paiement par transfert Mobile Money, vérifié par l'équipe PorteCV
--
-- Tant qu'il n'y a pas de contrat marchand avec Airtel / Moov :
--   1. le client crée sa commande (prix serveur, TVA incluse) ;
--   2. il envoie le montant au numéro de PorteCV et saisit l'identifiant de transaction
--      reçu par SMS (submit_payment_proof) ;
--   3. un administrateur (table platform_admins) vérifie le transfert sur le téléphone
--      de réception puis valide ou refuse (review_manual_payment).
-- La validation réutilise mark_order_paid : crédits, annonces en attente, facture.
--
-- Dépend de : 20261203140000 (orders, mark_order_paid), 20261204090000 (platform_admins),
-- 20261205090000 (push_notification, facultatif).
-- ════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_proof TEXT,
  ADD COLUMN IF NOT EXISTS proof_submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS review_note TEXT;

-- Un même identifiant de transaction ne peut payer qu'une commande
CREATE UNIQUE INDEX IF NOT EXISTS orders_payment_proof_unique
  ON public.orders (upper(payment_proof)) WHERE payment_proof IS NOT NULL;

-- Envoi d'une notification si la fonction existe (migration 20261205090000)
CREATE OR REPLACE FUNCTION public.try_push_notification(
  _user_id UUID, _type TEXT, _pref TEXT, _content TEXT, _link TEXT
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF to_regprocedure('public.push_notification(uuid,text,text,text,text)') IS NOT NULL THEN
    EXECUTE 'SELECT public.push_notification($1, $2, $3, $4, $5)' USING _user_id, _type, _pref, _content, _link;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.try_push_notification(UUID, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;

-- ─── Le client déclare son transfert ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.submit_payment_proof(_order_id UUID, _transaction_id TEXT)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _o RECORD; _tx TEXT := upper(btrim(coalesce(_transaction_id, ''))); _admin RECORD;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  SELECT * INTO _o FROM orders WHERE id = _order_id AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Commande introuvable'; END IF;
  IF _o.status <> 'pending' THEN RAISE EXCEPTION 'Cette commande n''attend plus de paiement'; END IF;
  IF _tx !~ '^[A-Z0-9][A-Z0-9.\-/]{5,39}$' THEN
    RAISE EXCEPTION 'Identifiant de transaction invalide : recopiez la référence du SMS de confirmation';
  END IF;

  BEGIN
    UPDATE orders SET payment_proof = _tx, proof_submitted_at = now(), review_note = NULL
    WHERE id = _order_id;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'Cet identifiant de transaction a déjà été utilisé pour une autre commande';
  END;

  FOR _admin IN SELECT user_id FROM platform_admins LOOP
    PERFORM try_push_notification(_admin.user_id, 'payment_proof', NULL,
      format('Paiement à vérifier : %s FCFA, réf. %s', to_char(_o.total_amount, 'FM999G999G999'), _tx),
      '/admin/paiements');
  END LOOP;
  RETURN 'submitted';
END $$;
GRANT EXECUTE ON FUNCTION public.submit_payment_proof(UUID, TEXT) TO authenticated;

-- ─── Liste des paiements à vérifier (équipe PorteCV) ──────────────────────────
CREATE OR REPLACE FUNCTION public.pending_manual_payments()
RETURNS TABLE (
  order_id UUID, created_at TIMESTAMPTZ, total_amount INTEGER, payment_method TEXT, payment_phone TEXT,
  payment_proof TEXT, proof_submitted_at TIMESTAMPTZ, review_note TEXT,
  buyer_email TEXT, buyer_name TEXT, company_name TEXT, items TEXT
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.id, o.created_at, o.total_amount::int, o.payment_method, o.payment_phone,
         o.payment_proof, o.proof_submitted_at, o.review_note,
         p.email, nullif(btrim(concat_ws(' ', p.first_name, p.last_name)), ''),
         (SELECT c.name FROM company_recruiters cr JOIN companies c ON c.id = cr.company_id
           WHERE cr.user_id = o.user_id LIMIT 1),
         (SELECT string_agg(oi.item_name || CASE WHEN coalesce(oi.quantity, 1) > 1 THEN ' ×' || oi.quantity ELSE '' END, ', ')
           FROM order_items oi WHERE oi.order_id = o.id)
  FROM orders o LEFT JOIN profiles p ON p.id = o.user_id
  WHERE is_platform_admin() AND o.status = 'pending'
  ORDER BY (o.payment_proof IS NULL), o.proof_submitted_at, o.created_at;
$$;
GRANT EXECUTE ON FUNCTION public.pending_manual_payments() TO authenticated;

-- ─── Validation ou refus par l'équipe PorteCV ─────────────────────────────────
CREATE OR REPLACE FUNCTION public.review_manual_payment(_order_id UUID, _approve BOOLEAN, _note TEXT DEFAULT NULL)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _o RECORD;
BEGIN
  IF NOT is_platform_admin() THEN RAISE EXCEPTION 'Réservé à l''équipe PorteCV'; END IF;
  SELECT * INTO _o FROM orders WHERE id = _order_id;
  IF NOT FOUND OR _o.status <> 'pending' THEN RAISE EXCEPTION 'Commande introuvable ou déjà traitée'; END IF;

  IF _approve THEN
    IF _o.payment_proof IS NULL THEN RAISE EXCEPTION 'Aucun identifiant de transaction saisi par le client'; END IF;
    PERFORM mark_order_paid(_order_id, _o.payment_proof);
    UPDATE orders SET reviewed_by = auth.uid(), reviewed_at = now(), review_note = _note WHERE id = _order_id;
    PERFORM try_push_notification(_o.user_id, 'payment_approved', NULL,
      format('Paiement de %s FCFA validé : votre commande est active', to_char(_o.total_amount, 'FM999G999G999')),
      '/facturation');
    RETURN 'paid';
  END IF;

  -- Refus : la commande reste « en attente » pour que le client corrige l'identifiant
  UPDATE orders SET payment_proof = NULL, proof_submitted_at = NULL,
         reviewed_by = auth.uid(), reviewed_at = now(),
         review_note = coalesce(nullif(btrim(_note), ''), 'Transfert introuvable avec cet identifiant')
  WHERE id = _order_id;
  PERFORM try_push_notification(_o.user_id, 'payment_rejected', NULL,
    format('Paiement non trouvé pour votre commande de %s FCFA : vérifiez l''identifiant de transaction',
           to_char(_o.total_amount, 'FM999G999G999')),
    '/facturation');
  RETURN 'rejected';
END $$;
GRANT EXECUTE ON FUNCTION public.review_manual_payment(UUID, BOOLEAN, TEXT) TO authenticated;

-- ─── Annonces illimitées : valables 12 mois après la validation du paiement ───
CREATE OR REPLACE FUNCTION public.my_credits()
RETURNS TABLE (cv_total INTEGER, cv_used INTEGER, job_total INTEGER, job_used INTEGER, unlimited_jobs BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH bought AS (
    SELECT coalesce(sum(c.cv_credits * coalesce(oi.quantity, 1)), 0)::int AS cv,
           coalesce(sum(CASE WHEN c.job_credits > 0 THEN c.job_credits * coalesce(oi.quantity, 1) ELSE 0 END), 0)::int AS jobs,
           coalesce(bool_or(c.job_credits = -1 AND coalesce(o.paid_at, o.created_at) > now() - interval '12 months'), false) AS unlimited
    FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN price_catalog c ON c.code = oi.code
    WHERE o.user_id = auth.uid() AND o.status = 'paid'
  )
  SELECT b.cv,
         (SELECT count(*)::int FROM cv_unlocks WHERE recruiter_id = auth.uid()),
         b.jobs,
         (SELECT count(*)::int FROM job_postings WHERE created_by = auth.uid() AND plan = 'premium' AND status <> 'pending_payment'),
         b.unlimited
  FROM bought b
$$;

-- ─── Activation des annonces par un admin ─────────────────────────────────────
-- mark_order_paid active les annonces « en attente de paiement » du client. Appelé par un
-- admin, le trigger ne doit pas recalculer les crédits de l'admin à la place du client.
CREATE OR REPLACE FUNCTION public.enforce_job_plan()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cr RECORD;
BEGIN
  IF NEW.plan = 'basic' THEN RETURN NEW; END IF;
  IF auth.uid() IS NULL OR is_platform_admin() THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' AND OLD.plan = NEW.plan AND coalesce(OLD.status, '') <> 'pending_payment' THEN RETURN NEW; END IF;
  SELECT * INTO cr FROM my_credits();
  IF cr.unlimited_jobs OR (NEW.plan = 'premium' AND cr.job_used < cr.job_total) THEN RETURN NEW; END IF;
  NEW.status := 'pending_payment';
  RETURN NEW;
END $$;
