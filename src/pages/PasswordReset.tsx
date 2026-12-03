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
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = z.string().email().safeParse(email.trim());
    if (!parsed.success) return setError("Entrez une adresse e-mail valide.");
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
      <AuthCard icon={<CheckCircle2 className="h-6 w-6" />} title="Vérifiez votre boîte mail" subtitle={`Si un compte existe pour ${email}, vous allez recevoir un lien pour choisir un nouveau mot de passe. Pensez à regarder dans les courriers indésirables.`}>
        <Button asChild variant="outline" className="w-full"><Link to="/auth"><ArrowLeft className="mr-2 h-4 w-4" />Retour à la connexion</Link></Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard icon={<Mail className="h-6 w-6" />} title="Mot de passe oublié" subtitle="Entrez l'adresse e-mail de votre compte. Nous vous enverrons un lien de réinitialisation.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="reset-email">Adresse e-mail</Label>
          <Input id="reset-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" aria-invalid={!!error} />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Envoyer le lien
        </Button>
        <Link to="/auth" className="block text-center text-sm text-muted-foreground hover:text-foreground">Retour à la connexion</Link>
      </form>
    </AuthCard>
  );
};

export const ResetPassword = () => {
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
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setError("");
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) return setError(err.message);
    toast({ title: "Mot de passe modifié", description: "Vous êtes connecté avec votre nouveau mot de passe." });
    navigate("/dashboard", { replace: true });
  };

  if (!ready && checking) {
    return <AuthCard icon={<Loader2 className="h-6 w-6 animate-spin" />} title="Vérification du lien…" subtitle="Un instant, nous vérifions votre lien de réinitialisation."><span /></AuthCard>;
  }

  if (!ready) {
    return (
      <AuthCard icon={<KeyRound className="h-6 w-6" />} title="Lien invalide ou expiré" subtitle="Ce lien de réinitialisation n'est plus valable. Demandez-en un nouveau.">
        <Button asChild className="w-full"><Link to="/mot-de-passe-oublie">Recevoir un nouveau lien</Link></Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard icon={<KeyRound className="h-6 w-6" />} title="Nouveau mot de passe" subtitle="Choisissez un mot de passe d'au moins 8 caractères.">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="new-password">Nouveau mot de passe</Label>
          <Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirmer</Label>
          <Input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Enregistrer
        </Button>
      </form>
    </AuthCard>
  );
};
