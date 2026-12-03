// PostJob.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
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
  Crown,
  Sparkles,
  CheckCircle2,
  PartyPopper,
  Loader2,
} from "lucide-react";

import airtelMoney from "@/assets/airtel-money.png";
import { MobileMoneyBadge } from "@/components/payments/MobileMoney";

const steps = [
  { id: 1, label: "INFORMATIONS", icon: Info },
  { id: 2, label: "PROFIL", icon: CheckCircle2 },
  { id: 3, label: "VALIDATION", icon: Check },
  { id: 4, label: "PAIEMENT", icon: CheckCircle2 },
];

const contractTypes = ["Stage", "Alternance", "CDI", "CDD", "Freelance", "Job étudiant"];
const locations = ["Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda", "Lambaréné", "Télétravail"];
const sectors = ["Informatique / Digital", "Commerce / Vente", "Marketing / Communication", "Gestion / Finance", "Logistique / Transport", "BTP / Immobilier", "Santé / Médical", "Éducation / Formation", "Hôtellerie / Tourisme"];
const educationLevels = ["Sans diplôme", "Bac", "Bac+2 (BTS, DUT)", "Bac+3 (Licence)", "Bac+5 (Master)", "Bac+8 (Doctorat)"];
const experienceLevels = [
  { value: "debutant", label: "Débutant (0-1 an)" },
  { value: "intermediaire", label: "Intermédiaire (1-2 ans)" },
  { value: "confirme", label: "Confirmé (3-5 ans)" },
  { value: "senior", label: "Senior (5+ ans)" },
];
const skillSuggestions = ["Python", "Java", "PHP", "SQL", "Figma", "Excel", "Gestion", "Comptabilité", "React", "Node.js"];
const softSkillSuggestions = ["Travail d'équipe", "Communication", "Créativité", "Adaptabilité", "Leadership", "Rigueur", "Autonomie"];

