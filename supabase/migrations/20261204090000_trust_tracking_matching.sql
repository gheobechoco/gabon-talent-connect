-- ════════════════════════════════════════════════════════════════
-- Confiance, suivi et matching (idées retenues de l'analyse concurrentielle)
--  1. Suivi transparent des candidatures (étapes + historique + notifications)
--  2. Offres honnêtes : salaire obligatoire, avantages, secteur, fraîcheur, expiration
--  3. Entreprises vérifiées (RCCM / NIF) validées par l'équipe PorteCV
--  4. Matching par compétences : les meilleurs profils pour une offre
--  5. Baromètre de l'emploi (statistiques publiques agrégées)
--  6. Alertes emploi (e-mail / WhatsApp)
-- À appliquer APRÈS 20261203140000_content_payments_credits_mfa.sql
-- ════════════════════════════════════════════════════════════════

-- ─────────── 0. Administrateurs de la plateforme ───────────
CREATE TABLE IF NOT EXISTS public.platform_admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins see themselves" ON public.platform_admins FOR SELECT TO authenticated USING (user_id = auth.uid());
-- Ajout d'un administrateur : à faire dans le SQL Editor (service role)
--   INSERT INTO public.platform_admins (user_id) SELECT id FROM auth.users WHERE email = 'admin@portecv.ga';

CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM platform_admins WHERE user_id = auth.uid())
$$;

-- Recruteur rattaché à l'entreprise qui a publié l'offre
CREATE OR REPLACE FUNCTION public.is_job_recruiter(_job_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM job_postings jp JOIN company_recruiters cr ON cr.company_id = jp.company_id
    WHERE jp.id = _job_id AND cr.user_id = auth.uid()
  )
$$;

-- ─────────── 1. Suivi des candidatures ───────────
ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS viewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS status_changed_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS recruiter_note TEXT;          -- visible du recruteur uniquement (voir vue plus bas)

ALTER TABLE public.job_applications DROP CONSTRAINT IF EXISTS job_applications_status_check;
ALTER TABLE public.job_applications ADD CONSTRAINT job_applications_status_check CHECK (status IS NULL OR status IN (
  'pending',             -- reçue
  'viewed',              -- vue par le recruteur
  'shortlisted',         -- présélectionnée
  'interview',           -- entretien proposé
  'interview_confirmed', -- entretien confirmé par le candidat
  'offer',               -- proposition d'embauche
  'hired',               -- recruté(e)
  'rejected',            -- non retenue
  'withdrawn'            -- retirée par le candidat
)) NOT VALID;

CREATE TABLE IF NOT EXISTS public.application_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.job_applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  message TEXT,              -- message optionnel adressé au candidat
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS application_events_app_idx ON public.application_events (application_id, created_at);
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Candidates see their application history" ON public.application_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM job_applications a JOIN students s ON s.id = a.student_id
                 WHERE a.id = application_id AND s.user_id = auth.uid()));
CREATE POLICY "Recruiters see history of their jobs" ON public.application_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM job_applications a WHERE a.id = application_id AND public.is_job_recruiter(a.job_id)));

-- L'ancienne règle « FOR ALL » laissait le candidat modifier son propre statut (ex. se déclarer « recruté »).
DROP POLICY IF EXISTS "Students can manage own applications" ON public.job_applications;
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies
           WHERE schemaname = 'public' AND tablename = 'job_applications' AND cmd IN ('ALL', 'UPDATE')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.job_applications', p.policyname);
  END LOOP;
END $$;
CREATE POLICY "Students see their applications" ON public.job_applications FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM students s WHERE s.id = student_id AND s.user_id = auth.uid()));
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'job_applications' AND cmd = 'INSERT') THEN
    CREATE POLICY "Students apply with their own profile" ON public.job_applications FOR INSERT TO authenticated
      WITH CHECK (EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid()));
  END IF;
END $$;

