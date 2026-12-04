/**
 * Récupération de mot de passe :
 *  - /mot-de-passe-oublie : envoi du lien par e-mail
 *  - /reinitialiser-mot-de-passe : saisie du nouveau mot de passe (page ouverte depuis le lien)
 */
import { ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useTx } from "@/contexts/LanguageContext";

const AuthCard = ({ icon, title, subtitle, children }: { icon: ReactNode; title: string; subtitle: string; children: ReactNode }) => (
  <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary to-secondary px-4 py-12">
    <div className="w-full max-w-md rounded-3xl bg-background p-8 shadow-2xl">
      <Link to="/" className="mb-8 flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-display text-xl font-bold text-primary-foreground">P</span>
        <span className="font-display text-xl font-bold">Porte<span className="text-primary">CV</span></span>
      </Link>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-primary">{icon}</div>
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  </div>
);

export const ForgotPassword = () => {
  const tx = useTx();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = z.string().email().safeParse(email.trim());
    if (!parsed.success) return setError(tx("Entrez une adresse e-mail valide.", "Enter a valid email address."));
    setError("");
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${window.location.origin}/reinitialiser-mot-de-passe`,
    });
    setLoading(false);
    // Même message que le compte existe ou non, pour ne pas révéler les adresses inscrites.
    setSent(true);
  };

  if (sent) {
    return (
      <AuthCard icon={<CheckCircle2 className="h-6 w-6" />} title={tx("Vérifiez votre boîte mail", "Check your inbox")} subtitle={tx(`Si un compte existe pour ${email}, vous allez recevoir un lien pour choisir un nouveau mot de passe. Pensez à regarder dans les courriers indésirables.`, `If an account exists for ${email}, you will receive a link to choose a new password. Remember to check your spam folder.`)}>
        <Button asChild variant="outline" className="w-full"><Link to="/auth"><ArrowLeft className="mr-2 h-4 w-4" />{tx("Retour à la connexion", "Back to sign in")}</Link></Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard icon={<Mail className="h-6 w-6" />} title={tx("Mot de passe oublié", "Forgot password")} subtitle={tx("Entrez l'adresse e-mail de votre compte. Nous vous enverrons un lien de réinitialisation.", "Enter your account email address. We will send you a reset link.")}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="reset-email">{tx("Adresse e-mail", "Email address")}</Label>
          <Input id="reset-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tx("vous@exemple.com", "you@example.com")} aria-invalid={!!error} />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{tx("Envoyer le lien", "Send link")}
        </Button>
        <Link to="/auth" className="block text-center text-sm text-muted-foreground hover:text-foreground">{tx("Retour à la connexion", "Back to sign in")}</Link>
      </form>
    </AuthCard>
  );
};

export const ResetPassword = () => {
  const tx = useTx();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Le lien e-mail ouvre une session de récupération ; supabase-js la lit dans l'URL.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => s.session && setReady(true));
    const t = window.setTimeout(() => setChecking(false), 2500);
    return () => { data.subscription.unsubscribe(); window.clearTimeout(t); };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError(tx("Le mot de passe doit contenir au moins 8 caractères.", "Password must be at least 8 characters long."));
    if (password !== confirm) return setError(tx("Les deux mots de passe ne correspondent pas.", "The two passwords do not match."));
    setError("");
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) return setError(err.message);
    toast({ title: tx("Mot de passe modifié", "Password updated"), description: tx("Vous êtes connecté avec votre nouveau mot de passe.", "You are signed in with your new password.") });
    navigate("/dashboard", { replace: true });
  };

  if (!ready && checking) {
    return <AuthCard icon={<Loader2 className="h-6 w-6 animate-spin" />} title={tx("Vérification du lien…", "Verifying link…")} subtitle={tx("Un instant, nous vérifions votre lien de réinitialisation.", "One moment, we are verifying your reset link.")}><span /></AuthCard>;
  }

  if (!ready) {
    return (
      <AuthCard icon={<KeyRound className="h-6 w-6" />} title={tx("Lien invalide ou expiré", "Invalid or expired link")} subtitle={tx("Ce lien de réinitialisation n'est plus valable. Demandez-en un nouveau.", "This reset link is no longer valid. Please request a new one.")}>
        <Button asChild className="w-full"><Link to="/mot-de-passe-oublie">{tx("Recevoir un nouveau lien", "Get a new link")}</Link></Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard icon={<KeyRound className="h-6 w-6" />} title={tx("Nouveau mot de passe", "New password")} subtitle={tx("Choisissez un mot de passe d'au moins 8 caractères.", "Choose a password of at least 8 characters.")}>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="new-password">{tx("Nouveau mot de passe", "New password")}</Label>
          <Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">{tx("Confirmer", "Confirm")}</Label>
          <Input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{tx("Enregistrer", "Save")}
        </Button>
      </form>
    </AuthCard>
  );
};
