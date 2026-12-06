-- ════════════════════════════════════════════════════════════════════════════
-- Recommandations de l'étude de marché (reports/Étude de marché PorteCV Gabon.md)
--
--  1. Prix : Premium à 25 000 FCFA, packs de profils certifiés (5 et 20), anciens packs retirés.
--  2. Paiement sur facture ou bon de commande (virement) pour les entreprises.
--  3. Numéro PNPE sur le profil étudiant, effectif salarié chiffré pour les entreprises.
--  4. Page publique de vérification (QR code) : ce que l'école a certifié, quand, par qui.
--  5. Convention de stage / contrat numérique à trois signataires (école, entreprise, étudiant).
--  6. Registre des stagiaires et apprentis par entreprise (quota de 5 %, Code du travail Art. 99 et 128).
--  7. Rapport d'insertion pour les écoles.
--
-- Dépend de : 20261203140000 (price_catalog, create_order), 20261206090000 (try_push_notification).
-- Les prix sont des hypothèses à tester (voir l'étude) : modifiables ici sans toucher au code.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. Prix ──────────────────────────────────────────────────────────────────
UPDATE public.price_catalog SET unit_price = 25000 WHERE code = 'annonce_premium';

INSERT INTO public.price_catalog (code, item_type, name, unit_price, cv_credits, job_credits) VALUES
  ('pack_certifie_5',  'cv_pack', 'Pack 5 profils certifiés',  20000,  5, 0),
  ('pack_certifie_20', 'cv_pack', 'Pack 20 profils certifiés', 60000, 20, 0)
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, unit_price = EXCLUDED.unit_price,
  cv_credits = EXCLUDED.cv_credits, active = true;

-- Anciens packs « accès à des CV » : plus vendus (les crédits déjà achetés restent valables)
UPDATE public.price_catalog SET active = false
WHERE code IN ('pack_cv_20', 'pack_cv_50', 'pack_cv_100', 'cv_unitaire_medium', 'cv_unitaire_premium');

CREATE OR REPLACE FUNCTION public.catalog_code_for(_item_type TEXT, _item_name TEXT, _code TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN _code IS NOT NULL THEN _code
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ILIKE '%certifi%' AND _item_name ~ '\m20\M' THEN 'pack_certifie_20'
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ILIKE '%certifi%' THEN 'pack_certifie_5'
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ~ '100' THEN 'pack_cv_100'
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ~ '50' THEN 'pack_cv_50'
    WHEN _item_type LIKE 'cv_pack%' AND _item_name ~ '20' THEN 'pack_cv_20'
    WHEN _item_type = 'cv_medium' THEN 'cv_unitaire_medium'
    WHEN _item_type = 'cv_premium' THEN 'cv_unitaire_premium'
    WHEN _item_type LIKE 'job_posting%' AND _item_name ILIKE '%illimit%' THEN 'annonces_illimitees'
    WHEN _item_type LIKE 'job_posting%' THEN 'annonce_premium'
  END
$$;

-- ─── 2. Paiement sur facture / bon de commande ───────────────────────────────
-- « invoice » : l'entreprise paie par virement ou bon de commande ; la référence du virement
-- est saisie comme preuve (submit_payment_proof) et validée par l'équipe (/admin/paiements).
CREATE OR REPLACE FUNCTION public.create_order(_codes TEXT[], _quantities INTEGER[], _payment_method TEXT, _phone TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _order UUID;
  _ht INTEGER := 0;
  i INTEGER;
  c RECORD;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  IF _payment_method NOT IN ('airtel_money', 'mobicash', 'invoice') THEN RAISE EXCEPTION 'Moyen de paiement non accepté'; END IF;
  IF _payment_method <> 'invoice' AND coalesce(_phone, '') !~ '^0?[67][0-9]{7}$' THEN RAISE EXCEPTION 'Numéro de téléphone invalide'; END IF;
  IF coalesce(array_length(_codes, 1), 0) = 0 THEN RAISE EXCEPTION 'Commande vide'; END IF;

  INSERT INTO orders (user_id, total_amount, currency, status, payment_method, payment_phone)
  VALUES (auth.uid(), 0, 'XAF', 'pending', _payment_method, nullif(_phone, '')) RETURNING id INTO _order;

  FOR i IN 1 .. array_length(_codes, 1) LOOP
    SELECT * INTO c FROM price_catalog WHERE code = _codes[i] AND active;
    IF NOT FOUND THEN RAISE EXCEPTION 'Article indisponible : %', _codes[i]; END IF;
    IF coalesce(_quantities[i], 1) < 1 OR coalesce(_quantities[i], 1) > 20 THEN RAISE EXCEPTION 'Quantité invalide'; END IF;
    INSERT INTO order_items (order_id, item_type, item_name, quantity, unit_price, code)
    VALUES (_order, c.item_type, c.name, coalesce(_quantities[i], 1), c.unit_price, c.code);
    _ht := _ht + c.unit_price * coalesce(_quantities[i], 1);
  END LOOP;

  UPDATE orders SET total_amount = round(_ht * 1.18) WHERE id = _order; -- TVA 18 %
  RETURN _order;
END $$;

-- ─── 3. Numéro PNPE et effectif ──────────────────────────────────────────────
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS pnpe_number TEXT;
ALTER TABLE public.students DROP CONSTRAINT IF EXISTS students_pnpe_number_format;
ALTER TABLE public.students ADD CONSTRAINT students_pnpe_number_format
  CHECK (pnpe_number IS NULL OR pnpe_number ~ '^[A-Za-z0-9/\- ]{4,30}$') NOT VALID;

-- Effectif salarié exact (la colonne employee_count existante est une tranche en texte)
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS headcount INTEGER CHECK (headcount IS NULL OR headcount >= 0);

-- ─── 4. Vérification publique (page /verifier/:studentId, ouverte par le QR code) ──
-- Ne renvoie rien si l'étudiant n'a pas de PorteCV publié ou certifié.
CREATE OR REPLACE FUNCTION public.public_verification(_student_id UUID)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'student_id', s.id,
    'name', nullif(btrim(concat_ws(' ', p.first_name, p.last_name)), ''),
    'level', s.level,
    'field_of_study', s.field_of_study,
    'school', CASE WHEN sc.id IS NULL THEN NULL ELSE jsonb_build_object('name', sc.name, 'city', sc.city, 'verified', coalesce(sc.verified, false), 'logo_url', sc.logo_url) END,
    'portecv_status', pc.status,
    'pnpe_registered', s.pnpe_number IS NOT NULL,
    'certifications', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'title', c.title, 'type', c.type, 'validated_at', c.validated_at,
        'validated_by', nullif(btrim(concat_ws(' ', vp.first_name, vp.last_name)), ''),
        'badge_id', c.badge_id
      ) ORDER BY c.validated_at DESC)
      FROM certifications c LEFT JOIN profiles vp ON vp.id = c.validated_by
      WHERE c.student_id = s.id AND c.status IN ('approved', 'validated')
    ), '[]'::jsonb),
    'checked_at', now()
  )
  FROM students s
  JOIN profiles p ON p.id = s.user_id
  LEFT JOIN schools sc ON sc.id = s.school_id
  JOIN LATERAL (
    SELECT status FROM portecv WHERE student_id = s.id AND status IN ('published', 'certified')
    ORDER BY (status = 'certified') DESC, updated_at DESC NULLS LAST LIMIT 1
  ) pc ON true
  WHERE s.id = _student_id;