-- Historique automatique : chaque changement de statut est journalisé
CREATE OR REPLACE FUNCTION public.log_application_status()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO application_events (application_id, status, created_by) VALUES (NEW.id, coalesce(NEW.status, 'pending'), auth.uid());
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.status_changed_at := now();
    INSERT INTO application_events (application_id, status, message, created_by)
    VALUES (NEW.id, NEW.status, current_setting('portecv.status_message', true), auth.uid());
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS job_applications_log_insert ON public.job_applications;
CREATE TRIGGER job_applications_log_insert AFTER INSERT ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.log_application_status();
DROP TRIGGER IF EXISTS job_applications_log_update ON public.job_applications;
CREATE TRIGGER job_applications_log_update BEFORE UPDATE OF status ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.log_application_status();

-- Le recruteur fait avancer une candidature (seules les transitions logiques sont permises)
CREATE OR REPLACE FUNCTION public.set_application_status(_application_id UUID, _status TEXT, _message TEXT DEFAULT NULL)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a RECORD; _student_user UUID; _title TEXT;
BEGIN
  SELECT * INTO a FROM job_applications WHERE id = _application_id;
  IF NOT FOUND OR NOT is_job_recruiter(a.job_id) THEN RAISE EXCEPTION 'Candidature introuvable'; END IF;
  IF _status NOT IN ('viewed', 'shortlisted', 'interview', 'offer', 'hired', 'rejected') THEN RAISE EXCEPTION 'Statut non autorisé'; END IF;
  IF a.status IN ('withdrawn', 'hired') THEN RAISE EXCEPTION 'Cette candidature est close'; END IF;
  IF a.status = _status THEN RETURN _status; END IF;

  PERFORM set_config('portecv.status_message', coalesce(_message, ''), true);
  UPDATE job_applications SET status = _status,
         viewed_at = coalesce(viewed_at, now()) WHERE id = _application_id;
  UPDATE job_postings SET last_activity_at = now() WHERE id = a.job_id;

  -- Notification dans l'application (l'e-mail est envoyé par la fonction serveur « notify »)
  SELECT s.user_id, jp.title INTO _student_user, _title
  FROM students s, job_postings jp WHERE s.id = a.student_id AND jp.id = a.job_id;
  INSERT INTO notifications (user_id, type, content, link)
  VALUES (_student_user, 'application_status',
          format('Votre candidature « %s » : %s', _title, CASE _status
            WHEN 'viewed' THEN 'vue par le recruteur'
            WHEN 'shortlisted' THEN 'présélectionnée'
            WHEN 'interview' THEN 'entretien proposé'
            WHEN 'offer' THEN 'proposition d''embauche'
            WHEN 'hired' THEN 'vous êtes retenu(e) !'
            WHEN 'rejected' THEN 'non retenue cette fois' END),
          '/dashboard/applications');
  RETURN _status;
END $$;

-- Le candidat confirme un entretien ou retire sa candidature
CREATE OR REPLACE FUNCTION public.update_my_application(_application_id UUID, _status TEXT)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a RECORD;
BEGIN
  SELECT ja.* INTO a FROM job_applications ja JOIN students s ON s.id = ja.student_id
  WHERE ja.id = _application_id AND s.user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Candidature introuvable'; END IF;
  IF _status = 'interview_confirmed' AND a.status = 'interview'
     OR _status = 'withdrawn' AND a.status NOT IN ('hired', 'rejected', 'withdrawn') THEN
    UPDATE job_applications SET status = _status WHERE id = _application_id;
    RETURN _status;
  END IF;
  RAISE EXCEPTION 'Action impossible à cette étape';
END $$;

-- ─────────── 2. Offres honnêtes et à jour ───────────
ALTER TABLE public.job_postings
  ADD COLUMN IF NOT EXISTS sector TEXT,
  ADD COLUMN IF NOT EXISTS salary_period TEXT NOT NULL DEFAULT 'mois',   -- mois | stage (indemnité) | mission
  ADD COLUMN IF NOT EXISTS benefits TEXT[] NOT NULL DEFAULT '{}',        -- transport, assurance santé, logement…
  ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS filled_at TIMESTAMPTZ;

