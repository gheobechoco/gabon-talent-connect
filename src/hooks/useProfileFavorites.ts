/**
 * Profils mis en favoris par un recruteur (CVthèque, PorteCV publics).
 * - Stockés en base (table recruiter_favorites) : ils suivent le recruteur d'un appareil à l'autre.
 *   Base pas encore migrée : repli sur le navigateur, sans perdre les favoris.
 * - Séparés des offres d'emploi sauvegardées par les étudiants (useFavorites).
 * - Toutes les instances restent synchronisées (événement « portecv:favorites-changed »).
 * - `status` dit, pour chaque favori, s'il est déjà ouvert et s'il est certifié : c'est ce qui sert
 *   à calculer l'offre « Débloquer mes favoris » (src/lib/packOffer.ts).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { db, isMissingSchema } from "@/lib/db";

export interface FavoriteStatus {
  profile_key: string;
  created_at: string;
  unlocked: boolean;
  certified: boolean;
  display_name: string | null;
  field: string | null;
  level: string | null;
}

const EVENT = "portecv:favorites-changed";
const localKey = (uid: string) => `portecv-profile-favorites-${uid}`;
const readLocal = (uid: string): string[] => {
  try { return JSON.parse(localStorage.getItem(localKey(uid)) || "[]"); } catch { return []; }
};

export function useProfileFavorites() {
  const { user, roles } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const isRecruiter = roles.includes("recruiter");
  const [keys, setKeys] = useState<string[]>([]);
  const [status, setStatus] = useState<FavoriteStatus[] | null>(null);
  const [serverMode, setServerMode] = useState(true);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!user || !isRecruiter) { setKeys([]); setStatus(null); return; }
    setLoading(true);
    const { data, error } = await db.rpc("my_favorites_status");
    if (error) {
      if (isMissingSchema(error)) {
        setServerMode(false);
        setKeys(readLocal(user.id));
        setStatus(null);
      } else {
        console.error("Favoris :", error);
      }
      setLoading(false);
      return;
    }
    const rows = (data as FavoriteStatus[]) ?? [];
    setServerMode(true);
    setStatus(rows);
    setKeys(rows.map((r) => r.profile_key));
    setLoading(false);
  }, [user, isRecruiter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const on = () => { load(); };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, [load]);

  const isFavorite = useCallback((key: string) => keys.includes(key), [keys]);

  const toggle = async (key: string): Promise<boolean> => {
    if (!user) {
      toast({ title: tx("Connexion requise", "Sign-in required"), description: tx("Connectez-vous avec un compte recruteur pour garder des profils en favoris.", "Sign in with a recruiter account to save profiles."), variant: "destructive" });
      return false;
    }
    if (!isRecruiter) {
      toast({ title: tx("Réservé aux recruteurs", "Recruiters only"), variant: "destructive" });
      return false;
    }
    const was = keys.includes(key);
    const next = was ? keys.filter((k) => k !== key) : [key, ...keys];
    setKeys(next); // affichage immédiat
    if (serverMode) {
      const { error } = was
        ? await db.from("recruiter_favorites").delete().eq("recruiter_id", user.id).eq("profile_key", key)
        : await db.from("recruiter_favorites").insert({ recruiter_id: user.id, profile_key: key });
      if (error && !isMissingSchema(error)) {
        setKeys(keys);
        toast({ title: tx("Action impossible", "Could not update"), description: error.message, variant: "destructive" });
        return false;
      }
      if (error) { setServerMode(false); localStorage.setItem(localKey(user.id), JSON.stringify(next)); }
    } else {
      localStorage.setItem(localKey(user.id), JSON.stringify(next));
    }
    window.dispatchEvent(new Event(EVENT));
    toast({ title: was ? tx("Retiré des favoris", "Removed from saved") : tx("Ajouté aux favoris", "Saved") });
    return true;
  };

  /** Favoris certifiés pas encore ouverts : ceux qui consomment un crédit à l'ouverture */
  const lockedCertified = useMemo(() => (status ?? []).filter((s) => s.certified && !s.unlocked).length, [status]);

  return { keys, count: keys.length, status, loading, isFavorite, toggle, lockedCertified, serverMode, refresh: load };
}