// Nouveaux forfaits
const visibilityPlans = [
  { id: "basic", label: "Basic", desc: "1 annonce gratuite par mois, sans remontée", price: 0, icon: Eye, popular: false },
  { id: "premium", label: "Premium", desc: "Visibilité maximale – remontée en tête, alertes", price: 45000, icon: Crown, popular: true },
  { id: "illimite", label: "Illimité", desc: "Annonces illimitées + statistiques + priorité CV Premium", price: 85000, icon: Sparkles, popular: false },
];

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireConfetti, fireSideConfetti } = useConfetti();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("basic");
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("airtel");

  const [formData, setFormData] = useState({
    title: "",
    contractType: "",
    location: "",
    sector: "",
    description: "",
    matchScore: 75,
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

  const handlePublish = async (paymentMethod?: string) => {
    if (!user) { navigate("/auth"); return; }
    setIsSubmitting(true);
    try {
      const { data: rec } = await supabase.from("company_recruiters").select("company_id").eq("user_id", user.id).maybeSingle();
      let companyId = rec?.company_id;
      if (!companyId) {
        const { data: c } = await supabase.from("companies").insert({ name: "Ma Société" }).select("id").single();
        companyId = c!.id;
        await supabase.from("company_recruiters").insert({ company_id: companyId, user_id: user.id });
      }
      
      // Insérer l'annonce avec le plan choisi
      const { error: insertError } = await supabase.from("job_postings").insert({
        company_id: companyId,
        created_by: user.id,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        contract_type: formData.contractType,
        experience_required: formData.experience,
        skills_required: formData.skills,
        status: "active",
        plan: selectedPlanId, // stocker le plan
      });
      if (insertError) throw insertError;

      // Si plan payant, créer une commande
      if (selectedPlan.price > 0 && user) {
        const { data: order } = await supabase.from("orders").insert({
          user_id: user.id,
          total_amount: selectedPlan.price,
          currency: "XAF",
          status: "pending",
          payment_method: paymentMethod === "mobicash" ? "mobicash" : "airtel_money",
        }).select("id").single();

        if (order) {
          await supabase.from("order_items").insert({
            order_id: order.id,
            item_type: "job_posting",
            item_name: `Annonce ${selectedPlan.label}`,
            quantity: 1,
            unit_price: selectedPlan.price,
          });
        }
      }

      setPublishSuccess(true);
      fireConfetti();
      setTimeout(() => fireSideConfetti(), 400);
      toast({ title: "🎉 Annonce publiée !", description: "Votre offre est maintenant visible" });
      setTimeout(() => navigate("/jobs"), 3000);
    } catch (error) {
      console.error(error);
      toast({ title: "Erreur", description: "Impossible de publier", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextFromStep3 = () => {
    if (selectedPlanId === "basic") {
      handlePublish();
    } else {
      setCurrentStep(4);
    }
  };

  if (publishSuccess) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 flex items-center justify-center">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-lg">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-accent to-accent/80 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-14 h-14 text-accent-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-3 flex items-center justify-center gap-2">
              <PartyPopper className="w-8 h-8 text-accent" /> Félicitations !
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              Votre annonce {selectedPlanId !== "basic" ? `${selectedPlan.label} ` : ""}a été publiée avec succès !
            </p>
            <div className="bg-card/50 rounded-xl p-4 mb-6 border">
              <p className="text-sm font-medium mb-3">🚀 Et maintenant ?</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="default" onClick={() => navigate("/cvtheque")} className="gap-2">
                  <Users className="w-4 h-4" /> Explorer la CVthèque
                </Button>
                <Button variant="outline" onClick={() => navigate("/jobs")} className="gap-2">
                  <Eye className="w-4 h-4" /> Voir mes annonces
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" /> Redirection...
            </div>
          </motion.div>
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
          <h1 className="text-2xl font-bold text-foreground">
            {currentStep === 4 ? "Paiement" : currentStep === 3 ? "Récapitulatif" : currentStep === 2 ? "Profil du Candidat" : "Nouvelle Annonce"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {currentStep === 4 ? `Finalisez le paiement de votre annonce ${selectedPlan.label}.` : currentStep === 3 ? "Vérifiez les détails." : currentStep === 2 ? "Définissez le profil idéal." : "Complétez les informations."}
          </p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-4 sm:gap-8 mb-8">
          {steps.filter(s => selectedPlanId === "basic" ? s.id <= 3 : true).map((step) => {
            const StepIcon = step.icon;
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;
            return (
              <div key={step.id} className="flex flex-col items-center gap-1.5">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  isCompleted ? "bg-emerald-500 text-white" : isActive ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {isCompleted ? <Check className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                </div>
                <span className={`text-[10px] font-semibold uppercase ${isActive ? "text-accent" : "text-muted-foreground"}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {/* Step 1 : Informations (inchangé) */}
            {currentStep === 1 && (
              <div className="space-y-5">
                {/* ... gardez le contenu existant ... */}
                <div className="space-y-1.5">
                  <Label>Titre de l'annonce</Label>
                  <Input value={formData.title} onChange={(e) => update("title", e.target.value)} className="h-12 rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Type de contrat</Label><Select onValueChange={(v) => update("contractType", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{contractTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>Localisation</Label><Select onValueChange={(v) => update("location", v)}><SelectTrigger><MapPin className="w-4 h-4" /><SelectValue /></SelectTrigger><SelectContent>{locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div>
                </div>
                <div><Label>Secteur</Label><Select onValueChange={(v) => update("sector", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{sectors.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Description</Label><Textarea value={formData.description} onChange={(e) => update("description", e.target.value)} className="min-h-[160px]" /></div>
                <Card className="p-4"><div className="flex justify-between"><span>Score de matching requis</span><span className="font-bold text-accent">{formData.matchScore}%</span></div><input type="range" min="50" max="100" value={formData.matchScore} onChange={(e) => update("matchScore", parseInt(e.target.value))} className="w-full accent-accent" /></Card>
                <div><Label>Compétences clés</Label><div className="flex flex-wrap gap-2">{formData.skills.map(s => <Badge key={s}>{s}<button onClick={() => update("skills", formData.skills.filter(sk => sk !== s))}><X className="w-3 h-3" /></button></Badge>)}<Input value={formData.newSkill} onChange={(e) => update("newSkill", e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSkill()} placeholder="+ Ajouter" className="h-8 w-28 rounded-full" /></div><div className="flex flex-wrap gap-1.5 mt-1">{skillSuggestions.filter(s => !formData.skills.includes(s)).slice(0,5).map(s => <button key={s} onClick={() => addSkill(s)} className="text-xs border-dashed rounded-full px-2 py-0.5">+ {s}</button>)}</div></div>
              </div>
            )}

            {/* Step 2 : Profil (inchangé) */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div><Label>Niveau d'études</Label><Select onValueChange={(v) => update("educationLevel", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{educationLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Expérience</Label><RadioGroup onValueChange={(v) => update("experience", v)} className="space-y-2">{experienceLevels.map(l => <label key={l.value} className="flex items-center gap-3 p-4 border rounded-xl"><RadioGroupItem value={l.value} /><span>{l.label}</span></label>)}</RadioGroup></div>
                <div><Label>Langues</Label><div className="flex flex-wrap gap-2">{formData.languages.map((l,i) => <Badge key={i}>{l.name} ({l.level})<button onClick={() => update("languages", formData.languages.filter((_,idx) => idx !== i))}><X className="w-3 h-3" /></button></Badge>)}<button className="text-sm border-dashed rounded-full px-3 py-1"><Plus className="w-3 h-3" /> Ajouter</button></div></div>
                <div><Label>Qualités</Label><div className="flex flex-wrap gap-2">{formData.softSkills.map(s => <Badge key={s}>{s}<button onClick={() => update("softSkills", formData.softSkills.filter(sk => sk !== s))}><X className="w-3 h-3" /></button></Badge>)}</div><div className="flex flex-wrap gap-1.5">{softSkillSuggestions.filter(s => !formData.softSkills.includes(s)).map(s => <button key={s} onClick={() => update("softSkills", [...formData.softSkills, s])} className="text-xs border-dashed rounded-full px-2 py-0.5">+ {s}</button>)}</div></div>
                <div><Label>Questions</Label>{formData.questions.map((q,i) => <Textarea key={i} value={q} onChange={(e) => { const qs = [...formData.questions]; qs[i] = e.target.value; update("questions", qs); }} className="min-h-[80px]" />)}<button onClick={() => update("questions", [...formData.questions, ""])} className="text-accent flex items-center gap-1"><Plus className="w-4 h-4" /> Ajouter une question</button></div>
              </div>
            )}

            {/* Step 3 : Validation avec choix du forfait */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-3"><div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center"><Briefcase className="w-5 h-5 text-accent" /></div><div><h3 className="font-bold">{formData.title || "Titre"}</h3><div className="flex gap-2 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /> {formData.location || "Localisation"} · <Briefcase className="w-3 h-3" /> {formData.contractType || "Type"}</div></div></div>
                    <button onClick={() => setCurrentStep(1)} className="text-accent text-sm">Modifier</button>
                  </div>
                </Card>

                <Card className="p-5 bg-gradient-to-r from-primary to-primary-light text-primary-foreground">
                  <div className="flex justify-between"><div><p className="text-3xl font-bold">142</p><p className="text-sm">talents correspondent</p><p className="text-xs opacity-70">Prêts à être notifiés</p></div><Users className="w-10 h-10 opacity-50" /></div>
                </Card>

                <div>
                  <Label className="text-xs font-semibold uppercase mb-2 block">Choisissez votre forfait</Label>
                  <div className="space-y-3">
                    {visibilityPlans.map((plan) => (
                      <button
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
                          selectedPlanId === plan.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedPlanId === plan.id ? "bg-accent/10" : "bg-muted"}`}>
                          <plan.icon className={`w-5 h-5 ${selectedPlanId === plan.id ? "text-accent" : "text-muted-foreground"}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground flex items-center gap-1">
                            {plan.label}
                            {plan.popular && <Badge className="bg-accent text-accent-foreground text-[10px] ml-2">Populaire</Badge>}
                          </p>
                          <p className="text-xs text-muted-foreground">{plan.desc}</p>
                        </div>
                        <span className={`font-bold text-sm ${plan.price === 0 ? "text-emerald-600" : "text-foreground"}`}>
                          {plan.price === 0 ? "Gratuit" : `${plan.price.toLocaleString("fr-FR")} FCFA`}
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
                <Card className="p-4 rounded-xl bg-gradient-to-r from-accent/10 to-primary/10">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center"><Crown className="w-6 h-6 text-accent" /></div>
                    <div className="flex-1"><p className="font-bold">Annonce {selectedPlan.label}</p><p className="text-sm text-muted-foreground">{formData.title}</p></div>
                    <span className="text-lg font-bold">{selectedPlan.price.toLocaleString("fr-FR")} FCFA</span>
                  </div>
                </Card>

                <div className="space-y-4">
                  <Label className="text-xs font-semibold uppercase">Mode de paiement</Label>
                  <div className="space-y-3">
                    <button onClick={() => setSelectedPaymentMethod("airtel")} className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 ${selectedPaymentMethod === "airtel" ? "border-accent bg-accent/5" : "border-border"}`}>
                      <div className="w-12 h-12 rounded-full bg-white p-2"><img src={airtelMoney} alt="Airtel Money" className="w-10 h-10 object-contain" /></div>
                      <div className="flex-1 text-left"><p className="font-semibold">Airtel Money</p><p className="text-xs text-muted-foreground">Paiement mobile Airtel</p></div>
                      <div className={`w-5 h-5 rounded-full border-2 ${selectedPaymentMethod === "airtel" ? "border-accent bg-accent" : "border-muted-foreground"}`}>{selectedPaymentMethod === "airtel" && <Check className="w-4 h-4 text-white" />}</div>
                    </button>
                    <button onClick={() => setSelectedPaymentMethod("mobicash")} className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 ${selectedPaymentMethod === "mobicash" ? "border-accent bg-accent/5" : "border-border"}`}>
                      <MobileMoneyBadge id="mobicash" className="h-10" />
                      <div className="flex-1 text-left"><p className="font-semibold">Mobicash</p><p className="text-xs text-muted-foreground">Paiement mobile Moov Africa Gabon Telecom</p></div>
                      <div className={`w-5 h-5 rounded-full border-2 ${selectedPaymentMethod === "mobicash" ? "border-accent bg-accent" : "border-muted-foreground"}`}>{selectedPaymentMethod === "mobicash" && <Check className="w-4 h-4 text-white" />}</div>
                    </button>
                  </div>
                </div>

                <Button onClick={() => handlePublish(selectedPaymentMethod)} disabled={isSubmitting} className="w-full h-12 gap-2">
                  {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Traitement...</> : <>Payer {selectedPlan.price.toLocaleString("fr-FR")} FCFA</>}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        {!publishSuccess && (
          <div className="flex justify-between mt-8">
            <Button variant="ghost" onClick={() => currentStep > 1 ? setCurrentStep(p => p-1) : navigate(-1)}><ChevronLeft className="w-4 h-4" /> Précédent</Button>
            {currentStep < 3 && <Button onClick={() => setCurrentStep(p => p+1)} className="bg-accent">Continuer <ChevronRight className="w-4 h-4" /></Button>}
            {currentStep === 3 && (
              <Button onClick={handleNextFromStep3} disabled={isSubmitting} className="bg-accent">
                {selectedPlanId === "basic" ? "Publier l'annonce" : "Continuer vers le paiement"} <ChevronRight className="w-4 h-4" />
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