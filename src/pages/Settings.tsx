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
import { MOBILE_MONEY, MobileMoneyBadge, isValidMobileMoneyNumber, normalizeGabonPhone } from "@/components/payments/MobileMoney";

const TABS = ["profil", "notifications", "securite", "compte"] as const;
type TabId = (typeof TABS)[number];

/* ───────────── Profil ───────────── */
const ProfileTab = () => {
  const { user, profile, primaryRole } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ first_name: "", last_name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [schools, setSchools] = useState<Array<{ id: string; name: string }>>([]);
  const [schoolId, setSchoolId] = useState<string>("");
  const [momo, setMomo] = useState(() => localStorage.getItem("portecv_default_momo_phone") || "");

  useEffect(() => {
    if (profile) setForm({ first_name: profile.first_name || "", last_name: profile.last_name || "", phone: profile.phone || "" });
  }, [profile]);

  useEffect(() => {
    if (primaryRole !== "student" || !user) return;
    supabase.from("schools").select("id, name").order("name").then(({ data }) => setSchools(data || []));
    supabase.from("students").select("school_id").eq("user_id", user.id).maybeSingle().then(({ data }) => setSchoolId(data?.school_id || ""));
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
      }
      if (momo) localStorage.setItem("portecv_default_momo_phone", normalizeGabonPhone(momo));
      else localStorage.removeItem("portecv_default_momo_phone");
      toast({ title: "Profil mis à jour" });
    } catch (err) {
      toast({ title: "Erreur", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const momoValid = !momo || MOBILE_MONEY.some((m) => isValidMobileMoneyNumber(m.id, momo));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Informations personnelles</CardTitle>
        <CardDescription>Ces informations sont utilisées pour vous contacter et sur vos factures.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="fn">Prénom</Label><Input id="fn" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="ln">Nom</Label><Input id="ln" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="em">E-mail</Label><Input id="em" value={user?.email || ""} disabled /><p className="text-xs text-muted-foreground">Pour changer d'adresse e-mail, contactez le support.</p></div>
        <div className="space-y-2"><Label htmlFor="ph">Téléphone</Label><Input id="ph" type="tel" placeholder="+241 0X XX XX XX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        {primaryRole === "student" && (
          <div className="space-y-2">
            <Label>Mon école</Label>
            <Select value={schoolId || "none"} onValueChange={(v) => setSchoolId(v === "none" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Choisir mon école" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Aucune</SelectItem>
                {schools.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Nécessaire pour demander la certification de vos compétences.</p>
          </div>
        )}
        {primaryRole === "recruiter" && (
          <div className="space-y-2">
            <Label htmlFor="momo">Numéro mobile money par défaut</Label>
            <div className="flex items-center gap-2">{MOBILE_MONEY.map((m) => <MobileMoneyBadge key={m.id} id={m.id} className="h-7" />)}</div>
            <Input id="momo" type="tel" inputMode="numeric" placeholder="07 XX XX XX ou 06 XX XX XX" value={momo} onChange={(e) => setMomo(e.target.value)} aria-invalid={!momoValid} />
            {!momoValid && <p className="text-xs text-destructive">Numéro Airtel Money (07…) ou Mobicash (06…) attendu.</p>}
            <p className="text-xs text-muted-foreground">Pré-rempli au moment du paiement, sur cet appareil.</p>
          </div>
        )}
        <Button onClick={save} disabled={saving || !momoValid}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Enregistrer</Button>
      </CardContent>
    </Card>
  );
};

/* ───────────── Notifications ───────────── */
const NOTIF_OPTIONS: Record<string, Array<{ id: string; label: string; text: string }>> = {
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

const NotificationsTab = () => {
  const { user, primaryRole } = useAuth();
  const { toast } = useToast();
  const options = NOTIF_OPTIONS[primaryRole || "student"];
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
      toast({ title: "Préférences enregistrées sur cet appareil", description: "La synchronisation sera active après la mise à jour de la base." });
    } else if (error) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Préférences enregistrées" });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" />Notifications</CardTitle>
        <CardDescription>Choisissez ce que vous recevez, par e-mail et dans l'application.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-2 hidden grid-cols-[1fr_80px_80px] text-xs font-semibold uppercase text-muted-foreground sm:grid"><span /><span className="text-center">E-mail</span><span className="text-center">Appli</span></div>
        <ul className="divide-y">
          {options.map((o) => (
            <li key={o.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-4 sm:grid-cols-[1fr_80px_80px]">
              <div><p className="font-medium">{o.label}</p><p className="text-sm text-muted-foreground">{o.text}</p></div>
              <div className="flex justify-center"><Switch checked={get(o.id).email} onCheckedChange={(v) => set(o.id, "email", v)} aria-label={`${o.label} par e-mail`} /></div>
              <div className="flex justify-center"><Switch checked={get(o.id).app} onCheckedChange={(v) => set(o.id, "app", v)} aria-label={`${o.label} dans l'application`} /></div>
            </li>
          ))}
        </ul>
        <Button className="mt-4" onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Enregistrer</Button>
      </CardContent>
    </Card>
  );
};

/* ───────────── Sécurité ───────────── */
const PasswordCard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next.length < 8) return setError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
    if (next !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setError("");
    setLoading(true);
    // Vérifie le mot de passe actuel avant de le changer
    const { error: authErr } = await supabase.auth.signInWithPassword({ email: user!.email!, password: current });
    if (authErr) { setLoading(false); return setError("Mot de passe actuel incorrect."); }
    const { error: upErr } = await supabase.auth.updateUser({ password: next });
    setLoading(false);
    if (upErr) return setError(upErr.message);
    setCurrent(""); setNext(""); setConfirm("");
    toast({ title: "Mot de passe modifié" });
  };

  const isOAuthOnly = user?.app_metadata?.provider && user.app_metadata.provider !== "email";

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5" />Mot de passe</CardTitle></CardHeader>
      <CardContent>
        {isOAuthOnly ? (
          <p className="text-sm text-muted-foreground">Vous vous connectez avec Google. Pour définir un mot de passe, utilisez <Link to="/mot-de-passe-oublie" className="text-primary hover:underline">Mot de passe oublié</Link>.</p>
        ) : (
          <form onSubmit={submit} className="grid max-w-md gap-4">
            <div className="space-y-2"><Label htmlFor="cur">Mot de passe actuel</Label><Input id="cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="new">Nouveau mot de passe</Label><Input id="new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="conf">Confirmer</Label><Input id="conf" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading || !current} className="w-fit">{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Changer le mot de passe</Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
};

const TwoFactorCard = () => {
  const { toast } = useToast();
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
    if (error || !data) return toast({ title: "Activation impossible", description: error?.message, variant: "destructive" });
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  };

  const verify = async () => {
    if (!enroll) return;
    setBusy(true);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enroll.id, code: code.trim() });
    setBusy(false);
    if (error) return toast({ title: "Code incorrect", description: "Vérifiez l'heure de votre téléphone et réessayez.", variant: "destructive" });
    setEnroll(null); setCode("");
    toast({ title: "Double authentification activée" });
    refresh();
  };

  const disable = async () => {
    if (!factorId) return;
    setBusy(true);
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    setBusy(false);
    if (error) return toast({ title: "Erreur", description: error.message, variant: "destructive" });
    toast({ title: "Double authentification désactivée" });
    refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Smartphone className="h-5 w-5" />Double authentification</CardTitle>
        <CardDescription>Un code à 6 chiffres, généré par une application (Google Authenticator, Microsoft Authenticator…), est demandé à chaque connexion.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : factorId ? (
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-medium"><ShieldCheck className="h-4 w-4 text-primary" />Activée</span>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="outline" disabled={busy}>Désactiver</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Désactiver la double authentification ?</AlertDialogTitle><AlertDialogDescription>Votre compte ne sera plus protégé que par votre mot de passe.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={disable}>Désactiver</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : enroll ? (
          <div className="grid gap-6 md:grid-cols-[200px_1fr]">
            <img src={enroll.qr} alt="QR code à scanner avec votre application d'authentification" className="h-48 w-48 rounded-xl border bg-white p-2" />
            <div className="space-y-3">
              <p className="text-sm">1. Scannez ce QR code avec votre application.</p>
              <p className="text-xs text-muted-foreground">Impossible de scanner ? Saisissez la clé : <code className="break-all rounded bg-muted px-1.5 py-0.5">{enroll.secret}</code></p>
              <p className="text-sm">2. Entrez le code à 6 chiffres affiché.</p>
              <div className="flex max-w-xs gap-2">
                <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-label="Code à 6 chiffres" />
                <Button onClick={verify} disabled={busy || code.length !== 6}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Vérifier"}</Button>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setEnroll(null); setCode(""); }}>Annuler</Button>
            </div>
          </div>
        ) : (
          <Button onClick={start} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Activer la double authentification</Button>
        )}
      </CardContent>
    </Card>
  );
};

