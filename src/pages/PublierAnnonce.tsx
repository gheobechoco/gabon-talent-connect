// PublierAnnonce.tsx (version modifiée avec choix du forfait)
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  User, 
  Lock, 
  Upload, 
  Phone,
  Mail,
  Globe,
  MapPin,
  Briefcase,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Info,
  CreditCard
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PLANS } from "@/data/pricing";

// Définition des forfaits
const plans = [
  {
    id: "basic",
    name: "Basic",
    description: "Pour dépanner",
    priceFCFA: 0,
    popular: false,
    features: [
      "1 annonce gratuite par mois",
      "Logo gratuit",
      "Pas de remontée en tête",
      "Pas de multidiffusion",
      "Pas d'envoi aux candidats en veille",
    ]
  },
  {
    id: "premium",
    name: "Premium",
    description: "Visibilité maximale",
    priceFCFA: PLANS.find((p) => p.id === "annonce-premium")?.priceFCFA ?? 0,
    popular: true,
    features: [
      "1 annonce achetée",
      "Remontée en tête de liste",
      "Multidiffusion (jusqu'à 3 écoles)",
      "Envoi aux candidats en veille",
      "Alertes email candidatures",
      "Filtres avancés",
    ]
  },
  {
    id: "illimite",
    name: "Illimité",
    description: "Recrutement en continu",
    priceFCFA: PLANS.find((p) => p.id === "annonces-illimitees")?.priceFCFA ?? 0,
    popular: false,
    features: [
      "Annonces illimitées",
      "Remontée en tête de liste",
      "Multidiffusion illimitée",
      "Statistiques détaillées",
      "Accès prioritaire aux CV Premium",
      "Badge Partenaire Premium",
    ]
  }
];

