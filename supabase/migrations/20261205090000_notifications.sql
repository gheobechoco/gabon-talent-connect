-- ════════════════════════════════════════════════════════════════════════════
-- Notifications dans l'application, pour les trois espaces
--
-- 1. Plus aucun utilisateur ne peut écrire une notification à un autre depuis le
--    navigateur (l'ancienne politique « WITH CHECK (true) » le permettait).
-- 2. Les notifications sont créées côté serveur, par des triggers, et respectent
--    les préférences « Appli » de chaque compte (profiles.notification_preferences).
-- 3. Temps réel activé pour que la cloche se mette à jour sans recharger.
--
-- À appliquer AVANT de déployer le front qui l'accompagne : le front ne crée plus
-- lui-même les notifications de certification.
-- Peut être appliquée seule : si les migrations du 3 décembre ne sont pas encore
-- passées, la notification « recruteur a consulté » s'activera quand on la rejouera.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Lecture, marquage « lu » et suppression : chacun ses notifications ───────
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can insert notifications" ON public.notifications;

DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_delete_own" ON public.notifications;
CREATE POLICY "notifications_delete_own" ON public.notifications
  FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS notifications_user_created_idx
  ON public.notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS notifications_user_unread_idx
  ON public.notifications (user_id) WHERE read IS NOT TRUE;

-- ─── Envoi d'une notification (réservé aux triggers et fonctions serveur) ─────
-- _pref : clé de préférence (recruiter_view, certification, applications…).
-- Si l'utilisateur a désactivé « Appli » pour cette clé, rien n'est créé.
CREATE OR REPLACE FUNCTION public.push_notification(
  _user_id UUID, _type TEXT, _pref TEXT, _content TEXT, _link TEXT DEFAULT NULL
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _prefs JSONB;
BEGIN
  IF _user_id IS NULL THEN RETURN; END IF;
  -- to_jsonb : fonctionne même si la colonne notification_preferences n'existe pas encore
  SELECT to_jsonb(p) -> 'notification_preferences' INTO _prefs FROM profiles p WHERE p.id = _user_id;
  IF _pref IS NOT NULL AND coalesce((_prefs -> _pref ->> 'app')::boolean, true) = false THEN
    RETURN;
  END IF;
  INSERT INTO notifications (user_id, type, content, link) VALUES (_user_id, _type, _content, _link);
END $$;

REVOKE ALL ON FUNCTION public.push_notification(UUID, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;

-- ─── Étudiant : décision de certification (validée / refusée) ─────────────────
-- École : nouvelle demande de certification
CREATE OR REPLACE FUNCTION public.notify_certification_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _student_user UUID; _admin RECORD;
BEGIN
  IF TG_OP = 'INSERT' THEN
    FOR _admin IN SELECT user_id FROM school_admins WHERE school_id = NEW.school_id LOOP
      PERFORM push_notification(_admin.user_id, 'certification_request', 'certification',
        format('Nouvelle demande de certification : « %s »', NEW.title), '/espace-ecole/certifications');
    END LOOP;
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('approved', 'validated', 'rejected') THEN
    SELECT user_id INTO _student_user FROM students WHERE id = NEW.student_id;
    PERFORM push_notification(_student_user,
      CASE WHEN NEW.status = 'rejected' THEN 'certification_rejected' ELSE 'certification_approved' END,
      'certification',
      CASE WHEN NEW.status = 'rejected'
        THEN format('Votre demande « %s » a été refusée par votre école', NEW.title)
        ELSE format('Votre école a certifié « %s »', NEW.title) END,
      '/student/certifications');
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS certifications_notify ON public.certifications;
CREATE TRIGGER certifications_notify
  AFTER INSERT OR UPDATE OF status ON public.certifications
  FOR EACH ROW EXECUTE FUNCTION public.notify_certification_change();

-- ─── Étudiant : PorteCV certifié par l'école ──────────────────────────────────
CREATE OR REPLACE FUNCTION public.notify_portecv_certified()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _student_user UUID;
BEGIN
  IF NEW.status = 'certified' AND OLD.status IS DISTINCT FROM 'certified' THEN
    SELECT user_id INTO _student_user FROM students WHERE id = NEW.student_id;
    PERFORM push_notification(_student_user, 'certification_approved', 'certification',
      'Votre école a certifié votre PorteCV', '/student/certifications');
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS portecv_certified_notify ON public.portecv;
CREATE TRIGGER portecv_certified_notify
  AFTER UPDATE OF status ON public.portecv
  FOR EACH ROW EXECUTE FUNCTION public.notify_portecv_certified();

-- ─── Recruteur : nouvelle candidature reçue sur une de ses offres ─────────────
CREATE OR REPLACE FUNCTION public.notify_new_application()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _job RECORD; _rec RECORD;
BEGIN
  SELECT id, title, company_id INTO _job FROM job_postings WHERE id = NEW.job_id;
  IF NOT FOUND THEN RETURN NEW; END IF;
  FOR _rec IN SELECT user_id FROM company_recruiters WHERE company_id = _job.company_id LOOP
    PERFORM push_notification(_rec.user_id, 'application_received', 'applications',
      format('Nouvelle candidature pour « %s »', _job.title), '/recruiter/applications');
  END LOOP;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS job_applications_notify_new ON public.job_applications;
CREATE TRIGGER job_applications_notify_new
  AFTER INSERT ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_application();

-- ─── Étudiant : un recruteur a ouvert son PorteCV depuis la CVthèque ──────────
-- La clé débloquée est l'identifiant de l'étudiant. Le recruteur reste anonyme.
CREATE OR REPLACE FUNCTION public.notify_cv_unlocked()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _student_user UUID;
BEGIN
  IF NEW.profile_key ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    SELECT user_id INTO _student_user FROM students WHERE id = NEW.profile_key::uuid;
    PERFORM push_notification(_student_user, 'recruiter_view', 'recruiter_view',
      'Un recruteur a consulté votre PorteCV', '/student/dashboard');
  END IF;
  RETURN NEW;
END $$;

-- La table cv_unlocks vient de la migration 20261203140000 : trigger créé seulement si elle existe
DO $
BEGIN
  IF to_regclass('public.cv_unlocks') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS cv_unlocks_notify ON public.cv_unlocks;
    CREATE TRIGGER cv_unlocks_notify
      AFTER INSERT ON public.cv_unlocks
      FOR EACH ROW EXECUTE FUNCTION public.notify_cv_unlocked();
  END IF;
END $;

-- ─── Statut de candidature : respecter aussi les préférences ──────────────────
-- set_application_status (migration 20261204090000) écrit directement dans la table :
-- on garde son comportement, la préférence « Appli » ne s'applique qu'aux nouveaux envois.

-- ─── Temps réel ───────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'notifications'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END $$;
