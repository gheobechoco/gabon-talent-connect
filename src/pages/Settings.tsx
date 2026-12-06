/**
 * /settings : paramètres du compte pour tous les rôles.
 * Onglets : Profil, Notifications, Sécurité (mot de passe, double authentification, sessions), Compte (données, suppression).
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Bell, Download, KeyRound, Loader2, LogOut, Save, ShieldCheck, Smartphone, Trash2, User } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { db, isMissingSchema } from "@/lib/db";
import { useToast } from "@/hooks/use-toast";
import { useLanguage, useTx, pickLang } from "@/contexts/LanguageContext";
import { MOBILE_MONEY, MobileMoneyBadge, isValidMobileMoneyNumber, normalizeGabonPhone } from "@/components/payments/MobileMoney";

const TABS = ["profil", "notifications", "securite", "compte"] as const;
type TabId = (typeof TABS)[number];
/** Même format que la contrainte students_pnpe_number_format */
const PNPE_PATTERN = /^[A-Za-z0-9/\- ]{4,30}$/;

/* ───────────── Profil ───────────── */
const ProfileTab = () => {
  const { user, profile, primaryRole } = useAuth();
  const tx = useTx();
  const { toast } = useToast();
  const [form, setForm] = useState({ first_name: "", last_name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [schools, setSchools] = useState<Array<{ id: string; name: string }>>([]);
  const [schoolId, setSchoolId] = useState<string>("");
  const [momo, setMomo] = useState(() => localStorage.getItem("portecv_default_momo_phone") || "");
  // Numéro PNPE (colonne students.pnpe_number, migration 20261207090000) : null tant que la base n'est pas migrée
  const [pnpe, setPnpe] = useState("");
  const [pnpeAvailable, setPnpeAvailable] = useState(false);

  useEffect(() => {
    if (profile) setForm({ first_name: profile.first_name || "", last_name: profile.last_name || "", phone: profile.phone || "" });
  }, [profile]);

  useEffect(() => {
    if (primaryRole !== "student" || !user) return;
    supabase.from("schools").select("id, name").order("name").then(({ data }) => setSchools(data || []));
    supabase.from("students").select("school_id").eq("user_id", user.id).maybeSingle().then(({ data }) => setSchoolId(data?.school_id || ""));
    db.from("students").select("pnpe_number").eq("user_id", user.id).maybeSingle().then(({ data, error }: { data: { pnpe_number: string | null } | null; error: { code?: string; message?: string } | null }) => {
      if (error) { setPnpeAvailable(false); return; }
      setPnpeAvailable(true);
      setPnpe(data?.pnpe_number || "");
    });
  }, [primaryRole, user]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").update(form).eq("id", user.id);
      if (error) throw error;
      if (primaryRole === "student") {
        const { error: e2 } = await supabase.from("students").update({ school_id: schoolId || null }).eq("user_id", user.id);
        if (e2) throw e2;
        if (pnpeAvailable) {
          const { error: e3 } = await db.from("students").update({ pnpe_number: pnpe.trim() || null }).eq("user_id", user.id);
          if (e3 && isMissingSchema(e3)) {
            setPnpeAvailable(false);
            toast({ title: tx("Numéro PNPE non enregistré", "PNPE number not saved"), description: tx("Ce champ sera disponible après la mise à jour de la base.", "This field will be available after the database update.") });
          } else if (e3) throw e3;
        }
      }
      if (momo) localStorage.setItem("portecv_default_momo_phone", normalizeGabonPhone(momo));
      else localStorage.removeItem("portecv_default_momo_phone");
      toast({ title: tx("Profil mis à jour", "Profile updated") });
    } catch (err) {
      toast({ title: tx("Erreur", "Error"), description: (err as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const momoValid = !momo || MOBILE_MONEY.some((m) => isValidMobileMoneyNumber(m.id, momo));
  const pnpeValid = !pnpe.trim() || PNPE_PATTERN.test(pnpe.trim());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />{tx("Informations personnelles", "Personal information")}</CardTitle>
        <CardDescription>{tx("Ces informations sont utilisées pour vous contacter et sur vos factures.", "This information is used to contact you and appears on your invoices.")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="fn">{tx("Prénom", "First name")}</Label><Input id="fn" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="ln">{tx("Nom", "Last name")}</Label><Input id="ln" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="em">{tx("E-mail", "Email")}</Label><Input id="em" value={user?.email || ""} disabled /><p className="text-xs text-muted-foreground">{tx("Pour changer d'adresse e-mail, contactez le support.", "To change your email address, contact support.")}</p></div>
        <div className="space-y-2"><Label htmlFor="ph">{tx("Téléphone", "Phone")}</Label><Input id="ph" type="tel" placeholder="+241 0X XX XX XX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        {primaryRole === "student" && (
          <div className="space-y-2">
            <Label>{tx("Mon école", "My school")}</Label>
            <Select value={schoolId || "none"} onValueChange={(v) => setSchoolId(v === "none" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder={tx("Choisir mon école", "Choose my school")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{tx("Aucune", "None")}</SelectItem>
                {schools.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{tx("Nécessaire pour demander la certification de vos compétences.", "Required to request certification of your skills.")}</p>
          </div>
        )}
        {primaryRole === "student" && pnpeAvailable && (
          <div className="space-y-2">
            <Label htmlFor="pnpe">{tx("Numéro PNPE (facultatif)", "PNPE number (optional)")}</Label>
            <Input id="pnpe" value={pnpe} maxLength={30} autoComplete="off" onChange={(e) => setPnpe(e.target.value)} aria-invalid={!pnpeValid} aria-describedby="pnpe-help" />
            {!pnpeValid && <p className="text-xs text-destructive">{tx("4 à 30 caractères : lettres, chiffres, espaces, « / » ou « - ».", "4 to 30 characters: letters, digits, spaces, \"/\" or \"-\".")}</p>}
            <p id="pnpe-help" className="text-xs text-muted-foreground">{tx("Les recruteurs qui proposent des stages avec le PNPE demandent souvent ce numéro. Il n'est jamais affiché publiquement : votre PorteCV indique seulement « Inscrit au PNPE ».", "Recruiters offering internships with the PNPE often ask for this number. It is never shown publicly: your PorteCV only says \"Registered with the PNPE\".")}</p>
          </div>
        )}
        {primaryRole === "recruiter" && (
          <div className="space-y-2">
            <Label htmlFor="momo">{tx("Numéro mobile money par défaut", "Default mobile money number")}</Label>
            <div className="flex items-center gap-2">{MOBILE_MONEY.map((m) => <MobileMoneyBadge key={m.id} id={m.id} className="h-7" />)}</div>
            <Input id="momo" type="tel" inputMode="numeric" placeholder={tx("07 XX XX XX ou 06 XX XX XX", "07 XX XX XX or 06 XX XX XX")} value={momo} onChange={(e) => setMomo(e.target.value)} aria-invalid={!momoValid} />
            {!momoValid && <p className="text-xs text-destructive">{tx("Numéro Airtel Money (07…) ou Moov Money (06…) attendu.", "Airtel Money (07…) or Moov Money (06…) number expected.")}</p>}
            <p className="text-xs text-muted-foreground">{tx("Pré-rempli au moment du paiement, sur cet appareil.", "Pre-filled at checkout, on this device.")}</p>
          </div>
        )}
        <Button onClick={save} disabled={saving || !momoValid || !pnpeValid}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{tx("Enregistrer", "Save")}</Button>
      </CardContent>
    </Card>
  );
};

/* ───────────── Notifications ───────────── */
type NotifOptions = Record<string, Array<{ id: string; label: string; text: string }>>;
const NOTIF_OPTIONS: NotifOptions = {
  student: [
    { id: "recruiter_view", label: "Un recruteur consulte mon PorteCV", text: "Pour savoir quand votre profil intéresse." },
    { id: "meeting", label: "Demandes de rendez-vous", text: "Quand un recruteur réserve un appel." },
    { id: "certification", label: "Décisions de certification", text: "Quand votre école valide ou demande un complément." },
    { id: "jobs", label: "Nouvelles offres pour moi", text: "Offres correspondant à votre domaine." },
  ],
  recruiter: [
    { id: "applications", label: "Nouvelles candidatures", text: "À chaque candidature reçue sur vos offres." },
    { id: "meeting", label: "Rendez-vous", text: "Confirmations et rappels." },
    { id: "billing", label: "Paiements et factures", text: "Confirmation de paiement et facture disponible." },
  ],
  school: [
    { id: "certification", label: "Demandes de certification", text: "Quand un étudiant envoie une demande." },
    { id: "students", label: "Activité des étudiants", text: "Résumé hebdomadaire des PorteCV créés et consultés." },
    { id: "billing", label: "Facturation", text: "Échéances et factures du forfait." },
  ],
};

const NOTIF_OPTIONS_EN: NotifOptions = {
  student: [
    { id: "recruiter_view", label: "A recruiter views my PorteCV", text: "To know when your profile attracts interest." },
    { id: "meeting", label: "Meeting requests", text: "When a recruiter books a call." },
    { id: "certification", label: "Certification decisions", text: "When your school approves or asks for more information." },
    { id: "jobs", label: "New job offers for me", text: "Offers matching your field." },
  ],
  recruiter: [
    { id: "applications", label: "New applications", text: "Each time an application is received on your job offers." },
    { id: "meeting", label: "Meetings", text: "Confirmations and reminders." },
    { id: "billing", label: "Payments and invoices", text: "Payment confirmation and invoice available." },
  ],
  school: [
    { id: "certification", label: "Certification requests", text: "When a student submits a request." },
    { id: "students", label: "Student activity", text: "Weekly summary of PorteCVs created and viewed." },
    { id: "billing", label: "Billing", text: "Due dates and invoices for your plan." },
  ],
};

const NotificationsTab = () => {
  const { user, primaryRole } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const { language } = useLanguage();
  const options = pickLang(language, NOTIF_OPTIONS, NOTIF_OPTIONS_EN)[primaryRole || "student"];
  const [prefs, setPrefs] = useState<Record<string, { email: boolean; app: boolean }>>({});
  const [saving, setSaving] = useState(false);
  const localKey = `portecv_notif_${user?.id}`;

  useEffect(() => {
    if (!user) return;
    db.from("profiles").select("notification_preferences").eq("id", user.id).maybeSingle().then(({ data, error }: { data: { notification_preferences?: Record<string, { email: boolean; app: boolean }> } | null; error: { code?: string; message?: string } | null }) => {
      if (error || !data) {
        try { setPrefs(JSON.parse(localStorage.getItem(localKey) || "{}")); } catch { /* préférences vides */ }
      } else setPrefs(data.notification_preferences || {});
    });
  }, [user, localKey]);

  const get = (id: string) => prefs[id] ?? { email: true, app: true };
  const set = (id: string, channel: "email" | "app", v: boolean) => setPrefs((p) => ({ ...p, [id]: { ...get(id), [channel]: v } }));

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await db.from("profiles").update({ notification_preferences: prefs }).eq("id", user.id);
    setSaving(false);
    if (error && isMissingSchema(error)) {
      localStorage.setItem(localKey, JSON.stringify(prefs));
      toast({ title: tx("Préférences enregistrées sur cet appareil", "Preferences saved on this device"), description: tx("La synchronisation sera active après la mise à jour de la base.", "Syncing will be enabled after the database update.") });
    } else if (error) {
      toast({ title: tx("Erreur", "Error"), description: error.message, variant: "destructive" });
    } else {
      toast({ title: tx("Préférences enregistrées", "Preferences saved") });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" />{tx("Notifications", "Notifications")}</CardTitle>
        <CardDescription>{tx("Choisissez ce que vous recevez, par e-mail et dans l'application.", "Choose what you receive, by email and in the app.")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-2 hidden grid-cols-[1fr_80px_80px] text-xs font-medium text-muted-foreground sm:grid"><span /><span className="text-center">{tx("E-mail", "Email")}</span><span className="text-center">{tx("Appli", "App")}</span></div>
        <ul className="divide-y">
          {options.map((o) => (
            <li key={o.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-4 sm:grid-cols-[1fr_80px_80px]">
              <div><p className="font-medium">{o.label}</p><p className="text-sm text-muted-foreground">{o.text}</p></div>
              <div className="flex justify-center"><Switch checked={get(o.id).email} onCheckedChange={(v) => set(o.id, "email", v)} aria-label={tx(`${o.label} par e-mail`, `${o.label} by email`)} /></div>
              <div className="flex justify-center"><Switch checked={get(o.id).app} onCheckedChange={(v) => set(o.id, "app", v)} aria-label={tx(`${o.label} dans l'application`, `${o.label} in the app`)} /></div>
            </li>
          ))}
        </ul>
        <Button className="mt-4" onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{tx("Enregistrer", "Save")}</Button>
      </CardContent>
    </Card>
  );
};

/* ───────────── Sécurité ───────────── */
const PasswordCard = () => {
  const { user } = useAuth();
  const tx = useTx();
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next.length < 8) return setError(tx("Le nouveau mot de passe doit contenir au moins 8 caractères.", "The new password must be at least 8 characters long."));
    if (next !== confirm) return setError(tx("Les deux mots de passe ne correspondent pas.", "The two passwords do not match."));
    setError("");
    setLoading(true);
    // Vérifie le mot de passe actuel avant de le changer
    const { error: authErr } = await supabase.auth.signInWithPassword({ email: user!.email!, password: current });
    if (authErr) { setLoading(false); return setError(tx("Mot de passe actuel incorrect.", "Current password is incorrect.")); }
    const { error: upErr } = await supabase.auth.updateUser({ password: next });
    setLoading(false);
    if (upErr) return setError(upErr.message);
    setCurrent(""); setNext(""); setConfirm("");
    toast({ title: tx("Mot de passe modifié", "Password updated") });
  };

  const isOAuthOnly = user?.app_metadata?.provider && user.app_metadata.provider !== "email";

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5" />{tx("Mot de passe", "Password")}</CardTitle></CardHeader>
      <CardContent>
        {isOAuthOnly ? (
          <p className="text-sm text-muted-foreground">{tx("Vous vous connectez avec Google. Pour définir un mot de passe, utilisez", "You sign in with Google. To set a password, use")} <Link to="/mot-de-passe-oublie" className="text-primary hover:underline">{tx("Mot de passe oublié", "Forgot password")}</Link>.</p>
        ) : (
          <form onSubmit={submit} className="grid max-w-md gap-4">
            <div className="space-y-2"><Label htmlFor="cur">{tx("Mot de passe actuel", "Current password")}</Label><Input id="cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="new">{tx("Nouveau mot de passe", "New password")}</Label><Input id="new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="conf">{tx("Confirmer", "Confirm")}</Label><Input id="conf" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading || !current} className="w-fit">{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{tx("Changer le mot de passe", "Change password")}</Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
};

const TwoFactorCard = () => {
  const { toast } = useToast();
  const tx = useTx();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    setLoading(true);
    const { data } = await supabase.auth.mfa.listFactors();
    setFactorId(data?.totp?.find((f) => f.status === "verified")?.id ?? null);
    setLoading(false);
  };
  useEffect(() => { refresh(); }, []);

  const start = async () => {
    setBusy(true);
    // Nettoie une éventuelle inscription inachevée
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? []) if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `PorteCV ${new Date().toLocaleDateString("fr-FR")}` });
    setBusy(false);
    if (error || !data) return toast({ title: tx("Activation impossible", "Unable to enable"), description: error?.message, variant: "destructive" });
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  };

  const verify = async () => {
    if (!enroll) return;
    setBusy(true);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enroll.id, code: code.trim() });
    setBusy(false);
    if (error) return toast({ title: tx("Code incorrect", "Incorrect code"), description: tx("Vérifiez l'heure de votre téléphone et réessayez.", "Check the time on your phone and try again."), variant: "destructive" });
    setEnroll(null); setCode("");
    toast({ title: tx("Double authentification activée", "Two-factor authentication enabled") });
    refresh();
  };

  const disable = async () => {
    if (!factorId) return;
    setBusy(true);
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    setBusy(false);
    if (error) return toast({ title: tx("Erreur", "Error"), description: error.message, variant: "destructive" });
    toast({ title: tx("Double authentification désactivée", "Two-factor authentication disabled") });
    refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Smartphone className="h-5 w-5" />{tx("Double authentification", "Two-factor authentication")}</CardTitle>
        <CardDescription>{tx("Un code à 6 chiffres, généré par une application (Google Authenticator, Microsoft Authenticator…), est demandé à chaque connexion.", "A 6-digit code, generated by an app (Google Authenticator, Microsoft Authenticator…), is required at each sign-in.")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : factorId ? (
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-medium"><ShieldCheck className="h-4 w-4 text-primary" />{tx("Activée", "Enabled")}</span>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="outline" disabled={busy}>{tx("Désactiver", "Disable")}</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>{tx("Désactiver la double authentification ?", "Disable two-factor authentication?")}</AlertDialogTitle><AlertDialogDescription>{tx("Votre compte ne sera plus protégé que par votre mot de passe.", "Your account will only be protected by your password.")}</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>{tx("Annuler", "Cancel")}</AlertDialogCancel><AlertDialogAction onClick={disable}>{tx("Désactiver", "Disable")}</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : enroll ? (
          <div className="grid gap-6 md:grid-cols-[200px_1fr]">
            <img src={enroll.qr} alt={tx("QR code à scanner avec votre application d'authentification", "QR code to scan with your authenticator app")} className="h-48 w-48 rounded-xl border bg-white p-2" />
            <div className="space-y-3">
              <p className="text-sm">{tx("1. Scannez ce QR code avec votre application.", "1. Scan this QR code with your app.")}</p>
              <p className="text-xs text-muted-foreground">{tx("Impossible de scanner ? Saisissez la clé :", "Can't scan? Enter the key:")} <code className="break-all rounded bg-muted px-1.5 py-0.5">{enroll.secret}</code></p>
              <p className="text-sm">{tx("2. Entrez le code à 6 chiffres affiché.", "2. Enter the 6-digit code shown.")}</p>
              <div className="flex max-w-xs gap-2">
                <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-label={tx("Code à 6 chiffres", "6-digit code")} />
                <Button onClick={verify} disabled={busy || code.length !== 6}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : tx("Vérifier", "Verify")}</Button>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setEnroll(null); setCode(""); }}>{tx("Annuler", "Cancel")}</Button>
            </div>
          </div>
        ) : (
          <Button onClick={start} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{tx("Activer la double authentification", "Enable two-factor authentication")}</Button>
        )}
      </CardContent>
    </Card>
  );
};

const SessionsCard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const tx = useTx();
  const signOutEverywhere = async () => {
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) return toast({ title: tx("Erreur", "Error"), description: error.message, variant: "destructive" });
    navigate("/auth");
  };
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><LogOut className="h-5 w-5" />{tx("Sessions", "Sessions")}</CardTitle><CardDescription>{tx("Un appareil perdu ou partagé ? Déconnectez toutes vos sessions.", "Lost or shared device? Sign out of all your sessions.")}</CardDescription></CardHeader>
      <CardContent><Button variant="outline" onClick={signOutEverywhere}>{tx("Déconnecter tous les appareils", "Sign out all devices")}</Button></CardContent>
    </Card>
  );
};