-- Fourchette de rémunération obligatoire pour toute nouvelle offre publiée, expiration par défaut à 60 jours
CREATE OR REPLACE FUNCTION public.enforce_job_quality()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'active' AND (NEW.salary_min IS NULL OR NEW.salary_min <= 0) THEN
    RAISE EXCEPTION 'Indiquez une rémunération (ou une indemnité de stage) pour publier l''offre';
  END IF;
  IF NEW.salary_max IS NOT NULL AND NEW.salary_max < NEW.salary_min THEN
    RAISE EXCEPTION 'Le salaire maximum doit être supérieur au minimum';
  END IF;
  IF TG_OP = 'INSERT' AND NEW.expires_at IS NULL THEN NEW.expires_at := now() + interval '60 days'; END IF;
  IF TG_OP = 'UPDATE' AND NEW.status = 'closed' AND OLD.status <> 'closed' THEN NEW.filled_at := coalesce(NEW.filled_at, now()); END IF;
  NEW.last_activity_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS job_postings_quality ON public.job_postings;
CREATE TRIGGER job_postings_quality BEFORE INSERT OR UPDATE ON public.job_postings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_job_quality();

-- Fin des « offres fantômes » : à planifier chaque nuit (Database → Cron dans Supabase, extension pg_cron)
--   SELECT cron.schedule('expire-jobs', '0 3 * * *', 'SELECT public.expire_stale_jobs()');
CREATE OR REPLACE FUNCTION public.expire_stale_jobs()
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n INTEGER;
BEGIN
  UPDATE job_postings SET status = 'expired'
  WHERE status = 'active' AND (expires_at < now() OR last_activity_at < now() - interval '45 days');
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.expire_stale_jobs() FROM PUBLIC, anon, authenticated;

