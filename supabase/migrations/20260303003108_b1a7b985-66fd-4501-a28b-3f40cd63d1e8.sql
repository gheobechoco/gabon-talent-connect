
-- Allow anyone to view public PorteCV (no auth required)
CREATE POLICY "Anyone can view public PorteCV"
ON public.portecv FOR SELECT
USING (is_public = true);

-- Allow anyone to view public PorteCV education
CREATE POLICY "Anyone can view public PorteCV education"
ON public.portecv_education FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_education.portecv_id
    AND p.is_public = true
  )
);

-- Allow anyone to view public PorteCV experience
CREATE POLICY "Anyone can view public PorteCV experience"
ON public.portecv_experience FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_experience.portecv_id
    AND p.is_public = true
  )
);

-- Allow anyone to view public PorteCV skills
CREATE POLICY "Anyone can view public PorteCV skills"
ON public.portecv_skills FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_skills.portecv_id
    AND p.is_public = true
  )
);

-- Allow anyone to view public PorteCV projects
CREATE POLICY "Anyone can view public PorteCV projects"
ON public.portecv_projects FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_projects.portecv_id
    AND p.is_public = true
  )
);

-- Allow anyone to view public PorteCV languages
CREATE POLICY "Anyone can view public PorteCV languages"
ON public.portecv_languages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_languages.portecv_id
    AND p.is_public = true
  )
);
