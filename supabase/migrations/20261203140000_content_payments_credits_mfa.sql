-- ════════════════════════════════════════════════════════════════
-- 1. Contenu complet du PorteCV + stockage des médias
-- 2. Catalogue de prix côté serveur et commandes sécurisées
-- 3. Crédits (accès CVthèque, annonces Premium)
-- 4. Candidatures réelles
-- 5. Double authentification exigée par la base
-- À appliquer APRÈS 20261203120000_team_settings_billing.sql
-- ════════════════════════════════════════════════════════════════

-- ─────────── 1. PorteCV ───────────
ALTER TABLE public.portecv
  ADD COLUMN IF NOT EXISTS content JSONB,
  ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'medium';

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('portecv-media', 'portecv-media', true, 52428800)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "PorteCV media are public" ON storage.objects
  FOR SELECT USING (bucket_id = 'portecv-media');
CREATE POLICY "Users upload their own PorteCV media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portecv-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users update their own PorteCV media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'portecv-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users delete their own PorteCV media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'portecv-media' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ─────────── 2. Prix et commandes ───────────
CREATE TABLE IF NOT EXISTS public.price_catalog (
  code TEXT PRIMARY KEY,
  item_type TEXT NOT NULL CHECK (item_type IN ('job_posting', 'cv_pack', 'cv_unit')),
  name TEXT NOT NULL,
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  cv_credits INTEGER NOT NULL DEFAULT 0,
  -- nombre d'annonces Premium ; -1 = illimité
  job_credits INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true
);
ALTER TABLE public.price_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read prices" ON public.price_catalog FOR SELECT USING (true);

INSERT INTO public.price_catalog (code, item_type, name, unit_price, cv_credits, job_credits) VALUES
  ('annonce_premium',     'job_posting', 'Annonce Premium',       50000,   0,  1),
  ('annonces_illimitees', 'job_posting', 'Annonces illimitées',   95000,   0, -1),
  ('pack_cv_20',          'cv_pack',     'Pack 20 CV',            70000,  20,  0),
  ('pack_cv_50',          'cv_pack',     'Pack 50 CV',           140000,  50,  0),
  ('pack_cv_100',         'cv_pack',     'Pack 100 CV',          210000, 100,  0),
  ('cv_unitaire_medium',  'cv_unit',     'CV à l''unité (Medium)',  5000,   1,  0),
  ('cv_unitaire_premium', 'cv_unit',     'CV à l''unité (Premium)', 9000,   1,  0)
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, unit_price = EXCLUDED.unit_price,
  cv_credits = EXCLUDED.cv_credits, job_credits = EXCLUDED.job_credits;

ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS code TEXT REFERENCES public.price_catalog(code);
ALTER TABLE public.cart_items  ADD COLUMN IF NOT EXISTS code TEXT REFERENCES public.price_catalog(code);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_phone TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_reference TEXT;
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_valid;
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check CHECK (status IS NULL OR status IN ('pending', 'paid', 'cancelled', 'failed', 'refunded')) NOT VALID;

-- Les commandes ne sont plus créées directement par le navigateur (prix et statut falsifiables)
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN SELECT policyname, tablename FROM pg_policies
           WHERE schemaname = 'public' AND tablename IN ('orders', 'order_items') AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

