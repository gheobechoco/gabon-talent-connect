-- ─────────────────────────────────────────────────────────────────────────────
-- Inscription avec Google (et tout fournisseur OAuth)
--  1. Google n'envoie ni « first_name » ni « role » : on lit given_name / family_name / full_name.
--  2. Le compte OAuth est créé « étudiant » par défaut. Juste après l'inscription, l'application
--     appelle choose_initial_role() avec le rôle choisi à l'écran (recruteur / école).
--     Garde-fous : compte de moins de 24 h, rôle unique « student », aucun PorteCV ni candidature.
-- À appliquer après 20261204090000_trust_tracking_matching.sql
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  meta JSONB := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
  full_name TEXT := coalesce(meta ->> 'full_name', meta ->> 'name');
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    coalesce(meta ->> 'first_name', meta ->> 'given_name', split_part(full_name, ' ', 1)),
    coalesce(meta ->> 'last_name', meta ->> 'family_name', nullif(substr(full_name, length(split_part(full_name, ' ', 1)) + 2), ''))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.choose_initial_role(_role public.app_role)
RETURNS public.app_role LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid UUID := auth.uid();
  created TIMESTAMPTZ;
  current_roles public.app_role[];
  sid UUID;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  SELECT created_at INTO created FROM auth.users WHERE id = uid;
  SELECT array_agg(role) INTO current_roles FROM user_roles WHERE user_id = uid;

  IF current_roles = ARRAY[_role] THEN RETURN _role; END IF;               -- rien à faire
  IF created < now() - interval '24 hours' THEN RAISE EXCEPTION 'Le rôle ne peut plus être modifié : contactez le support'; END IF;
  IF current_roles IS DISTINCT FROM ARRAY['student'::public.app_role] THEN RAISE EXCEPTION 'Rôle déjà défini'; END IF;

  SELECT id INTO sid FROM students WHERE user_id = uid;
  IF sid IS NOT NULL AND (EXISTS (SELECT 1 FROM portecv WHERE student_id = sid)
                          OR EXISTS (SELECT 1 FROM job_applications WHERE student_id = sid)) THEN
    RAISE EXCEPTION 'Ce compte étudiant est déjà utilisé';
  END IF;

  DELETE FROM students WHERE id = sid;
  UPDATE user_roles SET role = _role WHERE user_id = uid;
  RETURN _role;
END $$;

REVOKE ALL ON FUNCTION public.choose_initial_role(public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.choose_initial_role(public.app_role) TO authenticated;
