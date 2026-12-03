ALTER TABLE public.company_recruiters
ADD COLUMN IF NOT EXISTS member_role TEXT NOT NULL DEFAULT 'admin'
CHECK (member_role IN ('admin', 'editor', 'viewer'));
ALTER TABLE public.school_admins
ADD COLUMN IF NOT EXISTS member_role TEXT NOT NULL DEFAULT 'admin'
CHECK (member_role IN ('admin', 'editor', 'viewer'));
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS notification_preferences JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS payment_phone TEXT,
ADD COLUMN IF NOT EXISTS payment_reference TEXT;
CREATE TABLE IF NOT EXISTS public.team_invitations (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
email TEXT NOT NULL,
member_role TEXT NOT NULL DEFAULT 'editor' CHECK (member_role IN ('admin', 'editor', 'viewer')),
status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked')),
invited_by UUID,
created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
accepted_at TIMESTAMPTZ,
CHECK ((company_id IS NOT NULL) <> (school_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS team_invitations_email_idx ON public.team_invitations (lower(email)) WHERE status = 'pending';
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_invitations TO authenticated;
GRANT ALL ON public.team_invitations TO service_role;
ALTER TABLE public.team_invitations ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.is_team_admin(_company_id UUID, _school_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT CASE
WHEN _company_id IS NOT NULL THEN EXISTS (
SELECT 1 FROM company_recruiters WHERE company_id = _company_id AND user_id = auth.uid() AND member_role = 'admin')
ELSE EXISTS (
SELECT 1 FROM school_admins WHERE school_id = _school_id AND user_id = auth.uid() AND member_role = 'admin')
END
$$;
CREATE POLICY "Team admins manage invitations" ON public.team_invitations
FOR ALL TO authenticated
USING (public.is_team_admin(company_id, school_id))
WITH CHECK (public.is_team_admin(company_id, school_id) AND invited_by = auth.uid());
CREATE POLICY "Invitees see their invitations" ON public.team_invitations
FOR SELECT TO authenticated
USING (lower(email) = lower(auth.jwt() ->> 'email'));
CREATE OR REPLACE FUNCTION public.my_team_members()
RETURNS TABLE (user_id UUID, email TEXT, first_name TEXT, last_name TEXT, avatar_url TEXT, member_role TEXT, "position" TEXT, joined_at TIMESTAMPTZ, scope TEXT, scope_id UUID)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT cr.user_id, p.email, p.first_name, p.last_name, p.avatar_url, cr.member_role, cr.position, cr.created_at, 'company', cr.company_id
FROM company_recruiters cr JOIN profiles p ON p.id = cr.user_id
WHERE cr.company_id IN (SELECT company_id FROM company_recruiters WHERE user_id = auth.uid())
UNION ALL
SELECT sa.user_id, p.email, p.first_name, p.last_name, p.avatar_url, sa.member_role, sa.position, sa.created_at, 'school', sa.school_id
FROM school_admins sa JOIN profiles p ON p.id = sa.user_id
WHERE sa.school_id IN (SELECT school_id FROM school_admins WHERE user_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.update_team_member(_user_id UUID, _member_role TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
IF _user_id = auth.uid() THEN RAISE EXCEPTION 'Vous ne pouvez pas modifier votre propre rôle'; END IF;
IF _member_role IS NOT NULL AND _member_role NOT IN ('admin', 'editor', 'viewer') THEN RAISE EXCEPTION 'Rôle invalide'; END IF;
IF _member_role IS NULL THEN
DELETE FROM company_recruiters t WHERE t.user_id = _user_id AND public.is_team_admin(t.company_id, NULL);
DELETE FROM school_admins t WHERE t.user_id = _user_id AND public.is_team_admin(NULL, t.school_id);
ELSE
UPDATE company_recruiters t SET member_role = _member_role WHERE t.user_id = _user_id AND public.is_team_admin(t.company_id, NULL);
UPDATE school_admins t SET member_role = _member_role WHERE t.user_id = _user_id AND public.is_team_admin(NULL, t.school_id);
END IF;
END $$;
CREATE OR REPLACE FUNCTION public.accept_team_invitations()
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
inv RECORD;
n INTEGER := 0;
my_email TEXT := lower(auth.jwt() ->> 'email');
BEGIN
IF auth.uid() IS NULL OR my_email IS NULL THEN RETURN 0; END IF;
FOR inv IN SELECT * FROM team_invitations WHERE status = 'pending' AND lower(email) = my_email FOR UPDATE LOOP
IF NOT EXISTS (SELECT 1 FROM company_recruiters WHERE company_id = inv.company_id AND user_id = inv.invited_by AND member_role = 'admin')
AND NOT EXISTS (SELECT 1 FROM school_admins WHERE school_id = inv.school_id AND user_id = inv.invited_by AND member_role = 'admin') THEN
CONTINUE;
END IF;
IF inv.company_id IS NOT NULL THEN
INSERT INTO company_recruiters (company_id, user_id, member_role) VALUES (inv.company_id, auth.uid(), inv.member_role)
ON CONFLICT (company_id, user_id) DO NOTHING;
INSERT INTO user_roles (user_id, role) VALUES (auth.uid(), 'recruiter') ON CONFLICT DO NOTHING;
ELSE
INSERT INTO school_admins (school_id, user_id, member_role) VALUES (inv.school_id, auth.uid(), inv.member_role)
ON CONFLICT (school_id, user_id) DO NOTHING;
INSERT INTO user_roles (user_id, role) VALUES (auth.uid(), 'school') ON CONFLICT DO NOTHING;
END IF;
UPDATE team_invitations SET status = 'accepted', accepted_at = now() WHERE id = inv.id;
n := n + 1;
END LOOP;
RETURN n;
END $$;
GRANT EXECUTE ON FUNCTION public.my_team_members() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_team_member(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_team_invitations() TO authenticated;
CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id UUID NOT NULL,
reason TEXT,
status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'cancelled')),
created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.account_deletion_requests TO authenticated;
GRANT ALL ON public.account_deletion_requests TO service_role;
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own deletion requests" ON public.account_deletion_requests
FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE EXECUTE ON FUNCTION public.is_team_admin(UUID, UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.my_team_members() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.update_team_member(UUID, TEXT) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.accept_team_invitations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_team_admin(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.my_team_members() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.update_team_member(UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.accept_team_invitations() TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.guard_team_member_role()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
IF NEW.member_role IS DISTINCT FROM OLD.member_role AND current_user IN ('authenticated', 'anon') THEN
RAISE EXCEPTION 'Utilisez la gestion des membres pour modifier ce rôle';
END IF;
RETURN NEW;
END;
$$;
CREATE TRIGGER guard_company_member_role BEFORE UPDATE ON public.company_recruiters
FOR EACH ROW EXECUTE FUNCTION public.guard_team_member_role();
CREATE TRIGGER guard_school_member_role BEFORE UPDATE ON public.school_admins
FOR EACH ROW EXECUTE FUNCTION public.guard_team_member_role();
