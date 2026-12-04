/**
 * /recruiter/entreprise : fiche entreprise + demande du badge « Entreprise vérifiée ».
 * Le recruteur saisit son RCCM et son NIF et joint un justificatif (Kbis/RCCM, attestation NIF).
 * L'équipe PorteCV valide depuis /admin/verifications. Modifier RCCM/NIF repasse en « en attente ».
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Clock, FileUp, Loader2, ShieldAlert } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/lib/db";

interface Company {
  id: string; name: string; description: string | null; website: string | null; city: string | null;
  rccm: string | null; nif: string | null; verification_status: string | null; verification_note: string | null; verification_document: string | null;
}

const Entreprise = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const [company, setCompany] = useState<Company | null | undefined>(undefined);
  const [form, setForm] = useState({ name: "", description: "", website: "", location: "", rccm: "", nif: "" });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data: rec, error: recError } = await supabase.from("company_recruiters").select("company_id").eq("user_id", user.id).limit(1).maybeSingle();
    if (recError) toast({ title: tx("Chargement impossible", "Could not load"), description: recError.message, variant: "destructive" });
    if (!rec) return setCompany(null);
    const { data, error } = await db.from("companies").select("*").eq("id", rec.company_id).maybeSingle();
    if (error) toast({ title: tx("Chargement impossible", "Could not load"), description: error.message, variant: "destructive" });
    setCompany(data ?? null);
    if (data) setForm({ name: data.name ?? "", description: data.description ?? "", website: data.website ?? "", location: data.city ?? "", rccm: data.rccm ?? "", nif: data.nif ?? "" });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [user]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const saveProfile = async () => {
    if (!company || !form.name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from("companies").update({
      name: form.name.trim(), description: form.description || null, website: form.website || null, city: form.location || null,
    }).eq("id", company.id);
    setSaving(false);
    if (error) return toast({ title: tx("Enregistrement impossible", "Could not save"), description: error.message, variant: "destructive" });
    toast({ title: tx("Fiche entreprise enregistrée", "Company profile saved") });
  };

  const requestVerification = async () => {
    if (!company) return;
    if (!form.rccm.trim() || !form.nif.trim()) return toast({ title: tx("RCCM et NIF obligatoires", "RCCM and NIF are required"), variant: "destructive" });
    if (!file && !company.verification_document) return toast({ title: tx("Ajoutez un justificatif", "Attach a supporting document"), variant: "destructive" });
    setSending(true);
    let path = company.verification_document;
    if (file) {
      path = `${company.id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("company-documents").upload(path, file, { upsert: false });
      if (upErr) { setSending(false); return toast({ title: tx("Envoi du fichier impossible", "Upload failed"), description: upErr.message, variant: "destructive" }); }
    }
    const { error } = await db.rpc("request_company_verification", { _company_id: company.id, _rccm: form.rccm, _nif: form.nif, _document: path });
    setSending(false);
    if (error) return toast({ title: tx("Demande impossible", "Request failed"), description: error.message, variant: "destructive" });
    toast({ title: tx("Demande envoyée", "Request sent"), description: tx("Nous vérifions vos documents sous 48 h ouvrées.", "We check your documents within 2 business days.") });
    setFile(null);
    load();
  };

  const status = company?.verification_status ?? "unverified";
  const statusBox = {
    verified: { icon: BadgeCheck, cls: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200", text: tx("Entreprise vérifiée : le badge apparaît sur vos offres.", "Verified company: the badge shows on your jobs.") },
    pending: { icon: Clock, cls: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200", text: tx("Vérification en cours (48 h ouvrées).", "Verification in progress (2 business days).") },
    rejected: { icon: ShieldAlert, cls: "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200", text: tx("Vérification refusée. Corrigez les informations et renvoyez la demande.", "Verification declined. Fix the details and resubmit.") },
    unverified: { icon: ShieldAlert, cls: "border-border bg-muted/40 text-foreground", text: tx("Pas encore vérifiée. Les offres d'entreprises vérifiées reçoivent plus de candidatures.", "Not verified yet. Jobs from verified companies get more applications.") },
  }[status] ?? null;

  return (
    <PageShell app noindex docTitle={tx("Mon entreprise", "My company")} title={tx("Mon entreprise", "My company")}
      subtitle={tx("Fiche publique et badge « Entreprise vérifiée » (RCCM / NIF).", "Public profile and “Verified company” badge (RCCM / NIF).")}>
      {company === undefined ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : company === null ? (
        <Card><CardContent className="py-10 text-center">
          <p className="text-sm text-muted-foreground">{tx("Publiez votre première offre : votre fiche entreprise sera créée automatiquement.", "Post your first job: your company profile will be created automatically.")}</p>
          <Button asChild size="sm" className="mt-4"><Link to="/recruiter/post-job">{tx("Publier une offre", "Post a job")}</Link></Button>
        </CardContent></Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base font-semibold">{tx("Fiche publique", "Public profile")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label htmlFor="c-name">{tx("Nom de l'entreprise", "Company name")}</Label><Input id="c-name" value={form.name} onChange={set("name")} /></div>
              <div className="space-y-1.5"><Label htmlFor="c-loc">{tx("Ville", "City")}</Label><Input id="c-loc" value={form.location} onChange={set("location")} placeholder="Libreville" /></div>
              <div className="space-y-1.5"><Label htmlFor="c-web">{tx("Site web", "Website")}</Label><Input id="c-web" type="url" value={form.website} onChange={set("website")} placeholder="https://" /></div>
              <div className="space-y-1.5"><Label htmlFor="c-desc">{tx("Présentation", "About")}</Label><Textarea id="c-desc" rows={4} value={form.description} onChange={set("description")} /></div>
              <Button size="sm" onClick={saveProfile} disabled={saving}>{saving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}{tx("Enregistrer", "Save")}</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{tx("Badge « Entreprise vérifiée »", "“Verified company” badge")}</CardTitle>
              <CardDescription>{tx("Les candidats savent que l'offre vient d'une entreprise réelle, immatriculée au Gabon.", "Candidates know the job comes from a real company registered in Gabon.")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {statusBox && (
                <div className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${statusBox.cls}`}>
                  <statusBox.icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>{statusBox.text}{company.verification_note && <p className="mt-1 text-xs opacity-80">{company.verification_note}</p>}</div>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label htmlFor="c-rccm">RCCM</Label><Input id="c-rccm" value={form.rccm} onChange={set("rccm")} placeholder="GA-LBV-01-2024-B12-00000" /></div>
                <div className="space-y-1.5"><Label htmlFor="c-nif">NIF</Label><Input id="c-nif" value={form.nif} onChange={set("nif")} /></div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-doc">{tx("Justificatif (PDF ou photo, 10 Mo max.)", "Supporting document (PDF or photo, 10 MB max.)")}</Label>
                <Input id="c-doc" type="file" accept="application/pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                {company.verification_document && !file && <p className="text-xs text-muted-foreground">{tx("Un justificatif est déjà enregistré.", "A document is already on file.")}</p>}
              </div>
              <Button size="sm" onClick={requestVerification} disabled={sending || status === "pending"}>
                {sending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <FileUp className="mr-1.5 h-4 w-4" />}
                {status === "verified" ? tx("Mettre à jour", "Update") : tx("Demander la vérification", "Request verification")}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </PageShell>
  );
};

export default Entreprise;
