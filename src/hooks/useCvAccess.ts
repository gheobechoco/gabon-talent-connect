/**
 * Accès aux profils de la CVthèque pour les recruteurs : chaque nouveau profil consulté
 * consomme un crédit acheté (packs 20 / 50 / 100 CV). Un profil déjà débloqué reste gratuit.
 * Le décompte est fait par la base (RPC unlock_cv / my_credits), pas par le navigateur.
 */
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db, isMissingSchema } from "@/lib/db";

export function useCvAccess() {
  const { user, primaryRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isRecruiter = primaryRole === "recruiter";
  /** null = inconnu (non recruteur, ou base pas encore migrée) */
  const [remaining, setRemaining] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    if (!user || !isRecruiter) return setRemaining(null);
    const { data, error } = await db.rpc("my_credits");
    if (error) return setRemaining(null);
    const c = Array.isArray(data) ? data[0] : data;
    setRemaining(c ? Math.max(0, c.cv_total - c.cv_used) : 0);
  }, [user, isRecruiter]);

  useEffect(() => { refresh(); }, [refresh]);

  const viewProfile = useCallback(async (profileId: string) => {
    if (!user) {
      toast({ title: "Connexion requise", description: "Veuillez vous connecter pour consulter un profil", variant: "destructive" });
      navigate(`/auth?redirect=${encodeURIComponent("/cvtheque")}`);
      return;
    }
    if (!isRecruiter) return navigate(`/portecv/${profileId}`);

    const { data, error } = await db.rpc("unlock_cv", { _profile_key: profileId });
    if (error && !isMissingSchema(error)) {
      toast({ title: "Accès impossible", description: error.message, variant: "destructive" });
      return;
    }
    if (!error && data === false) {
      toast({
        title: "Crédits CVthèque épuisés",
        description: "Achetez un pack de CV pour consulter de nouveaux profils.",
        variant: "destructive",
      });
      navigate("/tarifs?pour=recruteurs#packs");
      return;
    }
    refresh();
    navigate(`/portecv/${profileId}`);
  }, [user, isRecruiter, navigate, toast, refresh]);

  return { remaining, viewProfile, isRecruiter };
}
