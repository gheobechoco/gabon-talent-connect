CREATE OR REPLACE FUNCTION public.job_public_stats(_job_ids UUID[])
RETURNS TABLE (job_id UUID, applicants INTEGER, last_activity_at TIMESTAMPTZ, company_verified BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jp.id,
    (SELECT count(*)::int FROM job_applications a WHERE a.job_id = jp.id AND coalesce(a.status, '') <> 'withdrawn'),
    jp.last_activity_at,
    coalesce(c.verification_status = 'verified', false)
  FROM job_postings jp LEFT JOIN companies c ON c.id = jp.company_id
  WHERE jp.id = ANY(_job_ids) AND jp.status = 'active'
$$;
REVOKE ALL ON FUNCTION public.job_public_stats(UUID[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.job_public_stats(UUID[]) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.portecv_skill_names(_portecv_id UUID)
RETURNS TABLE (name TEXT) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT lower(trim(s.name)) FROM portecv_skills s WHERE s.portecv_id = _portecv_id
  UNION
  SELECT lower(trim(v #>> '{}')) FROM portecv p, jsonb_path_query(coalesce(p.content, '{}'::jsonb), 'strict $.**.name') v
  WHERE p.id = _portecv_id AND jsonb_typeof(v) = 'string'
$$;
REVOKE ALL ON FUNCTION public.portecv_skill_names(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.portecv_skill_names(UUID) TO service_role;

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
      p.status = 'certified' OR EXISTS (SELECT 1 FROM certifications c WHERE c.portecv_id = p.id AND c.status IN ('validated', 'approved')) AS cert,
      ARRAY(SELECT DISTINCT r FROM unnest(coalesce(_skills, '{}')) r
        WHERE EXISTS (SELECT 1 FROM portecv_skill_names(p.id) n WHERE n.name = r OR n.name LIKE '%' || r || '%' OR r LIKE '%' || n.name || '%')) AS hits
    FROM portecv p WHERE p.is_public
  )
  SELECT c.id, c.student_id, c.title,
    (CASE WHEN coalesce(array_length(_skills, 1), 0) = 0 THEN 0
      ELSE round(70.0 * coalesce(array_length(c.hits, 1), 0) / array_length(_skills, 1)) END
      + CASE WHEN c.cert THEN 20 ELSE 0 END + round(c.completion / 10.0))::int,
    c.hits, c.cert
  FROM cand c ORDER BY 4 DESC, c.completion DESC LIMIT greatest(1, least(_limit, 50));
END $$;
REVOKE ALL ON FUNCTION public.match_profiles_for_job(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.match_profiles_for_job(UUID, INTEGER) TO authenticated, service_role;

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
REVOKE ALL ON FUNCTION public.job_market_barometer(INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.job_market_barometer(INTEGER) TO anon, authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.job_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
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
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_alerts TO authenticated;
GRANT ALL ON public.job_alerts TO service_role;
ALTER TABLE public.job_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their alerts" ON public.job_alerts FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['application_events', 'job_alerts'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "MFA required" ON public.%I', t);
    EXECUTE format('CREATE POLICY "MFA required" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (public.mfa_satisfied()) WITH CHECK (public.mfa_satisfied())', t);
  END LOOP;
END $$;