/**
 * Au retour d'une inscription Google, applique le rôle choisi sur l'écran d'inscription
 * (recruteur / école). Google ne transmet pas ce choix : il est gardé dans sessionStorage
 * (clé portecv_oauth_role) avant la redirection, puis appliqué ici via choose_initial_role().
 */
import { useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/db";

export const OAUTH_ROLE_KEY = "portecv_oauth_role";

const OAuthRoleSync = () => {
  const { user, primaryRole } = useAuth();
  const done = useRef(false);

  useEffect(() => {
    const wanted = sessionStorage.getItem(OAUTH_ROLE_KEY);
    if (!user || !primaryRole || !wanted || done.current) return;
    done.current = true;
    sessionStorage.removeItem(OAUTH_ROLE_KEY);
    if (wanted === primaryRole || !["recruiter", "school"].includes(wanted)) return;
    db.rpc("choose_initial_role", { _role: wanted }).then(({ error }: { error: { message: string } | null }) => {
      if (error) { console.warn("Rôle non appliqué :", error.message); return; }
      // Recharge pour relire les rôles et ouvrir le bon espace
      window.location.replace("/bienvenue");
    });
  }, [user, primaryRole]);

  return null;
};

export default OAuthRoleSync;