-- Indicateurs publics d'une offre (sans exposer les candidatures elles-mêmes)
CREATE OR REPLACE FUNCTION public.job_public_stats(_job_ids UUID[])
RETURNS TABLE (job_id UUID, applicants INTEGER, last_activity_at TIMESTAMPTZ, company_verified BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jp.id,
         (SELECT count(*)::int FROM job_applications a WHERE a.job_id = jp.id AND coalesce(a.status, '') <> 'withdrawn'),
         jp.last_activity_at,
         coalesce(c.verification_status = 'verified', false)
  FROM job_postings jp LEFT JOIN companies c ON c.id = jp.company_id
  WHERE jp.id = ANY(_job_ids)
$$;
GRANT EXECUTE ON FUNCTION public.job_public_stats(UUID[]) TO anon, authenticated;

-- ─────────── 3. Entreprises vérifiées ───────────
ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS rccm TEXT,                 -- Registre du Commerce et du Crédit Mobilier
  ADD COLUMN IF NOT EXISTS nif TEXT,                  -- Numéro d'Identification Fiscale
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  ADD COLUMN IF NOT EXISTS verification_document TEXT, -- chemin dans le bucket privé company-documents
  ADD COLUMN IF NOT EXISTS verification_note TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- Seule l'équipe PorteCV peut accorder le badge
CREATE OR REPLACE FUNCTION public.protect_company_verification()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR is_platform_admin() THEN RETURN NEW; END IF;
  IF NEW.verification_status IN ('verified', 'rejected') AND NEW.verification_status IS DISTINCT FROM OLD.verification_status
     OR NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN
    RAISE EXCEPTION 'Seule l''équipe PorteCV peut valider une entreprise';
  END IF;
  -- Modifier RCCM / NIF après validation fait repasser l'entreprise en vérification
  IF OLD.verification_status = 'verified' AND (NEW.rccm IS DISTINCT FROM OLD.rccm OR NEW.nif IS DISTINCT FROM OLD.nif) THEN
    NEW.verification_status := 'pending';
    NEW.verified_at := NULL;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS companies_protect_verification ON public.companies;
CREATE TRIGGER companies_protect_verification BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.protect_company_verification();

CREATE OR REPLACE FUNCTION public.request_company_verification(_company_id UUID, _rccm TEXT, _nif TEXT, _document TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM company_recruiters WHERE company_id = _company_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Entreprise introuvable';
  END IF;
  IF coalesce(trim(_rccm), '') = '' OR coalesce(trim(_nif), '') = '' THEN RAISE EXCEPTION 'RCCM et NIF obligatoires'; END IF;
  UPDATE companies SET rccm = trim(_rccm), nif = trim(_nif), verification_document = _document,
         verification_status = 'pending', verification_note = NULL WHERE id = _company_id;
END $$;

CREATE OR REPLACE FUNCTION public.review_company_verification(_company_id UUID, _approve BOOLEAN, _note TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_platform_admin() THEN RAISE EXCEPTION 'Réservé à l''équipe PorteCV'; END IF;
  UPDATE companies SET verification_status = CASE WHEN _approve THEN 'verified' ELSE 'rejected' END,
         verified_at = CASE WHEN _approve THEN now() END, verification_note = _note
  WHERE id = _company_id;
END $$;

-- Liste des demandes pour l'administration
CREATE OR REPLACE FUNCTION public.pending_company_verifications()
RETURNS SETOF public.companies LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT * FROM companies WHERE is_platform_admin() AND verification_status = 'pending' ORDER BY updated_at
$$;

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('company-documents', 'company-documents', false, 10485760)
ON CONFLICT (id) DO NOTHING;
CREATE POLICY "Recruiters upload company documents" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'company-documents' AND EXISTS (
    SELECT 1 FROM public.company_recruiters cr WHERE cr.user_id = auth.uid() AND cr.company_id::text = (storage.foldername(name))[1]));
CREATE POLICY "Recruiters and admins read company documents" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'company-documents' AND (public.is_platform_admin() OR EXISTS (
    SELECT 1 FROM public.company_recruiters cr WHERE cr.user_id = auth.uid() AND cr.company_id::text = (storage.foldername(name))[1])));

-- ─────────── 4. Matching par compétences ───────────
-- Toutes les compétences d'un PorteCV : table portecv_skills + noms présents dans le contenu (domaines, outils…)
CREATE OR REPLACE FUNCTION public.portecv_skill_names(_portecv_id UUID)
RETURNS TABLE (name TEXT) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT lower(trim(s.name)) FROM portecv_skills s WHERE s.portecv_id = _portecv_id
  UNION
  SELECT lower(trim(v #>> '{}')) FROM portecv p, jsonb_path_query(coalesce(p.content, '{}'::jsonb), 'strict $.**.name') v
  WHERE p.id = _portecv_id AND jsonb_typeof(v) = 'string'
$$;

-- Les meilleurs PorteCV publics pour une offre (réservé au recruteur de l'offre)
CREATE OR REPLACE FUNCTION public.match_profiles_for_job(_job_id UUID, _limit INTEGER DEFAULT 10)
RETURNS TABLE (portecv_id UUID, student_id UUID, title TEXT, score INTEGER, matched_skills TEXT[], certified BOOLEAN)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _skills TEXT[];
BEGIN
  IF NOT is_job_recruiter(_job_id) THEN RAISE EXCEPTION 'Offre introuvable'; END IF;
  SELECT array_agg(DISTINCT lower(trim(x))) INTO _skills
  FROM job_postings, unnest(coalesce(skills_required, '{}')) x WHERE id = _job_id AND trim(x) <> '';

  RETURN QUERY
  WITH cand AS (
    SELECT p.id, p.student_id, p.title, coalesce(p.completion_percentage, 0) AS completion,
           p.status = 'certified' OR EXISTS (SELECT 1 FROM certifications c WHERE c.portecv_id = p.id AND c.status = 'validated') AS cert,
           ARRAY(SELECT DISTINCT r FROM unnest(coalesce(_skills, '{}')) r
                 WHERE EXISTS (SELECT 1 FROM portecv_skill_names(p.id) n WHERE n.name = r OR n.name LIKE '%' || r || '%' OR r LIKE '%' || n.name || '%')) AS hits
    FROM portecv p WHERE p.is_public
  )
  SELECT c.id, c.student_id, c.title,
         (CASE WHEN coalesce(array_length(_skills, 1), 0) = 0 THEN 0
               ELSE round(70.0 * coalesce(array_length(c.hits, 1), 0) / array_length(_skills, 1)) END
          + CASE WHEN c.cert THEN 20 ELSE 0 END
          + round(c.completion / 10.0))::int,
         c.hits, c.cert
  FROM cand c
  ORDER BY 4 DESC, c.completion DESC
  LIMIT greatest(1, least(_limit, 50));
END $$;

-- ─────────── 5. Baromètre de l'emploi ───────────
-- Agrégats publics, uniquement pour les groupes d'au moins 3 offres (pas d'identification possible)
CREATE OR REPLACE FUNCTION public.job_market_barometer(_months INTEGER DEFAULT 3)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH jobs AS (
    SELECT * FROM job_postings WHERE created_at > now() - make_interval(months => greatest(1, least(_months, 24)))
  )
  SELECT jsonb_build_object(
    'period_months', _months,
    'total_jobs', (SELECT count(*) FROM jobs),
    'active_jobs', (SELECT count(*) FROM jobs WHERE status = 'active'),
    'by_sector', coalesce((SELECT jsonb_agg(x ORDER BY (x->>'jobs')::int DESC) FROM (
        SELECT jsonb_build_object('sector', sector, 'jobs', count(*),
               'median_salary', percentile_cont(0.5) WITHIN GROUP (ORDER BY salary_min) FILTER (WHERE salary_period = 'mois')) x
        FROM jobs WHERE sector IS NOT NULL GROUP BY sector HAVING count(*) >= 3) s), '[]'::jsonb),
    'by_contract', coalesce((SELECT jsonb_agg(jsonb_build_object('contract', contract_type, 'jobs', n) ORDER BY n DESC) FROM (
        SELECT contract_type, count(*) n FROM jobs WHERE contract_type IS NOT NULL GROUP BY contract_type HAVING count(*) >= 3) c), '[]'::jsonb),
    'by_city', coalesce((SELECT jsonb_agg(jsonb_build_object('city', location, 'jobs', n) ORDER BY n DESC) FROM (
        SELECT location, count(*) n FROM jobs WHERE location IS NOT NULL GROUP BY location HAVING count(*) >= 3) l), '[]'::jsonb),
    'top_skills', coalesce((SELECT jsonb_agg(jsonb_build_object('skill', skill, 'jobs', n) ORDER BY n DESC) FROM (
        SELECT initcap(lower(trim(s))) skill, count(*) n FROM jobs, unnest(coalesce(skills_required, '{}')) s
        GROUP BY 1 HAVING count(*) >= 3 ORDER BY n DESC LIMIT 15) k), '[]'::jsonb),
    'generated_at', now()
  )
$$;
GRANT EXECUTE ON FUNCTION public.job_market_barometer(INTEGER) TO anon, authenticated;

-- ─────────── 6. Alertes emploi ───────────
CREATE TABLE IF NOT EXISTS public.job_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  keywords TEXT,
  sector TEXT,
  location TEXT,
  contract_type TEXT,
  channel TEXT NOT NULL DEFAULT 'email' CHECK (channel IN ('email', 'whatsapp')),
  whatsapp_phone TEXT CHECK (whatsapp_phone IS NULL OR whatsapp_phone ~ '^\+?[0-9]{8,15}$'),
  active BOOLEAN NOT NULL DEFAULT true,
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.job_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their alerts" ON public.job_alerts FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ─────────── Droits ───────────
GRANT EXECUTE ON FUNCTION public.set_application_status(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_my_application(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.request_company_verification(UUID, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_company_verification(UUID, BOOLEAN, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pending_company_verifications() TO authenticated;
GRANT EXECUTE ON FUNCTION public.match_profiles_for_job(UUID, INTEGER) TO authenticated;

-- 2FA : mêmes exigences que les autres tables sensibles
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['application_events', 'job_alerts', 'platform_admins'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "MFA required" ON public.%I', t);
    EXECUTE format('CREATE POLICY "MFA required" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (public.mfa_satisfied()) WITH CHECK (public.mfa_satisfied())', t);
  END LOOP;
END $$;
