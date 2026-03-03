
-- Add SELECT policies for recruiters viewing public PorteCV sub-tables
-- and schools viewing consented student PorteCV sub-tables

-- portecv_education
CREATE POLICY "Recruiters can view public PorteCV education"
ON public.portecv_education FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_education.portecv_id
    AND p.is_public = true
    AND public.has_role(auth.uid(), 'recruiter')
  )
);

CREATE POLICY "Schools can view student PorteCV education with consent"
ON public.portecv_education FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_education.portecv_id
    AND s.consent_given = true
    AND s.school_id = public.get_user_school_id(auth.uid())
  )
);

-- portecv_experience
CREATE POLICY "Recruiters can view public PorteCV experience"
ON public.portecv_experience FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_experience.portecv_id
    AND p.is_public = true
    AND public.has_role(auth.uid(), 'recruiter')
  )
);

CREATE POLICY "Schools can view student PorteCV experience with consent"
ON public.portecv_experience FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_experience.portecv_id
    AND s.consent_given = true
    AND s.school_id = public.get_user_school_id(auth.uid())
  )
);

-- portecv_skills
CREATE POLICY "Recruiters can view public PorteCV skills"
ON public.portecv_skills FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_skills.portecv_id
    AND p.is_public = true
    AND public.has_role(auth.uid(), 'recruiter')
  )
);

CREATE POLICY "Schools can view student PorteCV skills with consent"
ON public.portecv_skills FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_skills.portecv_id
    AND s.consent_given = true
    AND s.school_id = public.get_user_school_id(auth.uid())
  )
);

-- portecv_projects
CREATE POLICY "Recruiters can view public PorteCV projects"
ON public.portecv_projects FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_projects.portecv_id
    AND p.is_public = true
    AND public.has_role(auth.uid(), 'recruiter')
  )
);

CREATE POLICY "Schools can view student PorteCV projects with consent"
ON public.portecv_projects FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_projects.portecv_id
    AND s.consent_given = true
    AND s.school_id = public.get_user_school_id(auth.uid())
  )
);

-- portecv_languages
CREATE POLICY "Recruiters can view public PorteCV languages"
ON public.portecv_languages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    WHERE p.id = portecv_languages.portecv_id
    AND p.is_public = true
    AND public.has_role(auth.uid(), 'recruiter')
  )
);

CREATE POLICY "Schools can view student PorteCV languages with consent"
ON public.portecv_languages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_languages.portecv_id
    AND s.consent_given = true
    AND s.school_id = public.get_user_school_id(auth.uid())
  )
);
