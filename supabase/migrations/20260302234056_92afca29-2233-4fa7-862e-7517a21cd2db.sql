
-- Fix: Add INSERT policy for companies table (recruiters need to create companies)
CREATE POLICY "Recruiters can create companies"
ON public.companies FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'recruiter'));

-- Fix: Also add INSERT policy for company_recruiters so recruiters can link themselves
CREATE POLICY "Recruiters can create their company membership"
ON public.company_recruiters FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(), 'recruiter'));

-- Fix: The existing UPDATE policy on companies has a bug (company_recruiters.id should be companies.id)
DROP POLICY IF EXISTS "Recruiters can manage their company" ON public.companies;
CREATE POLICY "Recruiters can update their company"
ON public.companies FOR UPDATE
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.company_recruiters
  WHERE company_recruiters.company_id = companies.id
    AND company_recruiters.user_id = auth.uid()
));

-- Fix: The existing UPDATE policy on schools has same bug (school_admins.id should be schools.id)
DROP POLICY IF EXISTS "School admins can update their school" ON public.schools;
CREATE POLICY "School admins can update their school"
ON public.schools FOR UPDATE
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.school_admins
  WHERE school_admins.school_id = schools.id
    AND school_admins.user_id = auth.uid()
));

-- Fix: Same bug in school_admins view policy
DROP POLICY IF EXISTS "School admins can view their school" ON public.schools;
CREATE POLICY "School admins can view their school"
ON public.schools FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.school_admins
  WHERE school_admins.school_id = schools.id
    AND school_admins.user_id = auth.uid()
));