$$;
GRANT EXECUTE ON FUNCTION public.public_verification(UUID) TO anon, authenticated;

-- ─── 5. Conventions de stage et contrats (trois signataires) ─────────────────
CREATE TABLE IF NOT EXISTS public.internship_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL DEFAULT 'stage_academique'
    CHECK (kind IN ('stage_academique', 'stage_insertion', 'apprentissage', 'professionnalisation')),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.job_postings(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  missions TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  weekly_hours INTEGER CHECK (weekly_hours IS NULL OR weekly_hours BETWEEN 1 AND 60),
  location TEXT,
  company_tutor TEXT,
  school_referent TEXT,
  allowance_fcfa INTEGER CHECK (allowance_fcfa IS NULL OR allowance_fcfa >= 0),
  cnss_affiliation BOOLEAN NOT NULL DEFAULT false,   -- Art. 119 : affiliation aux risques professionnels
  status TEXT NOT NULL DEFAULT 'pending_signatures'
    CHECK (status IN ('draft', 'pending_signatures', 'signed', 'cancelled', 'completed')),
  student_signed_at TIMESTAMPTZ, student_signer TEXT,
  company_signed_at TIMESTAMPTZ, company_signer TEXT,
  school_signed_at TIMESTAMPTZ,  school_signer TEXT,
  created_by UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);
