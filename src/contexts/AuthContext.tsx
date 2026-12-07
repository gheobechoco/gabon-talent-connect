import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AppRole = "student" | "recruiter" | "school";

interface UserProfile {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  avatar_url: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  roles: AppRole[];
  isLoading: boolean;
  signUp: (email: string, password: string, metadata?: { first_name?: string; last_name?: string; role?: AppRole; avatar_url?: string; avatar_file?: File | null }) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  primaryRole: AppRole | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Cache local du profil et des rôles : l'interface s'affiche tout de suite au retour sur le site,
// puis se met à jour quand la base répond. Les droits réels restent vérifiés par la base (RLS).
type AuthCache = { profile: UserProfile | null; roles: AppRole[] };
const cacheKey = (uid: string) => `portecv-auth-${uid}`;
const readCache = (uid: string): AuthCache | null => {
  try {
    const raw = localStorage.getItem(cacheKey(uid));
    const v = raw ? (JSON.parse(raw) as AuthCache) : null;
    return v && Array.isArray(v.roles) && v.roles.length > 0 ? v : null;
  } catch { return null; }
};
const writeCache = (uid: string, v: AuthCache) => {
  try { localStorage.setItem(cacheKey(uid), JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ }
};
const clearCache = (uid?: string) => {
  try { if (uid) localStorage.removeItem(cacheKey(uid)); } catch { /* rien */ }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Une seule requête « profil + rôles » à la fois par utilisateur : onAuthStateChange (INITIAL_SESSION)
  // et getSession() se déclenchent tous deux au démarrage ; sans ce garde-fou, les deux appels se
  // disputaient le verrou de session Supabase (« lock was released because another request stole it »).
  const inflight = useRef<{ uid: string; p: Promise<void> } | null>(null);

  const fetchUserData = (userId: string): Promise<void> => {
    if (inflight.current?.uid === userId) return inflight.current.p;
    const p = (async () => {
      try {
        const loadRoles = () => supabase.from("user_roles").select("role").eq("user_id", userId);
        // Profil et rôles en parallèle (avant : l'un après l'autre)
        const [{ data: profileData }, { data: rolesData, error: rolesError }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
          loadRoles(),
        ]);
        if (rolesError) console.error("Error fetching roles:", rolesError);

        let nextRoles = (rolesData ?? []).map((r) => r.role as AppRole);
        if (nextRoles.length === 0 && !rolesError) {
          // Compte tout juste créé : le déclencheur qui attribue le rôle n'a peut-être pas encore tourné
          await new Promise((resolve) => setTimeout(resolve, 1000));
          const { data: retryRoles } = await loadRoles();
          nextRoles = (retryRoles ?? []).map((r) => r.role as AppRole);
        }

        const nextProfile = (profileData as UserProfile | null) ?? null;
        if (nextProfile) setProfile(nextProfile);
        // En cas d'erreur réseau, on garde les rôles du cache plutôt que de « déconnecter » l'interface
        if (!rolesError) setRoles(nextRoles);
        if (!rolesError && nextRoles.length > 0) writeCache(userId, { profile: nextProfile, roles: nextRoles });
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setIsLoading(false);
        if (inflight.current?.uid === userId) inflight.current = null;
      }
    })();
    inflight.current = { uid: userId, p };
    return p;
  };

  /** Session connue : affichage immédiat avec le profil et les rôles en cache, mise à jour en arrière-plan */
  const applySession = (next: Session | null) => {
    setSession(next);
    setUser(next?.user ?? null);
    if (!next?.user) {
      setProfile(null);
      setRoles([]);
      setIsLoading(false);
      return;
    }
    const cached = readCache(next.user.id);
    if (cached) {
      setProfile(cached.profile);
      setRoles(cached.roles);
      setIsLoading(false);
    }
    void fetchUserData(next.user.id);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, next) => {
      // Rafraîchissement du jeton : même utilisateur, rien à recharger
      if (event === "TOKEN_REFRESHED") { setSession(next); return; }
      // Différé : ne jamais appeler Supabase dans le rappel lui-même (verrou de session)
      setTimeout(() => applySession(next), 0);
    });

    supabase.auth.getSession().then(({ data: { session: current }, error }) => {
      if (error) {
        applySession(null);
        if (error.code === "refresh_token_not_found" || error.code === "refresh_token_already_used") {
          void supabase.auth.signOut({ scope: "local" });
        }
        return;
      }
      applySession(current);
    }).catch(() => {
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signUp = async (
    email: string,
    password: string,
    metadata?: { first_name?: string; last_name?: string; role?: AppRole; avatar_url?: string; avatar_file?: File | null }
  ) => {
    try {
      // Create the account first
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            first_name: metadata?.first_name,
            last_name: metadata?.last_name,
            role: metadata?.role || "student",
          },
        },
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error("Inscription échouée");

      // Upload avatar if file provided
      let finalAvatarUrl = metadata?.avatar_url || "";
      
      if (metadata?.avatar_file) {
        const fileExt = metadata.avatar_file.name.split(".").pop();
        const filePath = `${authData.user.id}/avatar.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(filePath, metadata.avatar_file, { upsert: true });

        if (uploadError) {
          console.error("Avatar upload error:", uploadError);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from("avatars")
            .getPublicUrl(filePath);
          finalAvatarUrl = publicUrl;
        }
      }

      // Update profile with avatar
      if (finalAvatarUrl) {
        await supabase
          .from("profiles")
          .update({ avatar_url: finalAvatarUrl })
          .eq("id", authData.user.id);
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    clearCache(user?.id);
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setRoles([]);
  };

  const hasRole = (role: AppRole) => roles.includes(role);
  const primaryRole = roles.length > 0 ? roles[0] : null;

  return (
    <AuthContext.Provider value={{ user, session, profile, roles, isLoading, signUp, signIn, signOut, hasRole, primaryRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