const SessionsCard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const signOutEverywhere = async () => {
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) return toast({ title: "Erreur", description: error.message, variant: "destructive" });
    navigate("/auth");
  };
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><LogOut className="h-5 w-5" />Sessions</CardTitle><CardDescription>Un appareil perdu ou partagé ? Déconnectez toutes vos sessions.</CardDescription></CardHeader>
      <CardContent><Button variant="outline" onClick={signOutEverywhere}>Se déconnecter de tous les appareils</Button></CardContent>
    </Card>
  );
};

/* ───────────── Compte ───────────── */
const AccountTab = () => {
  const { user, profile, roles } = useAuth();
  const { toast } = useToast();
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
      window.location.href = `mailto:contact@portecv.ga?subject=${encodeURIComponent("Demande de suppression de compte")}&body=${encodeURIComponent(`Merci de supprimer mon compte PorteCV (${user.email}).\n\n${reason}`)}`;
      return;
    }
    if (error) return toast({ title: "Erreur", description: error.message, variant: "destructive" });
    toast({ title: "Demande envoyée", description: "Votre compte et vos données seront supprimés sous 30 jours. Vous recevrez une confirmation par e-mail." });
    setReason("");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Download className="h-5 w-5" />Mes données</CardTitle><CardDescription>Téléchargez une copie des informations liées à votre compte (format JSON).</CardDescription></CardHeader>
        <CardContent><Button variant="outline" onClick={exportData} disabled={exporting}>{exporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Télécharger mes données</Button></CardContent>
      </Card>
      <Card className="border-destructive/40">
        <CardHeader><CardTitle className="flex items-center gap-2 text-destructive"><Trash2 className="h-5 w-5" />Supprimer mon compte</CardTitle><CardDescription>Votre PorteCV, vos candidatures et vos données personnelles seront définitivement supprimés sous 30 jours. Les factures sont conservées le temps exigé par la loi.</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <Textarea placeholder="Pourquoi partez-vous ? (facultatif)" value={reason} onChange={(e) => setReason(e.target.value)} className="max-w-lg" />
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive">Demander la suppression</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Supprimer définitivement votre compte ?</AlertDialogTitle><AlertDialogDescription>Cette action est irréversible une fois traitée. Pensez à télécharger vos données avant.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={requestDeletion} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Oui, supprimer</AlertDialogAction></AlertDialogFooter>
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

  return (
    <PageShell docTitle="Paramètres" narrow eyebrow="Mon compte" title="Paramètres"
      subtitle={<>Gérez votre profil, vos notifications et la sécurité de votre compte.{primaryRole && primaryRole !== "student" && <> Voir aussi <Link to="/equipe" className="text-primary hover:underline">Équipe</Link> et <Link to="/facturation" className="text-primary hover:underline">Facturation</Link>.</>}</>}
    >
      <Tabs value={tab} onValueChange={(v) => setParams({ onglet: v }, { replace: true })}>
        <TabsList className="mb-6 grid h-auto w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="profil">Profil</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="securite">Sécurité</TabsTrigger>
          <TabsTrigger value="compte">Compte</TabsTrigger>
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
