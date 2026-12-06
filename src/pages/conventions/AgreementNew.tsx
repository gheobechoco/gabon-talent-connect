/**
 * /conventions/nouvelle : création (ou modification avec ?edit=<id>) d'une convention de stage
 * ou d'un contrat. Paramètres facultatifs : ?student=<id>&job=<id>&title=… (depuis une candidature),
 * ?company=<id> pour une école.
 * Les droits sont vérifiés en base (RLS : seules l'entreprise et l'école créent ou modifient).
 */
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Loader2, Search, UserCheck } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { db, isMissingSchema } from "@/lib/db";
import {
  AGREEMENT_KINDS, createAgreement, findStudentByEmail, getAgreement, updateAgreement,
  type AgreementInput, type AgreementKind,
} from "@/lib/agreements";
import { isSchemaError } from "@/lib/agreementsUi";
import { SchemaNotice } from "@/components/conventions/AgreementBits";

interface StudentPick { id: string; name: string | null; school_name: string | null; level: string | null }

const KIND_ORDER: AgreementKind[] = ["stage_academique", "stage_insertion", "apprentissage", "professionnalisation"];

const emptyForm = {
  kind: "stage_academique" as AgreementKind,
  title: "",
  missions: "",
  start_date: "",
  end_date: "",
  weekly_hours: "",
  location: "",
  company_tutor: "",
  school_referent: "",
  allowance_fcfa: "",
  cnss_affiliation: true,
};