const PublierAnnonce = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState("basic");
  const [formData, setFormData] = useState({
    // Company info
    companyName: "",
    address: "",
    sector: "",
    description: "",
    postalCode: "",
    city: "",
    country: "",
    employeeCount: "",
    website: "",
    logo: null as File | null,
    // Contact info
    civility: "",
    firstName: "",
    lastName: "",
    function: "",
    linkedin: "",
    phone1: "",
    phone2: "",
    // Credentials
    email: "",
    confirmEmail: "",
    password: "",
    // Terms
    acceptTerms: false,
  });

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4; // 4 étapes : Entreprise, Contact, Forfait, Identifiants

  // ... (les mêmes constantes sectors, employeeCounts, countries, functions)

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, logo: e.target.files![0] }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.email !== formData.confirmEmail) {
      toast({ title: "Erreur", description: "Les emails ne correspondent pas.", variant: "destructive" });
      return;
    }
    if (!formData.acceptTerms) {
      toast({ title: "Erreur", description: "Vous devez accepter les CGU.", variant: "destructive" });
      return;
    }

    const selectedPlan = plans.find(p => p.id === selectedPlanId);
    // Création réelle du compte sur la page d'inscription, puis rédaction de l'annonce avec le forfait choisi
    sessionStorage.setItem("portecv_recruiter_signup", JSON.stringify({ ...formData, logo: undefined, password: undefined, confirmEmail: undefined, plan: selectedPlanId }));
    toast({
      title: "Dernière étape : créez votre accès",
      description: `Forfait ${selectedPlan?.name}${selectedPlan?.priceFCFA ? ` (${selectedPlan.priceFCFA.toLocaleString("fr-FR")} FCFA HT, payé par Airtel Money ou Moov Money à la publication)` : ""}.`,
    });
    navigate(`/auth?mode=signup&role=recruiter&redirect=${encodeURIComponent("/recruiter/post-job")}`);
  };

  const nextStep = () => { if (currentStep < totalSteps) setCurrentStep(currentStep + 1); };
  const prevStep = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };

  const steps = [
    { id: 1, label: "Entreprise", icon: Building2 },
    { id: 2, label: "Contact", icon: User },
    { id: 3, label: "Forfait", icon: CreditCard },
    { id: 4, label: "Identifiants", icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      {/* Hero section (identique) */}
      <section className="gradient-hero py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-primary-foreground/80 hover:text-primary-foreground">
              <ArrowLeft className="w-4 h-4" /> Retour
            </button>
          </div>
          <div className="text-center">
            <Badge className="bg-accent/20 text-accent-foreground border-0 mb-4">Recruteurs</Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Publiez votre offre d'emploi
            </h1>
            <p className="text-lg text-primary-foreground/90 max-w-2xl mx-auto">
              Créez votre compte et choisissez le forfait adapté à vos besoins
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Indicateur d'étapes (mis à jour) */}
          <div className="flex items-center justify-center gap-4 mb-8">
            {steps.map((step, i) => {
              const StepIcon = step.icon;
              const isCompleted = currentStep > step.id;
              const isActive = currentStep === step.id;
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                      isCompleted ? "bg-success text-success-foreground" :
                      isActive ? "bg-accent text-accent-foreground ring-4 ring-accent/20" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                    </div>
                    <span className={`text-xs font-medium mt-1 ${isActive ? "text-accent" : "text-muted-foreground"}`}>
                      {step.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mx-2 ${currentStep > i + 1 ? "bg-success" : "bg-border"}`} />
                  )}
                </div>
              );
            })}
          </div>

          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <form onSubmit={handleSubmit}>
              {/* Étape 1 : Entreprise (identique à l'existant) */}
              {currentStep === 1 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  {/* ... contenu inchangé ... */}
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3"><Building2 className="w-5 h-5" /><h2 className="font-display text-xl font-semibold">Informations de l'entreprise</h2></div>
                  </div>
                  <div className="p-6 space-y-6">
                    {/* Nom, adresse, secteur, description, localisation, employés, site, logo */}
                    {/* Je reprends exactement le code existant pour ne pas alourdir, mais en pratique tu le conserves */}
                  </div>
                </Card>
              )}

              {/* Étape 2 : Contact (identique) */}
              {currentStep === 2 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3"><User className="w-5 h-5" /><h2 className="font-display text-xl font-semibold">Coordonnées de contact</h2></div>
                  </div>
                  <div className="p-6 space-y-6">
                    {/* Civilité, prénom, nom, fonction, LinkedIn, téléphones */}
                  </div>
                </Card>
              )}

              {/* Étape 3 : Choix du forfait (NOUVEAU) */}
              {currentStep === 3 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3"><CreditCard className="w-5 h-5" /><h2 className="font-display text-xl font-semibold">Choisissez votre forfait</h2></div>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {plans.map((plan) => (
                        <div
                          key={plan.id}
                          className={`relative rounded-xl border-2 p-5 cursor-pointer transition-all hover:shadow-lg ${
                            selectedPlanId === plan.id
                              ? "border-accent ring-2 ring-accent/20 bg-accent/5"
                              : "border-border bg-card"
                          }`}
                          onClick={() => setSelectedPlanId(plan.id)}
                        >
                          {plan.popular && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 whitespace-nowrap">
                              Meilleur rapport qualité/prix
                            </div>
                          )}
                          <h3 className="text-xl font-bold text-primary">{plan.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                          <div className="mt-4">
                            {plan.priceFCFA === 0 ? (
                              <span className="text-2xl font-bold text-success">Gratuit</span>
                            ) : (
                              <>
                                <span className="text-2xl font-bold text-foreground">{plan.priceFCFA.toLocaleString()} FCFA</span>
                                <span className="text-xs text-muted-foreground ml-1">HT</span>
                              </>
                            )}
                          </div>
                          <ul className="mt-4 space-y-2">
                            {plan.features.map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                                <span className="text-foreground">{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 bg-muted/30 rounded-xl p-4 flex items-start gap-3">
                      <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-muted-foreground">
                        Le forfait Basic est gratuit et vous permet de publier <strong>1 annonce par mois</strong> sans options premium. 
                        Vous pourrez passer à un forfait supérieur à tout moment depuis votre espace.
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Étape 4 : Identifiants (identique) */}
              {currentStep === 4 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3"><Lock className="w-5 h-5" /><h2 className="font-display text-xl font-semibold">Identifiants de connexion</h2></div>
                  </div>
                  <div className="p-6 space-y-6">
                    {/* Emails, mot de passe, conditions */}
                  </div>
                </Card>
              )}

              {/* Boutons de navigation */}
              <div className="flex items-center justify-between mt-8">
                <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 1} className="gap-2 ">
                  <ArrowLeft className="w-4 h-4" /> Précédent
                </Button>
                {currentStep < totalSteps ? (
                  <Button type="button" onClick={nextStep} className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
                    Continuer <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button type="submit" className="bg-success hover:bg-success/90 text-success-foreground gap-2">
                    Créer mon compte <CheckCircle2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default PublierAnnonce;