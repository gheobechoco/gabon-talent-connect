-- ════════════════════════════════════════════════════════════════════
-- Favoris des recruteurs (profils) et paiement PVit
-- À appliquer après 20261207090000_market_fit.sql. Rejouable sans erreur.
--
-- 1. recruiter_favorites : les profils mis en favoris par un recruteur, en base
--    (avant : dans le navigateur, mélangés aux offres sauvegardées, donc perdus).
-- 2. my_favorites_status() : pour chaque favori, est-il déjà ouvert ? certifié ?
--    C'est ce qui permet de calculer l'offre « Débloquer mes favoris ».
--    Le nom n'est renvoyé que pour un profil déjà ouvert (même règle que la CVthèque).
-- 3. orders.payment_provider : « pvit » quand la commande est payée par lien PVit.
-- ════════════════════════════════════════════════════════════════════

-- ─────────── 1. Favoris ───────────
CREATE TABLE IF NOT EXISTS public.recruiter_favorites (
  recruiter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_key TEXT NOT NULL CHECK (char_length(profile_key) BETWEEN 1 AND 64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (recruiter_id, profile_key)
);
ALTER TABLE public.recruiter_favorites ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'recruiter_favorites' AND policyname = 'Recruiters manage their favorites') THEN
    CREATE POLICY "Recruiters manage their favorites" ON public.recruiter_favorites FOR ALL TO authenticated
      USING (recruiter_id = auth.uid())
      WITH CHECK (recruiter_id = auth.uid() AND public.has_role(auth.uid(), 'recruiter'));
  END IF;
END $$;

-- Pas plus de 500 favoris par recruteur (protège la table)
CREATE OR REPLACE FUNCTION public.limit_recruiter_favorites()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM recruiter_favorites WHERE recruiter_id = NEW.recruiter_id) >= 500 THEN
    RAISE EXCEPTION 'Limite de 500 favoris atteinte';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS recruiter_favorites_limit ON public.recruiter_favorites;
CREATE TRIGGER recruiter_favorites_limit BEFORE INSERT ON public.recruiter_favorites
  FOR EACH ROW EXECUTE FUNCTION public.limit_recruiter_favorites();

-- ─────────── 2. État des favoris ───────────
CREATE OR REPLACE FUNCTION public.my_favorites_status()
RETURNS TABLE (profile_key TEXT, created_at TIMESTAMPTZ, unlocked BOOLEAN, certified BOOLEAN, display_name TEXT, field TEXT, level TEXT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT f.profile_key,
         f.created_at,
         EXISTS (SELECT 1 FROM cv_unlocks u WHERE u.recruiter_id = auth.uid() AND u.profile_key = f.profile_key) AS unlocked,
         is_certified_profile(f.profile_key) AS certified,
         -- Nom seulement si le profil a déjà été ouvert
         CASE WHEN EXISTS (SELECT 1 FROM cv_unlocks u WHERE u.recruiter_id = auth.uid() AND u.profile_key = f.profile_key)
              THEN nullif(trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), '') END AS display_name,
         s.field_of_study,
         s.level
  FROM recruiter_favorites f
  LEFT JOIN students s ON s.id::text = f.profile_key
  LEFT JOIN profiles p ON p.id = s.user_id
  WHERE f.recruiter_id = auth.uid()
  ORDER BY f.created_at DESC
$$;
GRANT EXECUTE ON FUNCTION public.my_favorites_status() TO authenticated;

-- ─────────── 3. Paiement PVit ───────────
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_provider TEXT;
CREATE INDEX IF NOT EXISTS orders_payment_reference_idx ON public.orders (payment_reference);