const AgreementNew = () => {
  const tx = useTx();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, primaryRole } = useAuth();
  const [params] = useSearchParams();
  const editId = params.get("edit");
  const jobId = params.get("job");
  const companyParam = params.get("company");

  const [form, setForm] = useState({ ...emptyForm, title: params.get("title") ?? "" });
  const [company, setCompany] = useState<{ id: string; name: string } | null>(null);
  const [student, setStudent] = useState<StudentPick | null>(null);
  const [presetStudentId, setPresetStudentId] = useState<string | null>(params.get("student"));
  const [email, setEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchMiss, setSearchMiss] = useState(false);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [blocked, setBlocked] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isSchool = primaryRole === "school";
  const isRecruiter = primaryRole === "recruiter";

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        if (editId) {
          const a = await getAgreement(editId);
          if (cancelled) return;
          if (!a) { setBlocked(tx("Convention introuvable.", "Agreement not found.")); return; }
          if (a.my_role !== "company" && a.my_role !== "school") { setBlocked(tx("Seules l'entreprise et l'école peuvent modifier la convention.", "Only the company and the school can edit the agreement.")); return; }
          if (a.status !== "draft" && a.status !== "pending_signatures") { setBlocked(tx("Cette convention ne peut plus être modifiée.", "This agreement can no longer be edited.")); return; }
          setCompany({ id: a.company_id, name: a.company_name });
          setStudent({ id: a.student_id, name: a.student_name, school_name: a.school_name, level: a.student_level });
          setPresetStudentId(null);
          setForm({
            kind: a.kind,
            title: a.title,
            missions: a.missions ?? "",
            start_date: a.start_date,
            end_date: a.end_date,
            weekly_hours: a.weekly_hours != null ? String(a.weekly_hours) : "",
            location: a.location ?? "",
            company_tutor: a.company_tutor ?? "",
            school_referent: a.school_referent ?? "",
            allowance_fcfa: a.allowance_fcfa != null ? String(a.allowance_fcfa) : "",
            cnss_affiliation: a.cnss_affiliation,
          });
        } else if (isRecruiter) {
          const { data, error } = await db.from("company_recruiters").select("company_id, companies(id, name)").eq("user_id", user.id).limit(1);
          if (error) throw error;
          const row = data?.[0];
          if (!row) { setBlocked(tx("Votre compte n'est relié à aucune entreprise. Complétez d'abord la fiche entreprise.", "Your account is not linked to a company. Complete your company profile first.")); return; }
          if (!cancelled) setCompany({ id: row.company_id, name: row.companies?.name ?? tx("Mon entreprise", "My company") });
        } else if (isSchool && companyParam) {
          const { data, error } = await db.from("companies").select("id, name").eq("id", companyParam).maybeSingle();
          if (error) throw error;
          if (!data) { setBlocked(tx("Entreprise introuvable.", "Company not found.")); return; }
          if (!cancelled) setCompany({ id: data.id, name: data.name });
        }
      } catch (e) {
        if (isSchemaError(e) || isMissingSchema(e as { code?: string; message?: string })) setMissing(true);
        else toast({ title: tx("Chargement impossible", "Could not load"), description: e instanceof Error ? e.message : (e as { message?: string })?.message, variant: "destructive" });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chargement initial par utilisateur et paramètres
  }, [user, editId, isRecruiter, isSchool, companyParam]);

  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const lookup = async () => {
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setErrors((er) => ({ ...er, student: tx("Saisissez une adresse e-mail valide.", "Enter a valid e-mail address.") }));
      return;
    }
    setSearching(true);
    setSearchMiss(false);
    try {
      const found = await findStudentByEmail(value);
      if (found) {
        setStudent({ id: found.student_id, name: found.name, school_name: found.school_name, level: found.level });
        setPresetStudentId(null);
        setErrors((er) => ({ ...er, student: "" }));
      } else {
        setSearchMiss(true);
      }
    } catch (e) {
      if (isSchemaError(e)) setMissing(true);
      else toast({ title: tx("Recherche impossible", "Search failed"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setSearching(false);
    }
  };

  const validate = () => {
    const er: Record<string, string> = {};
    if (!student && !presetStudentId) er.student = tx("Choisissez l'étudiant.", "Choose the student.");
    if (!form.title.trim()) er.title = tx("Indiquez l'intitulé du stage ou du poste.", "Enter the internship or position title.");
    if (!form.start_date) er.start_date = tx("Date de début obligatoire.", "Start date is required.");
    if (!form.end_date) er.end_date = tx("Date de fin obligatoire.", "End date is required.");
    if (form.start_date && form.end_date && form.end_date < form.start_date) er.end_date = tx("La fin doit être après le début.", "The end must be after the start.");
    if (form.weekly_hours) {
      const h = Number(form.weekly_hours);
      if (!Number.isInteger(h) || h < 1 || h > 60) er.weekly_hours = tx("Entre 1 et 60 heures.", "Between 1 and 60 hours.");
    }
    if (form.allowance_fcfa) {
      const n = Number(form.allowance_fcfa);
      if (!Number.isInteger(n) || n < 0) er.allowance_fcfa = tx("Montant entier en FCFA, sans espace.", "Whole amount in FCFA, no spaces.");
    }
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!company || !validate()) return;
    setSaving(true);
    const content = {
      kind: form.kind,
      title: form.title.trim(),
      missions: form.missions.trim() || null,
      start_date: form.start_date,
      end_date: form.end_date,
      weekly_hours: form.weekly_hours ? Number(form.weekly_hours) : null,
      location: form.location.trim() || null,
      company_tutor: form.company_tutor.trim() || null,
      school_referent: form.school_referent.trim() || null,
      allowance_fcfa: form.allowance_fcfa ? Number(form.allowance_fcfa) : null,
      cnss_affiliation: form.cnss_affiliation,
    };
    try {
      if (editId) {
        await updateAgreement(editId, content);
        toast({ title: tx("Convention modifiée", "Agreement updated"), description: tx("Les signatures sont à refaire.", "Signatures must be collected again.") });
        navigate(`/conventions/${editId}`);
      } else {
        const input: AgreementInput = { ...content, student_id: (student?.id ?? presetStudentId)!, company_id: company.id, job_id: jobId || null };
        const id = await createAgreement(input);
        toast({ title: tx("Convention créée", "Agreement created"), description: tx("L'étudiant et l'école sont prévenus.", "The student and the school have been notified.") });
        navigate(`/conventions/${id}`);
      }
    } catch (err) {
      if (isSchemaError(err)) setMissing(true);
      else toast({ title: tx("Enregistrement impossible", "Could not save"), description: err instanceof Error ? err.message : String(err), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const title = editId ? tx("Modifier la convention", "Edit agreement") : tx("Nouvelle convention", "New agreement");
  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 print:hidden">
      <Link to={editId ? `/conventions/${editId}` : "/conventions"}><ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden />{tx("Retour", "Back")}</Link>
    </Button>
  );

  const Guidance = ({ text }: { text: string }) => (
    <div className="rounded-lg border bg-card p-5">
      <p className="text-sm">{text}</p>
      <Button asChild size="sm" variant="outline" className="mt-4"><Link to="/conventions">{tx("Mes conventions", "My agreements")}</Link></Button>
    </div>
  );

  const renderBody = () => {
    if (missing) return <SchemaNotice />;
    if (!editId && primaryRole === "student") {
      return <Guidance text={tx("C'est l'entreprise d'accueil ou votre école qui prépare la convention. Donnez-leur l'adresse e-mail de votre compte PorteCV : vous recevrez une notification pour la relire et la signer.", "Your host company or your school prepares the agreement. Give them your PorteCV account e-mail: you will be notified to review and sign it.")} />;
    }
    if (!editId && isSchool && !companyParam) {
      return <Guidance text={tx("L'entreprise d'accueil crée la convention, l'école la valide et la signe. Demandez à l'entreprise de la préparer sur PorteCV avec l'e-mail de l'étudiant : elle apparaîtra dans vos conventions.", "The host company creates the agreement; the school reviews and signs it. Ask the company to prepare it on PorteCV with the student's e-mail: it will appear in your agreements.")} />;
    }
    if (!editId && !isRecruiter && !isSchool) {
      return <Guidance text={tx("Seules les entreprises et les écoles peuvent préparer une convention.", "Only companies and schools can prepare an agreement.")} />;
    }
    if (loading) return <div className="flex justify-center py-16" role="status" aria-label={tx("Chargement", "Loading")}><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
    if (blocked) return <Guidance text={blocked} />;
    if (!company) return <Guidance text={tx("Entreprise d'accueil introuvable.", "Host company not found.")} />;

    const err = (k: string) => errors[k] ? <p className="text-xs text-destructive" role="alert">{errors[k]}</p> : null;

    return (
      <form onSubmit={submit} noValidate className="space-y-6">
        {editId && (
          <div className="flex gap-3 rounded-lg border border-amber-600/40 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" aria-hidden />
            <p>{tx("Toute modification du contenu efface les signatures déjà posées. Les trois parties devront signer à nouveau.", "Any change to the content clears existing signatures. All three parties will have to sign again.")}</p>
          </div>
        )}

        <fieldset className="space-y-3 rounded-lg border bg-card p-4 sm:p-5">
          <legend className="px-1 text-base font-semibold">{tx("Type de convention", "Agreement type")}</legend>
          <RadioGroup value={form.kind} onValueChange={(v) => setForm((f) => ({ ...f, kind: v as AgreementKind }))} className="gap-2">
            {KIND_ORDER.map((k) => (
              <Label key={k} htmlFor={`kind-${k}`} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border p-3 font-normal has-[:checked]:border-primary has-[[data-state=checked]]:border-primary">
                <RadioGroupItem id={`kind-${k}`} value={k} className="mt-0.5" />
                <span>
                  <span className="block text-sm font-medium">{tx(AGREEMENT_KINDS[k].fr, AGREEMENT_KINDS[k].en)}</span>
                  <span className="block text-xs text-muted-foreground">{AGREEMENT_KINDS[k].law}</span>
                </span>
              </Label>
            ))}
          </RadioGroup>
          {form.kind === "apprentissage" && (
            <p className="text-xs text-muted-foreground">{tx("Contrat écrit de 6 mois à 2 ans (Art. 104), pour les 16 à 25 ans. Il doit être visé par le Ministère du Travail et l'ANFEP (Art. 103).", "Written contract of 6 months to 2 years (Art. 104), for ages 16 to 25. It must be approved by the Ministry of Labour and ANFEP (Art. 103).")}</p>
          )}
          {form.kind === "professionnalisation" && (
            <p className="text-xs text-muted-foreground">{tx("Pour les jeunes diplômés de 18 à 35 ans. Le contrat est déposé auprès de l'organisme national de l'emploi (Art. 126 à 130).", "For young graduates aged 18 to 35. The contract is filed with the national employment agency (Art. 126 to 130).")}</p>
          )}
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
          <legend className="px-1 text-base font-semibold">{tx("Parties", "Parties")}</legend>
          <div>
            <p className="text-xs text-muted-foreground">{tx("Entreprise d'accueil", "Host company")}</p>
            <p className="text-sm font-medium">{company.name}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="student-email">{tx("Étudiant", "Student")}</Label>
            {student ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
                <div className="flex items-start gap-2">
                  <UserCheck className="mt-0.5 h-4 w-4 text-emerald-600" aria-hidden />
                  <div>
                    <p className="text-sm font-medium">{student.name || tx("Étudiant", "Student")}</p>
                    <p className="text-xs text-muted-foreground">{[student.level, student.school_name || tx("École non renseignée", "No school on file")].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                {!editId && <Button type="button" size="sm" variant="ghost" onClick={() => setStudent(null)}>{tx("Changer", "Change")}</Button>}
              </div>
            ) : (
              <>
                {presetStudentId && (
                  <p className="rounded-md border bg-muted/40 p-3 text-sm">{tx("Étudiant repris de la candidature. Vous pouvez aussi le rechercher par e-mail.", "Student taken from the application. You can also search by e-mail.")}</p>
                )}
                <div className="flex gap-2">
                  <Input
                    id="student-email"
                    type="email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setSearchMiss(false); }}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); lookup(); } }}
                    placeholder={tx("e-mail du compte PorteCV de l'étudiant", "student's PorteCV account e-mail")}
                    aria-invalid={!!errors.student}
                  />
                  <Button type="button" variant="outline" onClick={lookup} disabled={searching}>
                    {searching ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden /> : <Search className="mr-1.5 h-4 w-4" aria-hidden />}
                    {tx("Rechercher", "Search")}
                  </Button>
                </div>
                {searchMiss && (
                  <p className="text-xs text-muted-foreground">{isSchool
                    ? tx("Aucun étudiant de votre école avec cet e-mail.", "No student of your school with this e-mail.")
                    : tx("Aucun étudiant avec cet e-mail. Demandez-lui de créer son compte PorteCV.", "No student with this e-mail. Ask them to create a PorteCV account.")}</p>
                )}
              </>
            )}
            {err("student")}
            <p className="text-xs text-muted-foreground">{tx("L'école de l'étudiant est ajoutée automatiquement comme troisième signataire.", "The student's school is added automatically as the third signatory.")}</p>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
          <legend className="px-1 text-base font-semibold">{tx("Objet et missions", "Purpose and tasks")}</legend>
          <div className="space-y-1.5">
            <Label htmlFor="title">{tx("Intitulé", "Title")} *</Label>
            <Input id="title" value={form.title} onChange={set("title")} placeholder={tx("Stage assistant comptable", "Accounting assistant internship")} aria-invalid={!!errors.title} />
            {err("title")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="missions">{tx("Missions confiées", "Assigned tasks")}</Label>
            <Textarea id="missions" rows={4} value={form.missions} onChange={set("missions")} placeholder={tx("Saisie des factures, rapprochements bancaires, préparation des déclarations…", "Invoice entry, bank reconciliations, preparing returns…")} />
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
          <legend className="px-1 text-base font-semibold">{tx("Dates, horaires et lieu", "Dates, hours and place")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="start">{tx("Début", "Start")} *</Label>
              <Input id="start" type="date" value={form.start_date} onChange={set("start_date")} aria-invalid={!!errors.start_date} />
              {err("start_date")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="end">{tx("Fin", "End")} *</Label>
              <Input id="end" type="date" min={form.start_date || undefined} value={form.end_date} onChange={set("end_date")} aria-invalid={!!errors.end_date} />
              {err("end_date")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hours">{tx("Heures par semaine", "Hours per week")}</Label>
              <Input id="hours" type="number" inputMode="numeric" min={1} max={60} value={form.weekly_hours} onChange={set("weekly_hours")} placeholder="40" aria-invalid={!!errors.weekly_hours} />
              {err("weekly_hours")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">{tx("Lieu", "Place")}</Label>
              <Input id="location" value={form.location} onChange={set("location")} placeholder="Libreville, Glass" />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
          <legend className="px-1 text-base font-semibold">{tx("Encadrement", "Supervision")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tutor">{tx("Tuteur en entreprise", "Company tutor")}</Label>
              <Input id="tutor" value={form.company_tutor} onChange={set("company_tutor")} placeholder={tx("Nom et fonction", "Name and role")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="referent">{tx("Référent à l'école", "School referent")}</Label>
              <Input id="referent" value={form.school_referent} onChange={set("school_referent")} placeholder={tx("Nom et fonction", "Name and role")} />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
          <legend className="px-1 text-base font-semibold">{tx("Allocation et protection sociale", "Allowance and social cover")}</legend>
          <div className="space-y-1.5">
            <Label htmlFor="allowance">{tx("Allocation mensuelle (FCFA)", "Monthly allowance (FCFA)")}</Label>
            <Input id="allowance" type="number" inputMode="numeric" min={0} step={1000} value={form.allowance_fcfa} onChange={set("allowance_fcfa")} className="sm:max-w-xs" aria-describedby="allowance-help" aria-invalid={!!errors.allowance_fcfa} />
            {err("allowance_fcfa")}
            <p id="allowance-help" className="text-xs text-muted-foreground">
              {form.kind === "apprentissage"
                ? tx("Rappel : l'apprenti perçoit au moins 50 % du SMIG les 6 premiers mois (Art. 110). Vérifiez le montant applicable.", "Reminder: an apprentice receives at least 50% of the minimum wage (SMIG) for the first 6 months (Art. 110). Check the applicable amount.")
                : form.kind === "professionnalisation"
                  ? tx("Rémunération prévue au contrat (Art. 126 à 131).", "Pay as set in the contract (Art. 126 to 131).")
                  : tx("Facultative pour un stage, Art. 120. Laissez vide si le stage n'est pas rémunéré.", "Optional for an internship, Art. 120. Leave empty if unpaid.")}
            </p>
          </div>
          <div className="flex min-h-11 items-start gap-3">
            <Checkbox id="cnss" checked={form.cnss_affiliation} onCheckedChange={(v) => setForm((f) => ({ ...f, cnss_affiliation: v === true }))} className="mt-0.5" />
            <Label htmlFor="cnss" className="font-normal leading-snug">
              {tx("L'entreprise affilie le stagiaire à la CNSS pour les risques professionnels (Art. 119).", "The company registers the intern with the CNSS for occupational risks (Art. 119).")}
            </Label>
          </div>
        </fieldset>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild type="button" variant="outline" className="min-h-11 sm:min-h-0">
            <Link to={editId ? `/conventions/${editId}` : "/conventions"}>{tx("Annuler", "Cancel")}</Link>
          </Button>
          <Button type="submit" size="lg" disabled={saving} className="min-h-11 sm:min-h-0">
            {saving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden />}
            {editId ? tx("Enregistrer", "Save") : tx("Créer la convention", "Create agreement")}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <PageShell app noindex narrow docTitle={title} title={title} eyebrow={back}
      subtitle={tx("L'étudiant et son école reçoivent une notification pour relire et signer.", "The student and their school are notified to review and sign.")}>
      <div className="mx-auto max-w-3xl">{renderBody()}</div>
    </PageShell>
  );
};

export default AgreementNew;