CREATE INDEX IF NOT EXISTS internship_agreements_company_idx ON public.internship_agreements (company_id, start_date);
CREATE INDEX IF NOT EXISTS internship_agreements_school_idx ON public.internship_agreements (school_id, start_date);
CREATE INDEX IF NOT EXISTS internship_agreements_student_idx ON public.internship_agreements (student_id);
ALTER TABLE public.internship_agreements ENABLE ROW LEVEL SECURITY;

-- Rôle de l'utilisateur courant dans une convention
CREATE OR REPLACE FUNCTION public.agreement_party(_student_id UUID, _company_id UUID, _school_id UUID)
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM students WHERE id = _student_id AND user_id = auth.uid()) THEN 'student'
    WHEN EXISTS (SELECT 1 FROM company_recruiters WHERE company_id = _company_id AND user_id = auth.uid()) THEN 'company'
    WHEN _school_id IS NOT NULL AND EXISTS (SELECT 1 FROM school_admins WHERE school_id = _school_id AND user_id = auth.uid()) THEN 'school'
  END
$$;

DROP POLICY IF EXISTS "agreements_parties_read" ON public.internship_agreements;
CREATE POLICY "agreements_parties_read" ON public.internship_agreements FOR SELECT TO authenticated
  USING (agreement_party(student_id, company_id, school_id) IS NOT NULL OR is_platform_admin());