-- Retrouve l'article du catalogue correspondant à une ligne de panier (anciens paniers sans code)
CREATE OR REPLACE FUNCTION public.catalog_code_for(_item_type TEXT, _item_name TEXT, _code TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN _code IS NOT NULL THEN _code
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ~ '100' THEN 'pack_cv_100'
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ~ '50' THEN 'pack_cv_50'
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ~ '20' THEN 'pack_cv_20'
    WHEN _item_type = 'cv_medium' THEN 'cv_unitaire_medium'
    WHEN _item_type = 'cv_premium' THEN 'cv_unitaire_premium'
    WHEN _item_type LIKE 'job_posting%' AND _item_name ILIKE '%illimit%' THEN 'annonces_illimitees'
    WHEN _item_type LIKE 'job_posting%' THEN 'annonce_premium'
  END
$$;

-- Crée une commande « en attente » à partir d'une liste d'articles, aux prix du catalogue
CREATE OR REPLACE FUNCTION public.create_order(_codes TEXT[], _quantities INTEGER[], _payment_method TEXT, _phone TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _order UUID;
  _ht INTEGER := 0;
  i INTEGER;
  c RECORD;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  IF _payment_method NOT IN ('airtel_money', 'mobicash') THEN RAISE EXCEPTION 'Moyen de paiement non accepté'; END IF;
  IF _phone !~ '^0?[67][0-9]{7}$' THEN RAISE EXCEPTION 'Numéro de téléphone invalide'; END IF;
  IF coalesce(array_length(_codes, 1), 0) = 0 THEN RAISE EXCEPTION 'Commande vide'; END IF;

  INSERT INTO orders (user_id, total_amount, currency, status, payment_method, payment_phone)
  VALUES (auth.uid(), 0, 'XAF', 'pending', _payment_method, _phone) RETURNING id INTO _order;

  FOR i IN 1 .. array_length(_codes, 1) LOOP
    SELECT * INTO c FROM price_catalog WHERE code = _codes[i] AND active;
    IF NOT FOUND THEN RAISE EXCEPTION 'Article inconnu : %', _codes[i]; END IF;
    IF coalesce(_quantities[i], 1) < 1 OR coalesce(_quantities[i], 1) > 20 THEN RAISE EXCEPTION 'Quantité invalide'; END IF;
    INSERT INTO order_items (order_id, item_type, item_name, quantity, unit_price, code)
    VALUES (_order, c.item_type, c.name, coalesce(_quantities[i], 1), c.unit_price, c.code);
    _ht := _ht + c.unit_price * coalesce(_quantities[i], 1);
  END LOOP;

  UPDATE orders SET total_amount = round(_ht * 1.18) WHERE id = _order; -- TVA 18 %
  RETURN _order;
END $$;

-- Transforme le panier de l'utilisateur en commande puis vide le panier
CREATE OR REPLACE FUNCTION public.create_order_from_cart(_payment_method TEXT, _phone TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _codes TEXT[];
  _qty INTEGER[];
  _order UUID;
BEGIN
  SELECT array_agg(catalog_code_for(item_type, item_name, code)), array_agg(coalesce(quantity, 1))
    INTO _codes, _qty FROM cart_items WHERE user_id = auth.uid();
  IF _codes IS NULL THEN RAISE EXCEPTION 'Panier vide'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_codes) x WHERE x IS NULL) THEN RAISE EXCEPTION 'Un article du panier est inconnu'; END IF;
  _order := create_order(_codes, _qty, _payment_method, _phone);
  DELETE FROM cart_items WHERE user_id = auth.uid();
  RETURN _order;
END $$;

CREATE OR REPLACE FUNCTION public.cancel_my_order(_order_id UUID)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE orders SET status = 'cancelled' WHERE id = _order_id AND user_id = auth.uid() AND status = 'pending';
$$;

-- ─────────── 3. Crédits ───────────
ALTER TABLE public.job_postings ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'basic';
ALTER TABLE public.job_postings DROP CONSTRAINT IF EXISTS job_postings_plan_check;
ALTER TABLE public.job_postings ADD CONSTRAINT job_postings_plan_check CHECK (plan IN ('basic', 'premium', 'illimite')) NOT VALID;
ALTER TABLE public.job_postings DROP CONSTRAINT IF EXISTS job_postings_status_valid;
ALTER TABLE public.job_postings DROP CONSTRAINT IF EXISTS job_postings_status_check;
ALTER TABLE public.job_postings ADD CONSTRAINT job_postings_status_check CHECK (status IS NULL OR status IN ('active', 'closed', 'draft', 'expired', 'pending_payment')) NOT VALID;

-- Profils de la CVthèque déjà consultés (clé = id de PorteCV ou identifiant de profil de démonstration)
CREATE TABLE IF NOT EXISTS public.cv_unlocks (
  recruiter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (recruiter_id, profile_key)
);
ALTER TABLE public.cv_unlocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Recruiters see their unlocks" ON public.cv_unlocks FOR SELECT TO authenticated USING (recruiter_id = auth.uid());

CREATE OR REPLACE FUNCTION public.my_credits()
RETURNS TABLE (cv_total INTEGER, cv_used INTEGER, job_total INTEGER, job_used INTEGER, unlimited_jobs BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH bought AS (
    SELECT coalesce(sum(c.cv_credits * coalesce(oi.quantity, 1)), 0)::int AS cv,
           coalesce(sum(CASE WHEN c.job_credits > 0 THEN c.job_credits * coalesce(oi.quantity, 1) ELSE 0 END), 0)::int AS jobs,
           coalesce(bool_or(c.job_credits = -1), false) AS unlimited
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

-- Consomme un crédit pour consulter un profil (gratuit s'il a déjà été consulté)
CREATE OR REPLACE FUNCTION public.unlock_cv(_profile_key TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cr RECORD;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM cv_unlocks WHERE recruiter_id = auth.uid() AND profile_key = _profile_key) THEN RETURN true; END IF;
  SELECT * INTO cr FROM my_credits();
  IF cr.cv_used >= cr.cv_total THEN RETURN false; END IF;
  INSERT INTO cv_unlocks (recruiter_id, profile_key) VALUES (auth.uid(), _profile_key);
  RETURN true;
END $$;

-- Une annonce Premium / Illimitée sans crédit reste « en attente de paiement »
CREATE OR REPLACE FUNCTION public.enforce_job_plan()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cr RECORD;
BEGIN
  IF NEW.plan = 'basic' THEN RETURN NEW; END IF;
  -- Appels serveur (service role, ex. mark_order_paid) : pas d'utilisateur, on fait confiance
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  -- Une annonce déjà payée garde son statut (fermer / rouvrir ne consomme pas de nouveau crédit)
  IF TG_OP = 'UPDATE' AND OLD.plan = NEW.plan AND coalesce(OLD.status, '') <> 'pending_payment' THEN RETURN NEW; END IF;
  SELECT * INTO cr FROM my_credits();
  IF cr.unlimited_jobs OR (NEW.plan = 'premium' AND cr.job_used < cr.job_total) THEN RETURN NEW; END IF;
  NEW.status := 'pending_payment';
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS job_postings_enforce_plan ON public.job_postings;
CREATE TRIGGER job_postings_enforce_plan BEFORE INSERT OR UPDATE OF plan, status ON public.job_postings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_job_plan();

-- Appelée par la fonction serveur de paiement (service role) quand l'opérateur confirme
CREATE OR REPLACE FUNCTION public.mark_order_paid(_order_id UUID, _reference TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _user UUID;
  _jobs INTEGER;
  _unlimited BOOLEAN;
BEGIN
  UPDATE orders SET status = 'paid', paid_at = now(), payment_reference = coalesce(_reference, payment_reference)
  WHERE id = _order_id AND status IN ('pending', 'failed') RETURNING user_id INTO _user;
  IF _user IS NULL THEN RETURN; END IF;

  -- Active les annonces qui attendaient ce paiement, dans la limite des crédits achetés
  SELECT coalesce(sum(CASE WHEN c.job_credits > 0 THEN c.job_credits * coalesce(oi.quantity, 1) ELSE 0 END), 0)::int,
         coalesce(bool_or(c.job_credits = -1), false)
    INTO _jobs, _unlimited
  FROM order_items oi JOIN price_catalog c ON c.code = oi.code WHERE oi.order_id = _order_id;

  IF _unlimited THEN
    UPDATE job_postings SET status = 'active' WHERE created_by = _user AND status = 'pending_payment';
  ELSIF _jobs > 0 THEN
    UPDATE job_postings SET status = 'active' WHERE id IN (
      SELECT id FROM job_postings WHERE created_by = _user AND status = 'pending_payment' AND plan = 'premium'
      ORDER BY created_at LIMIT _jobs);
  END IF;
END $$;

-- Échec signalé par l'opérateur (fonction serveur uniquement)
CREATE OR REPLACE FUNCTION public.mark_order_failed(_order_id UUID, _reference TEXT)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE orders SET status = 'failed', payment_reference = coalesce(_reference, payment_reference)
  WHERE id = _order_id AND status = 'pending';
$$;
REVOKE ALL ON FUNCTION public.mark_order_failed(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_order_paid(UUID, TEXT) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_order(TEXT[], INTEGER[], TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_from_cart(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_my_order(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_credits() TO authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_cv(TEXT) TO authenticated;

-- ─────────── 4. Candidatures ───────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'job_applications' AND cmd = 'INSERT') THEN
    CREATE POLICY "Students apply with their own profile" ON public.job_applications FOR INSERT TO authenticated
      WITH CHECK (EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid()));
  END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS job_applications_unique ON public.job_applications (job_id, student_id);

-- ─────────── 5. Double authentification ───────────
-- Si l'utilisateur a activé la 2FA, sa session doit être au niveau aal2 pour lire ou écrire ses données.
CREATE OR REPLACE FUNCTION public.mfa_satisfied()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors WHERE user_id = auth.uid() AND status = 'verified')
$$;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles', 'students', 'portecv', 'portecv_education', 'portecv_experience', 'portecv_languages',
    'portecv_projects', 'portecv_skills', 'orders', 'order_items', 'cart_items', 'job_postings', 'job_applications',
    'certifications', 'certification_documents', 'skill_proofs', 'company_recruiters', 'school_admins',
    'team_invitations', 'account_deletion_requests', 'cv_unlocks'] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS "MFA required" ON public.%I', t);
      EXECUTE format('CREATE POLICY "MFA required" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (public.mfa_satisfied()) WITH CHECK (public.mfa_satisfied())', t);
    END IF;
  END LOOP;
END $$;

-- ─────────── 6. Correctif : statut « certified » du PorteCV ───────────
-- La validation d'une certification passe le PorteCV en « certified », valeur refusée par l'ancienne contrainte.
ALTER TABLE public.portecv DROP CONSTRAINT IF EXISTS portecv_status_valid;
ALTER TABLE public.portecv ADD CONSTRAINT portecv_status_valid
  CHECK (status IS NULL OR status IN ('draft', 'published', 'archived', 'certified')) NOT VALID;
