/**
 * Si l'utilisateur a activé la double authentification, demande le code à 6 chiffres
 * après la connexion par mot de passe (niveau de session aal1 → aal2) avant d'afficher l'application.
 * Accepte aussi les invitations d'équipe en attente pour l'e-mail du compte.
 */
import { ReactNode, useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { useTx } from "@/contexts/LanguageContext";

const MfaGate = ({ children }: { children: ReactNode }) => {
  const { user, signOut } = useAuth();
  const tx = useTx();
  const [needsCode, setNeedsCode] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) { setNeedsCode(false); return; }
    let cancelled = false;
    supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data }) => {
      if (!cancelled) setNeedsCode(data?.nextLevel === "aal2" && data.currentLevel !== "aal2");
    });
    // Invitations d'équipe : silencieux si la migration n'est pas encore appliquée
    db.rpc("accept_team_invitations").then(() => undefined, () => undefined);
    return () => { cancelled = true; };
  }, [user]);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const factor = factors?.totp?.find((f) => f.status === "verified");
    if (!factor) { setBusy(false); setNeedsCode(false); return; }
    const { error: err } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.trim() });
    setBusy(false);
    if (err) return setError(tx("Code incorrect ou expiré. Réessayez.", "Incorrect or expired code. Please try again."));
    setNeedsCode(false);
  };

  if (!needsCode) return <>{children}</>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={verify} className="w-full max-w-sm rounded-3xl border bg-card p-8 shadow-xl">
        <ShieldCheck className="h-10 w-10 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-bold">{tx("Vérification en deux étapes", "Two-step verification")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{tx("Entrez le code à 6 chiffres affiché dans votre application d'authentification.", "Enter the 6-digit code shown in your authenticator app.")}</p>
        <Input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="mt-6 h-14 text-center text-2xl tracking-[0.4em]" aria-label={tx("Code à 6 chiffres", "6-digit code")} />
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        <Button type="submit" className="mt-4 w-full" disabled={busy || code.length !== 6}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{tx("Valider", "Verify")}</Button>
        <button type="button" onClick={() => signOut()} className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground">{tx("Se déconnecter", "Sign out")}</button>
      </form>
    </div>
  );
};

export default MfaGate;
