CREATE TABLE IF NOT EXISTS public.platform_admins (
  user_id UUID PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.platform_admins TO authenticated;
GRANT ALL ON public.platform_admins TO service_role;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins see themselves" ON public.platform_admins FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM platform_admins WHERE user_id = auth.uid())
$$;
REVOKE ALL ON FUNCTION public.is_platform_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_platform_admin() TO authenticated, service_role;

ALTER TABLE public.job_postings
  ADD COLUMN IF NOT EXISTS sector TEXT,
  ADD COLUMN IF NOT EXISTS salary_period TEXT NOT NULL DEFAULT 'mois',
  ADD COLUMN IF NOT EXISTS benefits TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS filled_at TIMESTAMPTZ;
UPDATE public.job_postings SET last_activity_at = coalesce(last_activity_at, updated_at, created_at, now());

CREATE OR REPLACE FUNCTION public.enforce_job_quality()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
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
GRANT EXECUTE ON FUNCTION public.expire_stale_jobs() TO service_role;

ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS rccm TEXT,
  ADD COLUMN IF NOT EXISTS nif TEXT,
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS verification_document TEXT,
  ADD COLUMN IF NOT EXISTS verification_note TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE public.companies DROP CONSTRAINT IF EXISTS companies_verification_status_check;
ALTER TABLE public.companies ADD CONSTRAINT companies_verification_status_check
  CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')) NOT VALID;

CREATE OR REPLACE FUNCTION public.protect_company_verification()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR is_platform_admin() THEN RETURN NEW; END IF;
  IF (NEW.verification_status IN ('verified', 'rejected') AND NEW.verification_status IS DISTINCT FROM OLD.verification_status)
    OR NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN
    RAISE EXCEPTION 'Seule l''équipe PorteCV peut valider une entreprise';
  END IF;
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
    verified_at = CASE WHEN _approve THEN now() END, verification_note = _note WHERE id = _company_id;
END $$;

CREATE OR REPLACE FUNCTION public.pending_company_verifications()
RETURNS SETOF public.companies LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT * FROM companies WHERE is_platform_admin() AND verification_status = 'pending' ORDER BY updated_at
$$;

CREATE POLICY "Recruiters upload company documents" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'company-documents' AND EXISTS (
    SELECT 1 FROM public.company_recruiters cr WHERE cr.user_id = auth.uid() AND cr.company_id::text = (storage.foldername(name))[1]));
CREATE POLICY "Recruiters and admins read company documents" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'company-documents' AND (public.is_platform_admin() OR EXISTS (
    SELECT 1 FROM public.company_recruiters cr WHERE cr.user_id = auth.uid() AND cr.company_id::text = (storage.foldername(name))[1])));

REVOKE ALL ON FUNCTION public.request_company_verification(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.review_company_verification(UUID, BOOLEAN, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pending_company_verifications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_company_verification(UUID, TEXT, TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.review_company_verification(UUID, BOOLEAN, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pending_company_verifications() TO authenticated, service_role;

DROP POLICY IF EXISTS "MFA required" ON public.platform_admins;
CREATE POLICY "MFA required" ON public.platform_admins AS RESTRICTIVE FOR ALL TO authenticated
  USING (public.mfa_satisfied()) WITH CHECK (public.mfa_satisfied());