-- Création : l'entreprise ou l'école (l'étudiant demande à l'une d'elles)
DROP POLICY IF EXISTS "agreements_company_or_school_insert" ON public.internship_agreements;
CREATE POLICY "agreements_company_or_school_insert" ON public.internship_agreements FOR INSERT TO authenticated
  WITH CHECK (agreement_party(student_id, company_id, school_id) IN ('company', 'school'));

-- Modification du contenu tant que la convention n'est pas signée par tous (les signatures sont alors remises à zéro)
DROP POLICY IF EXISTS "agreements_parties_update" ON public.internship_agreements;
CREATE POLICY "agreements_parties_update" ON public.internship_agreements FOR UPDATE TO authenticated
  USING (agreement_party(student_id, company_id, school_id) IN ('company', 'school') AND status IN ('draft', 'pending_signatures'))
  WITH CHECK (agreement_party(student_id, company_id, school_id) IN ('company', 'school'));

CREATE OR REPLACE FUNCTION public.agreements_before_write()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- L'école est celle de l'étudiant, sauf si elle est déjà renseignée
  IF NEW.school_id IS NULL THEN SELECT school_id INTO NEW.school_id FROM students WHERE id = NEW.student_id; END IF;
  IF TG_OP = 'UPDATE' THEN
    NEW.updated_at := now();
    -- Les signatures ne se modifient que par sign_agreement
    IF current_setting('portecv.signing', true) IS DISTINCT FROM 'on' THEN
      IF (NEW.title, NEW.missions, NEW.start_date, NEW.end_date, NEW.weekly_hours, NEW.location, NEW.company_tutor,
          NEW.school_referent, NEW.allowance_fcfa, NEW.cnss_affiliation, NEW.kind)
         IS DISTINCT FROM
         (OLD.title, OLD.missions, OLD.start_date, OLD.end_date, OLD.weekly_hours, OLD.location, OLD.company_tutor,
          OLD.school_referent, OLD.allowance_fcfa, OLD.cnss_affiliation, OLD.kind) THEN
        NEW.student_signed_at := NULL; NEW.student_signer := NULL;
        NEW.company_signed_at := NULL; NEW.company_signer := NULL;
        NEW.school_signed_at := NULL;  NEW.school_signer := NULL;
        IF NEW.status = 'signed' THEN NEW.status := 'pending_signatures'; END IF;
      ELSE
        NEW.student_signed_at := OLD.student_signed_at; NEW.student_signer := OLD.student_signer;
        NEW.company_signed_at := OLD.company_signed_at; NEW.company_signer := OLD.company_signer;
        NEW.school_signed_at := OLD.school_signed_at;   NEW.school_signer := OLD.school_signer;
      END IF;
    END IF;
  ELSE
    NEW.student_signed_at := NULL; NEW.company_signed_at := NULL; NEW.school_signed_at := NULL;
    NEW.student_signer := NULL; NEW.company_signer := NULL; NEW.school_signer := NULL;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS internship_agreements_before_write ON public.internship_agreements;
CREATE TRIGGER internship_agreements_before_write BEFORE INSERT OR UPDATE ON public.internship_agreements
  FOR EACH ROW EXECUTE FUNCTION public.agreements_before_write();

-- Signature électronique simple : horodatage + nom du signataire connecté
CREATE OR REPLACE FUNCTION public.sign_agreement(_agreement_id UUID)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a RECORD; _role TEXT; _name TEXT; _done BOOLEAN; _u RECORD;
BEGIN
  SELECT * INTO a FROM internship_agreements WHERE id = _agreement_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Convention introuvable'; END IF;
  _role := agreement_party(a.student_id, a.company_id, a.school_id);
  IF _role IS NULL THEN RAISE EXCEPTION 'Vous n''êtes pas partie à cette convention'; END IF;
  IF a.status NOT IN ('draft', 'pending_signatures') THEN RAISE EXCEPTION 'Cette convention ne peut plus être signée'; END IF;
  SELECT nullif(btrim(concat_ws(' ', first_name, last_name)), '') INTO _name FROM profiles WHERE id = auth.uid();
  _name := coalesce(_name, (SELECT email FROM profiles WHERE id = auth.uid()));

  PERFORM set_config('portecv.signing', 'on', true);
  IF _role = 'student' THEN
    UPDATE internship_agreements SET student_signed_at = now(), student_signer = _name, status = 'pending_signatures' WHERE id = a.id;
  ELSIF _role = 'company' THEN
    UPDATE internship_agreements SET company_signed_at = now(), company_signer = _name, status = 'pending_signatures' WHERE id = a.id;
  ELSE
    UPDATE internship_agreements SET school_signed_at = now(), school_signer = _name, status = 'pending_signatures' WHERE id = a.id;
  END IF;

  SELECT (student_signed_at IS NOT NULL AND company_signed_at IS NOT NULL AND (school_id IS NULL OR school_signed_at IS NOT NULL))
    INTO _done FROM internship_agreements WHERE id = a.id;
  IF _done THEN
    UPDATE internship_agreements SET status = 'signed' WHERE id = a.id;
    -- Prévenir les trois parties
    FOR _u IN
      SELECT user_id FROM students WHERE id = a.student_id
      UNION SELECT user_id FROM company_recruiters WHERE company_id = a.company_id
      UNION SELECT user_id FROM school_admins WHERE school_id = a.school_id
    LOOP
      PERFORM try_push_notification(_u.user_id, 'agreement_signed', NULL,
        format('Convention « %s » signée par les trois parties', a.title), '/conventions/' || a.id);
    END LOOP;
  END IF;
  PERFORM set_config('portecv.signing', 'off', true);
  RETURN CASE WHEN _done THEN 'signed' ELSE 'pending_signatures' END;
END $$;
GRANT EXECUTE ON FUNCTION public.sign_agreement(UUID) TO authenticated;

-- Annulation par l'entreprise ou l'école (avant la fin)
CREATE OR REPLACE FUNCTION public.cancel_agreement(_agreement_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a RECORD;
BEGIN
  SELECT * INTO a FROM internship_agreements WHERE id = _agreement_id;
  IF NOT FOUND OR agreement_party(a.student_id, a.company_id, a.school_id) NOT IN ('company', 'school') THEN
    RAISE EXCEPTION 'Convention introuvable';
  END IF;
  PERFORM set_config('portecv.signing', 'on', true);
  UPDATE internship_agreements SET status = 'cancelled' WHERE id = a.id AND status <> 'completed';
  PERFORM set_config('portecv.signing', 'off', true);
END $$;
GRANT EXECUTE ON FUNCTION public.cancel_agreement(UUID) TO authenticated;

-- Prévenir les autres parties à la création
CREATE OR REPLACE FUNCTION public.notify_agreement_created()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _u RECORD;
BEGIN
  FOR _u IN
    SELECT user_id FROM students WHERE id = NEW.student_id
    UNION SELECT user_id FROM company_recruiters WHERE company_id = NEW.company_id
    UNION SELECT user_id FROM school_admins WHERE school_id = NEW.school_id
  LOOP
    IF _u.user_id IS DISTINCT FROM auth.uid() THEN
      PERFORM try_push_notification(_u.user_id, 'agreement_to_sign', NULL,
        format('Convention à signer : « %s »', NEW.title), '/conventions/' || NEW.id);
    END IF;
  END LOOP;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS internship_agreements_notify ON public.internship_agreements;
CREATE TRIGGER internship_agreements_notify AFTER INSERT ON public.internship_agreements
  FOR EACH ROW EXECUTE FUNCTION public.notify_agreement_created();

-- Noms lisibles pour l'affichage d'une convention (les parties ne voient pas forcément les profils des autres)
CREATE OR REPLACE FUNCTION public.agreement_details(_agreement_id UUID)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT to_jsonb(a) || jsonb_build_object(
    'my_role', agreement_party(a.student_id, a.company_id, a.school_id),
    'student_name', nullif(btrim(concat_ws(' ', p.first_name, p.last_name)), ''),
    'student_email', p.email,
    'student_level', s.level, 'student_field', s.field_of_study, 'student_pnpe', s.pnpe_number,
    'company_name', c.name, 'company_city', c.city, 'company_rccm', c.rccm, 'company_nif', c.nif,
    'school_name', sc.name, 'school_city', sc.city
  )
  FROM internship_agreements a
  JOIN students s ON s.id = a.student_id
  JOIN profiles p ON p.id = s.user_id
  JOIN companies c ON c.id = a.company_id
  LEFT JOIN schools sc ON sc.id = a.school_id
  WHERE a.id = _agreement_id
    AND (agreement_party(a.student_id, a.company_id, a.school_id) IS NOT NULL OR is_platform_admin());
$$;
GRANT EXECUTE ON FUNCTION public.agreement_details(UUID) TO authenticated;

-- Liste des conventions de l'utilisateur courant (tous rôles confondus)
CREATE OR REPLACE FUNCTION public.my_agreements()
RETURNS SETOF JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT agreement_details(a.id)
  FROM internship_agreements a
  WHERE agreement_party(a.student_id, a.company_id, a.school_id) IS NOT NULL
  ORDER BY a.start_date DESC, a.created_at DESC;
$$;
GRANT EXECUTE ON FUNCTION public.my_agreements() TO authenticated;

-- Pour créer une convention, l'entreprise ou l'école retrouve l'étudiant par e-mail
CREATE OR REPLACE FUNCTION public.find_student_for_agreement(_email TEXT)
RETURNS TABLE (student_id UUID, name TEXT, school_id UUID, school_name TEXT, level TEXT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, nullif(btrim(concat_ws(' ', p.first_name, p.last_name)), ''), s.school_id, sc.name, s.level
  FROM profiles p JOIN students s ON s.user_id = p.id LEFT JOIN schools sc ON sc.id = s.school_id
  WHERE lower(p.email) = lower(btrim(_email))
    AND (EXISTS (SELECT 1 FROM company_recruiters WHERE user_id = auth.uid())
         OR EXISTS (SELECT 1 FROM school_admins WHERE user_id = auth.uid() AND school_id = s.school_id))
  LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.find_student_for_agreement(TEXT) TO authenticated;

-- ─── 6. Registre des stagiaires et apprentis (entreprise) ────────────────────
-- Quota légal : au moins 5 % de l'effectif en apprentis pour les entreprises de plus de 20 salariés
-- installées depuis au moins 3 ans (Art. 99) ; même logique pour les contrats de professionnalisation (Art. 128).
CREATE OR REPLACE FUNCTION public.company_registry(_year INTEGER DEFAULT NULL)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH me AS (
    SELECT c.* FROM companies c JOIN company_recruiters cr ON cr.company_id = c.id
    WHERE cr.user_id = auth.uid() LIMIT 1
  ), rows AS (
    SELECT a.*, nullif(btrim(concat_ws(' ', p.first_name, p.last_name)), '') AS student_name, sc.name AS school_name
    FROM internship_agreements a
    JOIN me ON me.id = a.company_id
    JOIN students s ON s.id = a.student_id JOIN profiles p ON p.id = s.user_id
    LEFT JOIN schools sc ON sc.id = a.school_id
    WHERE a.status IN ('signed', 'completed')
      AND (_year IS NULL OR (extract(year FROM a.start_date) <= _year AND extract(year FROM a.end_date) >= _year))
  )
  SELECT jsonb_build_object(
    'company', (SELECT jsonb_build_object('id', id, 'name', name, 'headcount', headcount, 'employee_count', employee_count) FROM me),
    'active_today', (SELECT count(*) FROM rows WHERE current_date BETWEEN start_date AND end_date),
    'active_apprentices', (SELECT count(*) FROM rows WHERE kind IN ('apprentissage', 'professionnalisation') AND current_date BETWEEN start_date AND end_date),
    'rows', coalesce((SELECT jsonb_agg(jsonb_build_object(
      'id', id, 'kind', kind, 'title', title, 'student_name', student_name, 'school_name', school_name,
      'start_date', start_date, 'end_date', end_date, 'allowance_fcfa', allowance_fcfa,
      'cnss_affiliation', cnss_affiliation, 'status', status) ORDER BY start_date DESC) FROM rows), '[]'::jsonb)
  );
$$;
GRANT EXECUTE ON FUNCTION public.company_registry(INTEGER) TO authenticated;

-- ─── 7. Rapport d'insertion (école) ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.school_insertion_report(_from DATE DEFAULT NULL, _to DATE DEFAULT NULL)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH sch AS (SELECT get_user_school_id(auth.uid()) AS id),
  st AS (SELECT s.* FROM students s, sch WHERE s.school_id = sch.id),
  win AS (SELECT coalesce(_from, date '2000-01-01') AS f, coalesce(_to, current_date) AS t)
  SELECT jsonb_build_object(
    'school_id', (SELECT id FROM sch),
    'students', (SELECT count(*) FROM st),
    'portecv_published', (SELECT count(DISTINCT pc.student_id) FROM portecv pc JOIN st ON st.id = pc.student_id WHERE pc.status IN ('published', 'certified')),
    'students_certified', (SELECT count(DISTINCT c.student_id) FROM certifications c JOIN st ON st.id = c.student_id WHERE c.status IN ('approved', 'validated')),
    'profiles_viewed_by_recruiters', (SELECT count(DISTINCT u.profile_key) FROM cv_unlocks u, win WHERE u.profile_key IN (SELECT id::text FROM st) AND u.created_at::date BETWEEN win.f AND win.t),
    'recruiter_views', (SELECT count(*) FROM cv_unlocks u, win WHERE u.profile_key IN (SELECT id::text FROM st) AND u.created_at::date BETWEEN win.f AND win.t),
    'applications', (SELECT count(*) FROM job_applications ja, win WHERE ja.student_id IN (SELECT id FROM st) AND ja.created_at::date BETWEEN win.f AND win.t),
    'applications_shortlisted', (SELECT count(*) FROM job_applications ja, win WHERE ja.student_id IN (SELECT id FROM st) AND ja.status IN ('shortlisted', 'interview', 'offer', 'hired') AND ja.created_at::date BETWEEN win.f AND win.t),
    'hired', (SELECT count(*) FROM job_applications ja, win WHERE ja.student_id IN (SELECT id FROM st) AND ja.status = 'hired' AND ja.created_at::date BETWEEN win.f AND win.t),
    'agreements_signed', (SELECT count(*) FROM internship_agreements a, win WHERE a.student_id IN (SELECT id FROM st) AND a.status IN ('signed', 'completed') AND a.start_date BETWEEN win.f AND win.t),
    'companies_hosting', (SELECT count(DISTINCT a.company_id) FROM internship_agreements a, win WHERE a.student_id IN (SELECT id FROM st) AND a.status IN ('signed', 'completed') AND a.start_date BETWEEN win.f AND win.t),
    'from', (SELECT f FROM win), 'to', (SELECT t FROM win)
  )
  WHERE (SELECT id FROM sch) IS NOT NULL;
$$;
GRANT EXECUTE ON FUNCTION public.school_insertion_report(DATE, DATE) TO authenticated;

-- ─── 8. Crédits : seuls les profils certifiés par l'école consomment un crédit ───
-- Cohérent avec l'offre « packs de profils certifiés » : ouvrir un profil non certifié
-- (ou un profil d'exemple) est gratuit ; ouvrir un profil certifié décompte un crédit, une seule fois.
ALTER TABLE public.cv_unlocks ADD COLUMN IF NOT EXISTS charged BOOLEAN NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.is_certified_profile(_profile_key TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _profile_key ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' AND (
    EXISTS (SELECT 1 FROM certifications WHERE student_id::text = _profile_key AND status IN ('approved', 'validated'))
    OR EXISTS (SELECT 1 FROM portecv WHERE student_id::text = _profile_key AND status = 'certified')
  )
$$;

CREATE OR REPLACE FUNCTION public.unlock_cv(_profile_key TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cr RECORD; _certified BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM cv_unlocks WHERE recruiter_id = auth.uid() AND profile_key = _profile_key) THEN RETURN true; END IF;
  _certified := is_certified_profile(_profile_key);
  IF _certified THEN
    SELECT * INTO cr FROM my_credits();
    IF cr.cv_used >= cr.cv_total THEN RETURN false; END IF;
  END IF;
  INSERT INTO cv_unlocks (recruiter_id, profile_key, charged) VALUES (auth.uid(), _profile_key, _certified);
  RETURN true;
END $$;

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
         (SELECT count(*)::int FROM cv_unlocks WHERE recruiter_id = auth.uid() AND charged),
         b.jobs,
         (SELECT count(*)::int FROM job_postings WHERE created_by = auth.uid() AND plan = 'premium' AND status <> 'pending_payment'),
         b.unlimited
  FROM bought b
$$;
