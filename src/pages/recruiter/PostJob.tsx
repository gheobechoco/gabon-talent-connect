// PostJob.tsx
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useConfetti } from "@/hooks/useConfetti";
import {
  Briefcase,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Send,
  X,
  Plus,
  Info,
  Check,
  Users,
  Eye,
  TrendingUp,
  InfinityIcon,
  Receipt,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import PaymentMethods from "@/components/checkout/PaymentMethods";
import { PLANS } from "@/data/pricing";
import { db, isMissingSchema } from "@/lib/db";
import { createOrder, startPayment, waitForPayment, PAYMENT_MODE, type CatalogCode } from "@/lib/payments";
import { ManualPaymentPanel } from "@/components/payments/ManualPaymentPanel";
import type { MobileMoneyId } from "@/components/payments/MobileMoney";

const steps = [
  { id: 1, fr: "Informations", en: "Details", icon: Info },
  { id: 2, fr: "Profil", en: "Profile", icon: Users },
  { id: 3, fr: "Validation", en: "Review", icon: Check },
  { id: 4, fr: "Paiement", en: "Payment", icon: Receipt },
];

const contractTypes = ["Stage", "Alternance", "CDI", "CDD", "Freelance", "Job étudiant"];
const locations = ["Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda", "Lambaréné", "Télétravail"];
const benefitOptions = ["Transport", "Assurance santé", "Repas", "Logement", "Téléphone / data", "Primes", "Formation", "Télétravail partiel"];
const sectors = ["Informatique / Digital", "Commerce / Vente", "Marketing / Communication", "Gestion / Finance", "Logistique / Transport", "BTP / Immobilier", "Santé / Médical", "Éducation / Formation", "Hôtellerie / Tourisme", "RH / Ressources humaines", "Métiers techniques / Artisanat", "Agriculture / Agro-industrie", "Énergie / Mines"];
const educationLevels = ["Sans diplôme", "Bac", "Bac+2 (BTS, DUT)", "Bac+3 (Licence)", "Bac+5 (Master)", "Bac+8 (Doctorat)"];
const experienceLevels = [
  { value: "debutant", label: "Débutant (0-1 an)" },
  { value: "intermediaire", label: "Intermédiaire (1-2 ans)" },
  { value: "confirme", label: "Confirmé (3-5 ans)" },
  { value: "senior", label: "Senior (5+ ans)" },
];
const skillSuggestions = ["Python", "Java", "PHP", "SQL", "Figma", "Excel", "Gestion", "Comptabilité", "React", "Node.js"];
const softSkillSuggestions = ["Travail d'équipe", "Communication", "Créativité", "Adaptabilité", "Leadership", "Rigueur", "Autonomie"];

// Forfaits (prix communs à la page Tarifs, voir src/data/pricing.ts)
const planPrice = (id: string) => PLANS.find((p) => p.id === id)?.priceFCFA ?? 0;
const visibilityPlans = [
  { id: "basic", label: "Basic", desc: "Annonce de stage gratuite, en ligne 60 jours, sans remontée", price: 0, icon: Eye, popular: false, code: null },
  { id: "premium", label: "Premium", desc: "En ligne 60 jours, remontée en tête de liste", price: planPrice("annonce-premium"), icon: TrendingUp, popular: true, code: "annonce_premium" as CatalogCode },
  { id: "illimite", label: "Illimité", desc: "Annonces Premium illimitées pendant 12 mois, convention de stage et registre des stagiaires inclus", price: planPrice("annonces-illimitees"), icon: InfinityIcon, popular: false, code: "annonces_illimitees" as CatalogCode },
];

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const tx = useTx();
  const { fireConfetti, fireSideConfetti } = useConfetti();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("basic");
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [waitingPhone, setWaitingPhone] = useState<string | null>(null);
  const [manualOrder, setManualOrder] = useState<{ id: string; amount: number; method: MobileMoneyId } | null>(null);
  const jobSaved = useRef(false);

  const [formData, setFormData] = useState({
    title: "",
    contractType: "",
    location: "",
    sector: "",
    salaryMin: "",
    salaryMax: "",
    salaryPeriod: "mois",
    benefits: [] as string[],
    description: "",
    skills: [] as string[],
    newSkill: "",
    educationLevel: "",
    experience: "",
    languages: [{ name: "Français", level: "Langue maternelle" }, { name: "Anglais", level: "Professionnel" }] as Array<{ name: string; level: string }>,
    softSkills: ["Rigueur", "Autonomie"] as string[],
    questions: [""] as string[],
  });

  const update = (field: string, value: unknown) => setFormData((p) => ({ ...p, [field]: value }));
  const addSkill = (skill?: string) => {
    const s = (skill || formData.newSkill).trim();
    if (s && !formData.skills.includes(s)) {
      update("skills", [...formData.skills, s]);
      update("newSkill", "");
    }
  };

  const selectedPlan = visibilityPlans.find(p => p.id === selectedPlanId)!;

  /** Enregistre l'annonce. Une annonce payante sans crédit est mise « en attente de paiement » par la base. */
  const saveJob = async (): Promise<string> => {
    const { data: rec } = await supabase.from("company_recruiters").select("company_id").eq("user_id", user!.id).maybeSingle();
    let companyId = rec?.company_id;
    if (!companyId) {
      const { data: c, error } = await supabase.from("companies").insert({ name: "Ma Société" }).select("id").single();
      if (error) throw error;
      companyId = c.id;
      await supabase.from("company_recruiters").insert({ company_id: companyId, user_id: user!.id });
    }
    const job = {
      company_id: companyId,
      created_by: user!.id,
      title: formData.title,
      description: formData.description,
      location: formData.location,
      contract_type: formData.contractType,
      experience_required: formData.experience,
      skills_required: formData.skills,
      sector: formData.sector || null,
      salary_min: Number(formData.salaryMin) || null,
      salary_max: Number(formData.salaryMax) || null,
      salary_period: formData.salaryPeriod,
      benefits: formData.benefits,
      status: "active",
      plan: selectedPlanId,
    };
    let { data, error } = await db.from("job_postings").insert(job).select("status").single();
    if (error && isMissingSchema(error) && selectedPlanId === "basic") {
      // Base pas encore migrée : la colonne « plan » n'existe pas
      const { plan: _plan, sector: _s, salary_period: _p, benefits: _b, ...withoutPlan } = job;
      ({ data, error } = await db.from("job_postings").insert(withoutPlan).select("status").single());
    }
    if (error) throw error;
    jobSaved.current = true;
    return data?.status ?? "active";
  };

  const celebrate = (title: string, description: string) => {
    setPublishSuccess(true);
    fireConfetti();
    setTimeout(() => fireSideConfetti(), 400);
    toast({ title, description });
    setTimeout(() => navigate("/recruiter/dashboard"), 3000);
  };

  const fail = (error: unknown) => {
    console.error(error);
    const message = error instanceof Error ? error.message : (error as { message?: string })?.message;
    toast({ title: tx("Publication impossible", "Could not post"), description: message || tx("Réessayez dans un instant.", "Try again in a moment."), variant: "destructive" });
  };

  /** Annonce Basic, ou payante déjà couverte par un crédit */
  const handlePublish = async () => {
    if (!user) { navigate("/auth"); return; }
    setIsSubmitting(true);
    try {
      const status = await saveJob();
      if (status === "pending_payment") {
        setCurrentStep(4); // finalement pas de crédit disponible
        toast({ title: "Paiement requis", description: "Votre annonce est enregistrée : réglez le forfait pour la publier." });
        return;
      }
      celebrate(tx("Annonce publiée", "Job posted"), tx("Votre offre est maintenant visible.", "Your job is now live."));
    } catch (error) {
      fail(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Annonce payante : enregistrement, commande au prix serveur, demande Mobile Money */
  const handlePayAndPublish = async (method: string, phone?: string) => {
    if (!user) { navigate("/auth"); return; }
    if (!phone || !selectedPlan.code) return;
    setIsSubmitting(true);
    try {
      if (!jobSaved.current) await saveJob();
      const orderId = await createOrder([selectedPlan.code], method, phone);
      localStorage.setItem("portecv_default_momo_phone", phone);
      if (PAYMENT_MODE === "manual") {
        const { data: order } = await supabase.from("orders").select("total_amount").eq("id", orderId).single();
        setManualOrder({ id: orderId, amount: order?.total_amount ?? Math.round(selectedPlan.price * 1.18), method: method as MobileMoneyId });
        return;
      }
      const started = await startPayment(orderId);
      if (started.status === "paid") return celebrate(tx("Annonce publiée", "Job posted"), tx("Paiement confirmé, votre offre est en ligne.", "Payment confirmed, your job is live."));

      setWaitingPhone(phone);
      const status = await waitForPayment(orderId);
      setWaitingPhone(null);
      if (status === "paid") return celebrate(tx("Annonce publiée", "Job posted"), tx("Paiement confirmé, votre offre est en ligne.", "Payment confirmed, your job is live."));
      toast({
        title: status === "failed" ? "Paiement refusé" : "Paiement en attente",
        description: "Votre annonce est enregistrée et sera publiée dès la confirmation du paiement (voir Facturation).",
        variant: status === "failed" ? "destructive" : "default",
      });
      navigate("/facturation");
    } catch (error) {
      setWaitingPhone(null);
      fail(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Contrôles avant de passer à l'étape suivante (la base refuse aussi une offre sans rémunération) */
  const goNext = () => {
    if (currentStep === 1) {
      const missing = [!formData.title.trim() && "le titre", !formData.contractType && "le type de contrat", !formData.location && "la localisation", !(Number(formData.salaryMin) > 0) && "la rémunération"].filter(Boolean);
      if (missing.length) {
        toast({ title: "Informations manquantes", description: `Indiquez ${missing.join(", ")}.`, variant: "destructive" });
        return;
      }
      if (formData.salaryMax && Number(formData.salaryMax) < Number(formData.salaryMin)) {
        toast({ title: "Rémunération incohérente", description: "Le maximum doit être supérieur au minimum.", variant: "destructive" });
        return;
      }
    }
    setCurrentStep((p) => p + 1);
  };

  const handleNextFromStep3 = async () => {
    if (selectedPlanId === "basic") return handlePublish();
    // Crédit déjà acheté (forfait illimité ou annonce Premium non utilisée) : pas de nouveau paiement
    const { data } = await db.rpc("my_credits");
    const credits = Array.isArray(data) ? data[0] : data;
    if (credits && (credits.unlimited_jobs || (selectedPlanId === "premium" && credits.job_used < credits.job_total))) {
      return handlePublish();
    }
    setCurrentStep(4);
  };

  if (publishSuccess) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 flex items-center justify-center">
          <MotionConfig reducedMotion="user">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="text-center max-w-lg">
            <div className="w-14 h-14 mx-auto mb-5 bg-emerald-100 dark:bg-emerald-950/50 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 dark:text-emerald-400" />
            </div>
            <h1 className="font-sans text-2xl font-semibold text-foreground mb-2">
              {tx("Annonce publiée", "Job posted")}
            </h1>
            <p className="text-base text-muted-foreground mb-4">
              {tx(`Votre annonce ${selectedPlanId !== "basic" ? `${selectedPlan.label} ` : ""}est en ligne.`, `Your ${selectedPlanId !== "basic" ? `${selectedPlan.label} ` : ""}job is live.`)}
            </p>
            <div className="bg-card rounded-lg p-4 mb-6 border">
              <p className="text-sm font-medium mb-3">{tx("Et maintenant ?", "What next?")}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="default" onClick={() => navigate("/cvtheque")} className="gap-2">
                  <Users className="w-4 h-4" /> {tx("Explorer la CVthèque", "Browse CVs")}
                </Button>
                <Button variant="outline" onClick={() => navigate("/jobs")} className="gap-2">
                  <Eye className="w-4 h-4" /> {tx("Voir mes annonces", "See my jobs")}
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" /> {tx("Redirection…", "Redirecting…")}
            </div>
          </motion.div>
          </MotionConfig>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-6">
          <h1 className="font-sans text-2xl font-semibold text-foreground">
            {currentStep === 4 ? tx("Paiement", "Payment") : currentStep === 3 ? tx("Récapitulatif", "Summary") : currentStep === 2 ? tx("Profil du candidat", "Candidate profile") : tx("Nouvelle annonce", "New job")}
          </h1>
          <p className="text-muted-foreground text-sm">
            {currentStep === 4 ? `Finalisez le paiement de votre annonce ${selectedPlan.label}.` : currentStep === 3 ? "Vérifiez les détails." : currentStep === 2 ? "Définissez le profil idéal." : "Complétez les informations."}
          </p>
        </div>

        {/* Steps indicator */}
        <ol className="flex items-center justify-center gap-4 sm:gap-8 mb-8" aria-label={tx("Étapes", "Steps")}>
          {steps.filter(s => selectedPlanId === "basic" ? s.id <= 3 : true).map((step) => {
            const StepIcon = step.icon;
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;
            return (
              <li key={step.id} className="flex flex-col items-center gap-1.5" aria-current={isActive ? "step" : undefined}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                  isCompleted ? "border-emerald-600 bg-emerald-600 text-white" : isActive ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card text-muted-foreground"
                }`}>
                  {isCompleted ? <Check className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                </div>
                <span className={`text-xs font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                  {tx(step.fr, step.en)}
                </span>
              </li>
            );
          })}
        </ol>

        <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait">
          <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {/* Step 1 : Informations (inchangé) */}
            {currentStep === 1 && (
              <div className="space-y-5">
                {/* ... gardez le contenu existant ... */}
                <div className="space-y-1.5">
                  <Label>Titre de l'annonce</Label>
                  <Input value={formData.title} onChange={(e) => update("title", e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Type de contrat</Label><Select onValueChange={(v) => update("contractType", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{contractTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>Localisation</Label><Select onValueChange={(v) => update("location", v)}><SelectTrigger><MapPin className="w-4 h-4" /><SelectValue /></SelectTrigger><SelectContent>{locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div>
                </div>
                <div><Label>Secteur</Label><Select onValueChange={(v) => update("sector", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{sectors.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div><Label>{formData.contractType === "Stage" ? "Indemnité min. (FCFA)" : "Salaire min. (FCFA)"} *</Label><Input type="number" inputMode="numeric" min={0} value={formData.salaryMin} onChange={(e) => update("salaryMin", e.target.value)} placeholder="150000" /></div>
                  <div><Label>Maximum (FCFA)</Label><Input type="number" inputMode="numeric" min={0} value={formData.salaryMax} onChange={(e) => update("salaryMax", e.target.value)} placeholder="250000" /></div>
                  <div><Label>Période</Label><Select value={formData.salaryPeriod} onValueChange={(v) => update("salaryPeriod", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="mois">Par mois</SelectItem><SelectItem value="stage">Indemnité de stage / mois</SelectItem><SelectItem value="mission">Pour la mission</SelectItem></SelectContent></Select></div>
                </div>
                <p className="-mt-2 text-xs text-muted-foreground">Obligatoire : les offres avec rémunération reçoivent nettement plus de candidatures.</p>
                <div><Label>Avantages</Label><div className="flex flex-wrap gap-1.5">{benefitOptions.map((b) => { const on = formData.benefits.includes(b); return <button key={b} type="button" onClick={() => update("benefits", on ? formData.benefits.filter((x) => x !== b) : [...formData.benefits, b])} aria-pressed={on} className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${on ? "border-accent bg-accent/10 text-foreground" : "text-muted-foreground hover:border-accent/40"}`}>{b}</button>; })}</div></div>
                <div><Label>Description</Label><Textarea value={formData.description} onChange={(e) => update("description", e.target.value)} className="min-h-[160px]" /></div>
                <div><Label>Compétences clés</Label><div className="flex flex-wrap gap-2">{formData.skills.map(s => <Badge key={s} className="gap-1">{s}<button type="button" aria-label={tx(`Retirer ${s}`, `Remove ${s}`)} onClick={() => update("skills", formData.skills.filter(sk => sk !== s))}><X className="w-3 h-3" /></button></Badge>)}<Input value={formData.newSkill} onChange={(e) => update("newSkill", e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSkill()} placeholder={tx("Ajouter", "Add")} aria-label={tx("Nouvelle compétence", "New skill")} className="h-8 w-32" /></div><div className="flex flex-wrap gap-1.5 mt-1">{skillSuggestions.filter(s => !formData.skills.includes(s)).slice(0,5).map(s => <button key={s} type="button" onClick={() => addSkill(s)} className="rounded-md border border-dashed px-2 py-1 text-xs text-muted-foreground hover:text-foreground">+ {s}</button>)}</div></div>
              </div>
            )}

            {/* Step 2 : Profil (inchangé) */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div><Label>Niveau d'études</Label><Select onValueChange={(v) => update("educationLevel", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{educationLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Expérience</Label><RadioGroup onValueChange={(v) => update("experience", v)} className="space-y-2">{experienceLevels.map(l => <label key={l.value} className="flex min-h-11 items-center gap-3 rounded-lg border p-3"><RadioGroupItem value={l.value} /><span>{l.label}</span></label>)}</RadioGroup></div>
                <div><Label>Langues</Label><div className="flex flex-wrap gap-2">{formData.languages.map((l,i) => <Badge key={i} className="gap-1">{l.name} ({l.level})<button type="button" aria-label={tx(`Retirer ${l.name}`, `Remove ${l.name}`)} onClick={() => update("languages", formData.languages.filter((_,idx) => idx !== i))}><X className="w-3 h-3" /></button></Badge>)}</div></div>
                <div><Label>Qualités</Label><div className="flex flex-wrap gap-2">{formData.softSkills.map(s => <Badge key={s} className="gap-1">{s}<button type="button" aria-label={tx(`Retirer ${s}`, `Remove ${s}`)} onClick={() => update("softSkills", formData.softSkills.filter(sk => sk !== s))}><X className="w-3 h-3" /></button></Badge>)}</div><div className="mt-1 flex flex-wrap gap-1.5">{softSkillSuggestions.filter(s => !formData.softSkills.includes(s)).map(s => <button key={s} type="button" onClick={() => update("softSkills", [...formData.softSkills, s])} className="rounded-md border border-dashed px-2 py-1 text-xs text-muted-foreground hover:text-foreground">+ {s}</button>)}</div></div>
                <div><Label>Questions</Label>{formData.questions.map((q,i) => <Textarea key={i} value={q} onChange={(e) => { const qs = [...formData.questions]; qs[i] = e.target.value; update("questions", qs); }} className="min-h-[80px]" />)}<Button type="button" variant="ghost" size="sm" onClick={() => update("questions", [...formData.questions, ""])} className="mt-1"><Plus className="mr-1 h-4 w-4" /> {tx("Ajouter une question", "Add a question")}</Button></div>
              </div>
            )}

            {/* Step 3 : Validation avec choix du forfait */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-3"><div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center"><Briefcase className="w-5 h-5 text-accent" /></div><div><h3 className="font-semibold">{formData.title || tx("Titre", "Title")}</h3><div className="flex gap-2 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /> {formData.location || "Localisation"} · <Briefcase className="w-3 h-3" /> {formData.contractType || "Type"}</div></div></div>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentStep(1)}>{tx("Modifier", "Edit")}</Button>
                  </div>
                </Card>


                <div>
                  <Label className="text-sm font-medium mb-2 block">{tx("Choisissez votre forfait", "Choose your plan")}</Label>
                  <div className="space-y-3">
                    {visibilityPlans.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        aria-pressed={selectedPlanId === plan.id}
                        className={`w-full flex items-center gap-3 p-4 rounded-lg border text-left transition-colors ${
                          selectedPlanId === plan.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedPlanId === plan.id ? "bg-accent/10" : "bg-muted"}`}>
                          <plan.icon className={`w-5 h-5 ${selectedPlanId === plan.id ? "text-accent" : "text-muted-foreground"}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground flex items-center gap-1">
                            {plan.label}
                            {plan.popular && <Badge variant="secondary" className="text-[10px] ml-2">{tx("Recommandé", "Recommendar")}</Badge>}
                          </p>
                          <p className="text-xs text-muted-foreground">{plan.desc}</p>
                        </div>
                        <span className="font-semibold text-sm tabular-nums text-foreground">
                          {plan.price === 0 ? tx("Gratuit", "Free") : `${plan.price.toLocaleString("fr-FR")} FCFA ${tx("HT", "excl. tax")}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4 : Paiement (uniquement pour Premium/Illimité) */}
            {currentStep === 4 && (
              <div className="space-y-5">
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center"><Receipt className="w-5 h-5 text-muted-foreground" /></div>
                    <div className="flex-1"><p className="font-semibold">{tx("Annonce", "Job")} {selectedPlan.label}</p><p className="text-sm text-muted-foreground">{formData.title}</p></div>
                    <span className="text-base font-semibold tabular-nums">{selectedPlan.price.toLocaleString("fr-FR")} FCFA {tx("HT", "excl. tax")}</span>
                  </div>
                </Card>

                {manualOrder ? (
                  <Card className="p-5">
                    <ManualPaymentPanel
                      orderId={manualOrder.id}
                      amount={manualOrder.amount}
                      method={manualOrder.method}
                      onSubmitted={() => {
                        toast({ title: tx("Paiement envoyé pour vérification", "Payment sent for review"), description: tx("Votre annonce est enregistrée. Elle sera publiée dès la validation du transfert (notification).", "Your job is saved. It goes live once the transfer is validated (you'll be notified).") });
                        navigate("/facturation");
                      }}
                      onLater={() => navigate("/facturation")}
                    />
                  </Card>
                ) : waitingPhone ? (
                  <Card className="p-6 text-center" role="status" aria-live="polite">
                    <Loader2 className="w-6 h-6 mx-auto mb-4 animate-spin text-muted-foreground" />
                    <p className="font-semibold mb-1">Validez le paiement sur votre téléphone</p>
                    <p className="text-sm text-muted-foreground">
                      Une demande a été envoyée au {waitingPhone}. Composez votre code secret Mobile Money pour confirmer.
                    </p>
                  </Card>
                ) : (
                  <PaymentMethods
                    onPaymentSelect={handlePayAndPublish}
                    isProcessing={isSubmitting}
                    totalAmount={Math.round(selectedPlan.price * 1.18)}
                  />
                )}
                <p className="text-xs text-muted-foreground text-center">{tx("Montant TTC (TVA 18 % incluse). L'annonce est publiée dès la validation du paiement.", "Amount incl. 18% VAT. The job goes live once the payment is validated.")} <Link to="/cgv" className="underline underline-offset-2">{tx("Conditions de vente", "Terms of sale")}</Link></p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        </MotionConfig>

        {/* Navigation */}
        {!publishSuccess && (
          <div className="flex justify-between gap-3 mt-8">
            <Button variant="ghost" className="min-h-11 sm:min-h-0" onClick={() => currentStep > 1 ? setCurrentStep(p => p-1) : navigate(-1)}><ChevronLeft className="mr-1 h-4 w-4" /> {tx("Précédent", "Back")}</Button>
            {currentStep < 3 && <Button size="lg" className="min-h-11 sm:min-h-0" onClick={goNext}>{tx("Continuer", "Continue")} <ChevronRight className="ml-1 h-4 w-4" /></Button>}
            {currentStep === 3 && (
              <Button size="lg" className="min-h-11 sm:min-h-0" onClick={handleNextFromStep3} disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                {selectedPlanId === "basic" ? <><Send className="mr-1.5 h-4 w-4" />{tx("Publier", "Publish")}</> : <>{tx("Payer", "Pay")} <ChevronRight className="ml-1 h-4 w-4" /></>}
              </Button>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PostJob;