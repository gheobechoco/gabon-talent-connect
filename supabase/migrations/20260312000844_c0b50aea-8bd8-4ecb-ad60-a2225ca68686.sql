
-- Allow authenticated school users to insert their own school_admins record
CREATE POLICY "School users can insert their admin record"
ON public.school_admins
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() AND has_role(auth.uid(), 'school'::app_role));

-- Allow authenticated users to insert notifications (needed for certification flow)
CREATE POLICY "Authenticated users can insert notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (true);