/* ───────────── Compte ───────────── */
const AccountTab = () => {
  const { user, profile, roles } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const [reason, setReason] = useState("");
  const [exporting, setExporting] = useState(false);

  const exportData = async () => {
    if (!user) return;
    setExporting(true);
    const safe = async <T,>(p: PromiseLike<{ data: T | null }>) => { try { return (await p).data; } catch { return null; } };
    const student = await safe(supabase.from("students").select("*").eq("user_id", user.id).maybeSingle());
    const data = {
      exported_at: new Date().toISOString(),
      account: { id: user.id, email: user.email, created_at: user.created_at, roles },
      profile,
      student,
      portecv: student ? await safe(supabase.from("portecv").select("*").eq("student_id", (student as { id: string }).id)) : null,
      applications: await safe(supabase.from("job_applications").select("*").eq("student_id", (student as { id?: string } | null)?.id ?? "00000000-0000-0000-0000-000000000000")),
      orders: await safe(supabase.from("orders").select("*, order_items(*)").eq("user_id", user.id)),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `portecv-mes-donnees-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  };

  const requestDeletion = async () => {
    if (!user) return;
    const { error } = await db.from("account_deletion_requests").insert({ user_id: user.id, reason: reason || null });
    if (error && isMissingSchema(error)) {
      window.location.href = `mailto:contact@portecv.ga?subject=${encodeURIComponent(tx("Demande de suppression de compte", "Account deletion request"))}&body=${encodeURIComponent(`${tx("Merci de supprimer mon compte PorteCV", "Please delete my PorteCV account")} (${user.email}).\n\n${reason}`)}`;
      return;
    }
    if (error) return toast({ title: tx("Erreur", "Error"), description: error.message, variant: "destructive" });
    toast({ title: tx("Demande envoyée", "Request sent"), description: tx("Votre compte et vos données seront supprimés sous 30 jours. Vous recevrez une confirmation par e-mail.", "Your account and data will be deleted within 30 days. You will receive a confirmation by email.") });
    setReason("");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Download className="h-5 w-5" />{tx("Mes données", "My data")}</CardTitle><CardDescription>{tx("Téléchargez une copie des informations liées à votre compte (format JSON).", "Download a copy of the information linked to your account (JSON format).")}</CardDescription></CardHeader>
        <CardContent><Button variant="outline" onClick={exportData} disabled={exporting}>{exporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{tx("Télécharger mes données", "Download my data")}</Button></CardContent>
      </Card>
      <Card className="border-destructive/40">
        <CardHeader><CardTitle className="flex items-center gap-2 text-destructive"><Trash2 className="h-5 w-5" />{tx("Supprimer mon compte", "Delete my account")}</CardTitle><CardDescription>{tx("Votre PorteCV, vos candidatures et vos données personnelles seront définitivement supprimés sous 30 jours. Les factures sont conservées le temps exigé par la loi.", "Your PorteCV, applications and personal data will be permanently deleted within 30 days. Invoices are kept for as long as required by law.")}</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <Textarea placeholder={tx("Pourquoi partez-vous ? (facultatif)", "Why are you leaving? (optional)")} value={reason} onChange={(e) => setReason(e.target.value)} className="max-w-lg" />
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive">{tx("Demander la suppression", "Request deletion")}</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>{tx("Supprimer définitivement votre compte ?", "Permanently delete your account?")}</AlertDialogTitle><AlertDialogDescription>{tx("Cette action est irréversible une fois traitée. Pensez à télécharger vos données avant.", "This action is irreversible once processed. Remember to download your data first.")}</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>{tx("Annuler", "Cancel")}</AlertDialogCancel><AlertDialogAction onClick={requestDeletion} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{tx("Oui, supprimer", "Yes, delete")}</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
};

const Settings = () => {
  const [params, setParams] = useSearchParams();
  const tab = (TABS as readonly string[]).includes(params.get("onglet") || "") ? (params.get("onglet") as TabId) : "profil";
  const { primaryRole } = useAuth();
  const tx = useTx();

  return (
    <PageShell app noindex docTitle={tx("Paramètres", "Settings")} narrow eyebrow={tx("Mon compte", "My account")} title={tx("Paramètres", "Settings")}
      subtitle={<>{tx("Gérez votre profil, vos notifications et la sécurité de votre compte.", "Manage your profile, notifications and account security.")}{primaryRole && primaryRole !== "student" && <> {tx("Voir aussi", "See also")} <Link to="/equipe" className="text-primary hover:underline">{tx("Équipe", "Team")}</Link> {tx("et", "and")} <Link to="/facturation" className="text-primary hover:underline">{tx("Facturation", "Billing")}</Link>.</>}</>}
    >
      <Tabs value={tab} onValueChange={(v) => setParams({ onglet: v }, { replace: true })}>
        <TabsList className="mb-6 grid h-auto w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="profil">{tx("Profil", "Profile")}</TabsTrigger>
          <TabsTrigger value="notifications">{tx("Notifications", "Notifications")}</TabsTrigger>
          <TabsTrigger value="securite">{tx("Sécurité", "Security")}</TabsTrigger>
          <TabsTrigger value="compte">{tx("Compte", "Account")}</TabsTrigger>
        </TabsList>
        <TabsContent value="profil"><ProfileTab /></TabsContent>
        <TabsContent value="notifications"><NotificationsTab /></TabsContent>
        <TabsContent value="securite" className="space-y-6"><PasswordCard /><TwoFactorCard /><SessionsCard /></TabsContent>
        <TabsContent value="compte"><AccountTab /></TabsContent>
      </Tabs>
    </PageShell>
  );
};

export default Settings;
