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
  Pencil,
  UserCheck,
  CheckCircle2,
  PartyPopper,
  Loader2,
} from "lucide-react";

// Import des logos pour les paiements mobiles
import airtelMoney from "@/assets/airtel-money.png";
import moovMoney from "@/assets/moov-money.png";

const steps = [
  { id: 1, label: "INFORMATIONS", icon: Info },
  { id: 2, label: "PROFIL", icon: UserCheck },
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
const languageLevels = ["Langue maternelle", "Courant", "Professionnel", "Intermédiaire", "Notions"];
const skillSuggestions = ["Python", "Java", "PHP", "SQL", "Figma", "Excel", "Gestion", "Comptabilité", "React", "Node.js"];
const softSkillSuggestions = ["Travail d'équipe", "Communication", "Créativité", "Adaptabilité", "Leadership", "Rigueur", "Autonomie"];

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireConfetti, fireSideConfetti } = useConfetti();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [visibility, setVisibility] = useState("standard");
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

  const visibilityPrices: Record<string, number> = {
    standard: 0,
    premium: 15000,
    vip: 35000,
  };

  const handlePublish = async (paymentMethod?: string, phoneNumber?: string) => {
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
      await supabase.from("job_postings").insert({
        company_id: companyId,
        created_by: user.id,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        contract_type: formData.contractType,
        experience_required: formData.experience,
        skills_required: formData.skills,
        status: "active",
      });

      // If paid tier, create an order
      const price = visibilityPrices[visibility];
      if (price > 0 && user) {
        const { data: order } = await supabase.from("orders").insert({
          user_id: user.id,
          total_amount: price,
          currency: "XAF",
          status: "pending",
          payment_method: paymentMethod || "airtel",
        }).select("id").single();

        if (order) {
          await supabase.from("order_items").insert({
            order_id: order.id,
            item_type: "job_posting",
            item_name: `Annonce ${visibility.charAt(0).toUpperCase() + visibility.slice(1)}`,
            quantity: 1,
            unit_price: price,
          });
        }
      }

      setPublishSuccess(true);
      fireConfetti();
      setTimeout(() => fireSideConfetti(), 400);

      toast({ title: "🎉 Annonce publiée !", description: "Votre offre est maintenant visible" });
      setTimeout(() => navigate("/jobs"), 3000);
    } catch {
      toast({ title: "Erreur", description: "Impossible de publier", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextFromStep3 = () => {
    if (visibility === "standard") {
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
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", duration: 0.6 }}
            className="text-center max-w-lg"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-accent to-accent/80 rounded-full flex items-center justify-center shadow-lg"
            >
              <CheckCircle2 className="w-14 h-14 text-accent-foreground" />
            </motion.div>
            <h1 className="text-3xl font-bold text-foreground mb-3 flex items-center justify-center gap-2">
              <PartyPopper className="w-8 h-8 text-accent" /> Félicitations !
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              Votre annonce {visibility !== "standard" ? `${visibility === "premium" ? "Premium" : "VIP"} ` : ""}a été publiée avec succès !
            </p>
            
            <div className="bg-card/50 backdrop-blur rounded-xl p-4 mb-6 border">
              <p className="text-sm font-medium text-foreground mb-3">🚀 Et maintenant ?</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  variant="default"
                  size="lg"
                  onClick={() => navigate("/cvtheque")}
                  className="gap-2"
                >
                  <Users className="w-4 h-4" />
                  Explorer la CVthèque
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate("/jobs")}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Voir mes annonces
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Redirection vers vos annonces...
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
        {/* Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            {currentStep === 4 ? "Paiement" : currentStep === 3 ? "Récapitulatif & Validation" : currentStep === 2 ? "Profil du Candidat" : "Nouvelle Annonce"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {currentStep === 4 ? `Finalisez le paiement de votre annonce ${visibility === "premium" ? "Premium" : "VIP"}.` : currentStep === 3 ? "Vérifiez les détails avant la mise en ligne." : currentStep === 2 ? "Définissez le profil idéal pour ce poste." : "Complétez les informations pour attirer les meilleurs talents."}
          </p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-4 sm:gap-8 mb-8">
          {steps.filter(s => visibility === "standard" ? s.id <= 3 : true).map((step) => {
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
                <span className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? "text-accent" : "text-muted-foreground"}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {currentStep === 1 && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Titre de l'annonce</Label>
                  <Input value={formData.title} onChange={(e) => update("title", e.target.value)} placeholder="ex: Développeur Fullstack Junior" className="h-12 rounded-xl" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type de contrat</Label>
                    <Select value={formData.contractType} onValueChange={(v) => update("contractType", v)}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Stage" /></SelectTrigger>
                      <SelectContent>{contractTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Localisation</Label>
                    <Select value={formData.location} onValueChange={(v) => update("location", v)}>
                      <SelectTrigger className="h-12 rounded-xl"><MapPin className="w-4 h-4 mr-1 text-muted-foreground" /><SelectValue placeholder="Libreville" /></SelectTrigger>
                      <SelectContent>{locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Secteur d'activité</Label>
                  <Select value={formData.sector} onValueChange={(v) => update("sector", v)}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Informatique / Digital" /></SelectTrigger>
                    <SelectContent>{sectors.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description du poste</Label>
                  <div className="border rounded-xl overflow-hidden">
                    <div className="flex items-center gap-2 p-2 border-b bg-muted/30">
                      <button className="p-1.5 rounded hover:bg-muted font-bold text-sm">B</button>
                      <button className="p-1.5 rounded hover:bg-muted italic text-sm">I</button>
                      <span className="w-px h-5 bg-border" />
                      <button className="p-1.5 rounded hover:bg-muted text-sm">≡</button>
                      <button className="p-1.5 rounded hover:bg-muted text-sm">🔗</button>
                    </div>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => update("description", e.target.value)}
                      placeholder="Décrivez les missions et responsabilités..."
                      className="border-0 rounded-none min-h-[160px] focus-visible:ring-0"
                    />
                  </div>
                </div>

                <Card className="p-4 bg-muted/30 border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase text-muted-foreground">Score de matching requis</span>
                    <span className="text-sm font-bold text-accent">{formData.matchScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={formData.matchScore}
                    onChange={(e) => update("matchScore", parseInt(e.target.value))}
                    className="w-full accent-accent"
                  />
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <Info className="w-3 h-3" /> Seuls les candidats ayant un score supérieur à {formData.matchScore}% seront notifiés et mis en avant.
                  </p>
                </Card>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Compétences clés</Label>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((s) => (
                      <Badge key={s} className="bg-accent/10 text-accent border-accent/30 px-3 py-1 gap-1">
                        {s}
                        <button onClick={() => update("skills", formData.skills.filter((sk) => sk !== s))}><X className="w-3 h-3" /></button>
                      </Badge>
                    ))}
                    <div className="flex items-center gap-1">
                      <Input
                        value={formData.newSkill}
                        onChange={(e) => update("newSkill", e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                        placeholder="+ Ajouter"
                        className="h-8 w-28 text-sm rounded-full"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {skillSuggestions.filter((s) => !formData.skills.includes(s)).slice(0, 5).map((s) => (
                      <button key={s} onClick={() => addSkill(s)} className="text-xs text-muted-foreground hover:text-accent border border-dashed border-border rounded-full px-2 py-0.5 transition-colors">
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Niveau d'études requis</Label>
                  <Select value={formData.educationLevel} onValueChange={(v) => update("educationLevel", v)}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Master (Bac+5)" /></SelectTrigger>
                    <SelectContent>{educationLevels.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Expérience souhaitée</Label>
                  <RadioGroup value={formData.experience} onValueChange={(v) => update("experience", v)} className="space-y-2">
                    {experienceLevels.map((l) => (
                      <label
                        key={l.value}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                          formData.experience === l.value ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                        }`}
                      >
                        <RadioGroupItem value={l.value} className="text-accent" />
                        <span className="font-medium text-foreground">{l.label}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Langues</Label>
                  <div className="flex flex-wrap gap-2">
                    {formData.languages.map((l, i) => (
                      <Badge key={i} className="bg-primary text-primary-foreground px-3 py-1.5 gap-1 text-sm">
                        {l.name} ({l.level})
                        <button onClick={() => update("languages", formData.languages.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></button>
                      </Badge>
                    ))}
                    <button className="text-sm text-muted-foreground hover:text-accent flex items-center gap-1 border border-dashed border-border rounded-full px-3 py-1">
                      <Plus className="w-3 h-3" /> Ajouter
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Qualités recherchées</Label>
                  <div className="flex flex-wrap gap-2">
                    {formData.softSkills.map((s) => (
                      <Badge key={s} className="bg-accent/10 text-accent border-accent/30 px-3 py-1 gap-1">
                        {s}
                        <button onClick={() => update("softSkills", formData.softSkills.filter((sk) => sk !== s))}><X className="w-3 h-3" /></button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {softSkillSuggestions.filter((s) => !formData.softSkills.includes(s)).map((s) => (
                      <button key={s} onClick={() => update("softSkills", [...formData.softSkills, s])} className="text-xs text-muted-foreground hover:text-accent border border-dashed border-border rounded-full px-2 py-0.5">
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Questions de candidature</Label>
                    <span className="text-xs text-muted-foreground">OPTIONNEL</span>
                  </div>
                  {formData.questions.map((q, i) => (
                    <Textarea
                      key={i}
                      value={q}
                      onChange={(e) => {
                        const qs = [...formData.questions];
                        qs[i] = e.target.value;
                        update("questions", qs);
                      }}
                      placeholder="Ajouter une question personnalisée pour les candidats..."
                      className="rounded-xl min-h-[80px]"
                    />
                  ))}
                  <button
                    onClick={() => update("questions", [...formData.questions, ""])}
                    className="text-sm text-accent font-medium flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Ajouter une autre question
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-5">
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Aperçu de l'offre</Label>
                  <Card className="p-4 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                          <Briefcase className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground">{formData.title || "Titre du poste"}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            <MapPin className="w-3 h-3" /> {formData.location || "Localisation"} · <Briefcase className="w-3 h-3" /> {formData.contractType || "Type"}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => setCurrentStep(1)} className="text-sm text-accent font-semibold">Modifier</button>
                    </div>
                  </Card>
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Ciblage des talents</Label>
                  <Card className="p-5 rounded-xl bg-gradient-to-r from-primary to-primary-light text-primary-foreground">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-3xl font-bold">142</p>
                        <p className="text-sm opacity-90">talents correspondent</p>
                        <p className="text-xs opacity-70">Prêts à être notifiés dès la publication</p>
                      </div>
                      <Users className="w-10 h-10 opacity-50" />
                    </div>
                  </Card>
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Choix de visibilité</Label>
                  <div className="space-y-3">
                    {[
                      { id: "standard", label: "Standard", desc: "Publication basique", price: "Gratuit", icon: Eye },
                      { id: "premium", label: "Premium", desc: "Top des recherches & réseaux", price: "15 000 FCFA", icon: Crown },
                      { id: "vip", label: "VIP", desc: "Accompagnement personnalisé", price: "35 000 FCFA", icon: Crown },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setVisibility(opt.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
                          visibility === opt.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${visibility === opt.id ? "bg-accent/10" : "bg-muted"}`}>
                          <opt.icon className={`w-5 h-5 ${visibility === opt.id ? "text-accent" : "text-muted-foreground"}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{opt.label}</p>
                          <p className="text-xs text-muted-foreground">{opt.desc}</p>
                        </div>
                        <span className={`font-bold text-sm ${opt.id === "standard" ? "text-emerald-600" : "text-foreground"}`}>{opt.price}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-5">
                {/* Selected tier recap */}
                <Card className="p-4 rounded-xl bg-gradient-to-r from-accent/10 to-primary/10 border-accent/30">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <Crown className="w-6 h-6 text-accent" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-foreground">
                        Annonce {visibility === "premium" ? "Premium" : "VIP"}
                      </p>
                      <p className="text-sm text-muted-foreground">{formData.title || "Votre annonce"}</p>
                    </div>
                    <span className="text-lg font-bold text-foreground">
                      {new Intl.NumberFormat("fr-FR").format(visibilityPrices[visibility])} FCFA
                    </span>
                  </div>
                </Card>

                {/* Payment methods - uniquement Airtel Money et Moov Money */}
                <div className="space-y-4">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mode de paiement</Label>
                  <div className="space-y-3">
                    {/* Airtel Money */}
                    <button
                      onClick={() => setSelectedPaymentMethod("airtel")}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-colors ${
                        selectedPaymentMethod === "airtel"
                          ? "border-accent bg-accent/5"
                          : "border-border hover:border-accent/30"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center p-2">
                        <img src={airtelMoney} alt="Airtel Money" className="w-10 h-10 object-contain" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-foreground">Airtel Money</p>
                        <p className="text-xs text-muted-foreground">Paiement mobile Airtel</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 ${selectedPaymentMethod === "airtel" ? "border-accent bg-accent" : "border-muted-foreground"}`}>
                        {selectedPaymentMethod === "airtel" && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </button>

                    {/* Moov Money */}
                    <button
                      onClick={() => setSelectedPaymentMethod("moov")}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-colors ${
                        selectedPaymentMethod === "moov"
                          ? "border-accent bg-accent/5"
                          : "border-border hover:border-accent/30"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center p-2">
                        <img src={moovMoney} alt="Moov Money" className="w-10 h-10 object-contain" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-foreground">Moov Money</p>
                        <p className="text-xs text-muted-foreground">Paiement mobile Moov</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 ${selectedPaymentMethod === "moov" ? "border-accent bg-accent" : "border-muted-foreground"}`}>
                        {selectedPaymentMethod === "moov" && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </button>
                  </div>
                </div>

                <Button
                  onClick={() => handlePublish(selectedPaymentMethod)}
                  disabled={isSubmitting}
                  className="w-full h-12 text-base gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Traitement en cours...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" /> Payer {new Intl.NumberFormat("fr-FR").format(visibilityPrices[visibility])} FCFA
                    </>
                  )}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        {!publishSuccess && (
          <div className="flex items-center justify-between mt-8 pb-8">
            <Button
              variant="ghost"
              onClick={() => currentStep > 1 ? setCurrentStep((p) => p - 1) : navigate(-1)}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Précédent
            </Button>
            {currentStep < 3 ? (
              <Button onClick={() => setCurrentStep((p) => p + 1)} className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl px-8 gap-1 font-semibold">
                Continuer <ChevronRight className="w-4 h-4" />
              </Button>
            ) : currentStep === 3 ? (
              <Button onClick={handleNextFromStep3} disabled={isSubmitting} className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl px-8 gap-2 font-semibold">
                {visibility === "standard" ? (
                  <><Send className="w-4 h-4" /> Publier l'Annonce</>
                ) : (
                  <>Continuer vers le paiement <ChevronRight className="w-4 h-4" /></>
                )}
              </Button>
            ) : null}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PostJob;