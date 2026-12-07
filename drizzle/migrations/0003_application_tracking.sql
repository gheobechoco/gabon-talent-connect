CREATE OR REPLACE FUNCTION public.is_job_recruiter(_job_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM job_postings jp JOIN company_recruiters cr ON cr.company_id = jp.company_id
    WHERE jp.id = _job_id AND cr.user_id = auth.uid()
  )
$$;
REVOKE ALL ON FUNCTION public.is_job_recruiter(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_job_recruiter(UUID) TO authenticated, service_role;

ALTER TABLE public.job_applications
  ADD COLUMN IF NOT EXISTS viewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS status_changed_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS recruiter_note TEXT;
ALTER TABLE public.job_applications DROP CONSTRAINT IF EXISTS job_applications_status_check;
ALTER TABLE public.job_applications ADD CONSTRAINT job_applications_status_check CHECK (status IS NULL OR status IN (
  'pending', 'viewed', 'shortlisted', 'interview', 'interview_confirmed', 'offer', 'hired', 'rejected', 'withdrawn'
)) NOT VALID;

CREATE TABLE IF NOT EXISTS public.application_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.job_applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  message TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.application_events TO authenticated;
GRANT ALL ON public.application_events TO service_role;
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS application_events_app_idx ON public.application_events (application_id, created_at);
CREATE POLICY "Candidates see their application history" ON public.application_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM job_applications a JOIN students s ON s.id = a.student_id
    WHERE a.id = application_id AND s.user_id = auth.uid()));
CREATE POLICY "Recruiters see history of their jobs" ON public.application_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM job_applications a WHERE a.id = application_id AND public.is_job_recruiter(a.job_id)));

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
  UPDATE job_applications SET status = _status, recruiter_note = _message,
    viewed_at = coalesce(viewed_at, now()) WHERE id = _application_id;
  UPDATE job_postings SET last_activity_at = now() WHERE id = a.job_id;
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

REVOKE ALL ON FUNCTION public.set_application_status(UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.update_my_application(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_application_status(UUID, TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.update_my_application(UUID, TEXT) TO authenticated, service_role;

DROP POLICY IF EXISTS "MFA required" ON public.job_applications;
CREATE POLICY "MFA required" ON public.job_applications AS RESTRICTIVE FOR ALL TO authenticated
  USING (public.mfa_satisfied()) WITH CHECK (public.mfa_satisfied());