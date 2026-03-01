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
  Users,
  Briefcase,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PublierAnnonce = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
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
  const totalSteps = 3;

  const sectors = [
    "Agriculture & Agroalimentaire",
    "Banque & Finance",
    "BTP & Construction",
    "Commerce & Distribution",
    "Éducation & Formation",
    "Énergie & Mines",
    "Hôtellerie & Restauration",
    "Industrie & Manufacture",
    "Informatique & Télécoms",
    "Santé & Pharmacie",
    "Services aux entreprises",
    "Transport & Logistique",
    "Autre",
  ];

  const employeeCounts = [
    "1-10 employés",
    "11-50 employés",
    "51-200 employés",
    "201-500 employés",
    "501-1000 employés",
    "Plus de 1000 employés",
  ];

  const countries = [
    "Gabon",
    "Cameroun",
    "Congo",
    "Guinée Équatoriale",
    "Centrafrique",
    "Tchad",
    "Autre",
  ];

  const functions = [
    "Directeur Général",
    "Directeur des Ressources Humaines",
    "Responsable RH",
    "Chargé de recrutement",
    "Assistant RH",
    "Gérant",
    "Autre",
  ];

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
    
    // Basic validation
    if (formData.email !== formData.confirmEmail) {
      toast({
        title: "Erreur",
        description: "Les adresses email ne correspondent pas.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.acceptTerms) {
      toast({
        title: "Erreur",
        description: "Vous devez accepter les conditions générales.",
        variant: "destructive",
      });
      return;
    }

    // Success
    toast({
      title: "Inscription réussie !",
      description: "Votre compte recruteur a été créé avec succès.",
    });
    
    // Redirect after success
    setTimeout(() => navigate("/espace-recruteur"), 2000);
  };

  const nextStep = () => {
    if (currentStep < totalSteps) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const steps = [
    { id: 1, label: "Entreprise", icon: Building2 },
    { id: 2, label: "Contact", icon: User },
    { id: 3, label: "Identifiants", icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      {/* Hero Section - Harmonisé avec JobDetail */}
      <section className="gradient-hero py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-4">
            <button 
              onClick={() => navigate(-1)} 
              className="flex items-center gap-1 text-sm text-primary-foreground/80 hover:text-primary-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </button>
          </div>
          
          <div className="text-center">
            <Badge className="bg-accent/20 text-accent-foreground border-0 mb-4">
              Recruteurs
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Publiez votre offre d'emploi
            </h1>
            <p className="text-lg text-primary-foreground/90 max-w-2xl mx-auto">
              Créez votre compte et accédez à la CVthèque de talents gabonais certifiés
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Steps Indicator - Style JobDetail */}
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
                    <span className={`text-xs font-medium mt-1 ${
                      isActive ? "text-accent" : "text-muted-foreground"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mx-2 ${
                      currentStep > i + 1 ? "bg-success" : "bg-border"
                    }`} />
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
              {/* Step 1: Company */}
              {currentStep === 1 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5" />
                      <h2 className="font-display text-xl font-semibold">Informations de l'entreprise</h2>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    {/* Company Name */}
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Nom de l'entreprise <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        placeholder="Nom de l'entreprise"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange("companyName", e.target.value)}
                        required
                        className="h-12 rounded-xl bg-background"
                      />
                      <p className="text-xs text-muted-foreground">
                        {formData.companyName.length}/50 caractères
                      </p>
                    </div>

                    {/* Address and Sector */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Adresse <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          placeholder="Adresse"
                          value={formData.address}
                          onChange={(e) => handleInputChange("address", e.target.value)}
                          required
                          className="h-12 rounded-xl bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Secteur d'activité <span className="text-destructive">*</span>
                        </Label>
                        <Select
                          value={formData.sector}
                          onValueChange={(value) => handleInputChange("sector", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl bg-background">
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {sectors.map((sector) => (
                              <SelectItem key={sector} value={sector}>{sector}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Description de l'entreprise <span className="text-destructive">*</span>
                      </Label>
                      <div className="border rounded-xl overflow-hidden">
                        <div className="flex items-center gap-2 p-2 border-b bg-muted/30">
                          <button className="p-1.5 rounded hover:bg-muted font-bold text-sm">B</button>
                          <button className="p-1.5 rounded hover:bg-muted italic text-sm">I</button>
                          <span className="w-px h-5 bg-border" />
                          <button className="p-1.5 rounded hover:bg-muted text-sm">≡</button>
                          <button className="p-1.5 rounded hover:bg-muted text-sm">🔗</button>
                        </div>
                        <Textarea
                          placeholder="Décrivez votre entreprise, ses activités, sa culture..."
                          value={formData.description}
                          onChange={(e) => handleInputChange("description", e.target.value)}
                          required
                          className="border-0 rounded-none min-h-[150px] focus-visible:ring-0"
                        />
                      </div>
                    </div>

                    {/* Location */}
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Code postal
                        </Label>
                        <Input
                          placeholder="Code postal"
                          value={formData.postalCode}
                          onChange={(e) => handleInputChange("postalCode", e.target.value)}
                          className="h-12 rounded-xl bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Ville <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          placeholder="Ville"
                          value={formData.city}
                          onChange={(e) => handleInputChange("city", e.target.value)}
                          required
                          className="h-12 rounded-xl bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Pays <span className="text-destructive">*</span>
                        </Label>
                        <Select
                          value={formData.country}
                          onValueChange={(value) => handleInputChange("country", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl bg-background">
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {countries.map((country) => (
                              <SelectItem key={country} value={country}>{country}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Employees and Website */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Nombre d'employés <span className="text-destructive">*</span>
                        </Label>
                        <Select
                          value={formData.employeeCount}
                          onValueChange={(value) => handleInputChange("employeeCount", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl bg-background">
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {employeeCounts.map((count) => (
                              <SelectItem key={count} value={count}>{count}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Site Internet
                        </Label>
                        <div className="relative">
                          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            placeholder="https://www.exemple.com"
                            value={formData.website}
                            onChange={(e) => handleInputChange("website", e.target.value)}
                            className="h-12 pl-12 rounded-xl bg-background"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Logo Upload */}
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Logo de l'entreprise
                      </Label>
                      <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors cursor-pointer bg-background">
                        <input
                          type="file"
                          accept=".png,.gif,.jpg,.jpeg"
                          onChange={handleFileChange}
                          className="hidden"
                          id="logo-upload"
                        />
                        <label htmlFor="logo-upload" className="cursor-pointer">
                          <Upload className="w-8 h-8 mx-auto text-primary mb-2" />
                          <p className="text-sm text-muted-foreground">
                            {formData.logo ? formData.logo.name : "Cliquez pour charger le logo"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            PNG, GIF, JPG, JPEG
                          </p>
                        </label>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Step 2: Contact */}
              {currentStep === 2 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5" />
                      <h2 className="font-display text-xl font-semibold">Coordonnées de contact</h2>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    {/* Civility and Name */}
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Civilité <span className="text-destructive">*</span>
                        </Label>
                        <Select
                          value={formData.civility}
                          onValueChange={(value) => handleInputChange("civility", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl bg-background">
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="M.">M.</SelectItem>
                            <SelectItem value="Mme">Mme</SelectItem>
                            <SelectItem value="Mlle">Mlle</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Prénom <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          placeholder="Prénom"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                          required
                          className="h-12 rounded-xl bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Nom <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          placeholder="Nom"
                          value={formData.lastName}
                          onChange={(e) => handleInputChange("lastName", e.target.value)}
                          required
                          className="h-12 rounded-xl bg-background"
                        />
                      </div>
                    </div>

                    {/* Function and LinkedIn */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Fonction <span className="text-destructive">*</span>
                        </Label>
                        <Select
                          value={formData.function}
                          onValueChange={(value) => handleInputChange("function", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl bg-background">
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {functions.map((func) => (
                              <SelectItem key={func} value={func}>{func}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          LinkedIn
                        </Label>
                        <Input
                          placeholder="https://linkedin.com/in/..."
                          value={formData.linkedin}
                          onChange={(e) => handleInputChange("linkedin", e.target.value)}
                          className="h-12 rounded-xl bg-background"
                        />
                      </div>
                    </div>

                    {/* Phones */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Téléphone principal <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex gap-2">
                          <div className="flex items-center gap-2 px-4 bg-muted border border-border rounded-xl">
                            <span className="text-sm">🇬🇦</span>
                            <span className="text-sm font-medium">+241</span>
                          </div>
                          <Input
                            placeholder="06 03 12 34"
                            value={formData.phone1}
                            onChange={(e) => handleInputChange("phone1", e.target.value)}
                            required
                            className="flex-1 h-12 rounded-xl bg-background"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Téléphone secondaire
                        </Label>
                        <div className="flex gap-2">
                          <div className="flex items-center gap-2 px-4 bg-muted border border-border rounded-xl">
                            <span className="text-sm">🇬🇦</span>
                            <span className="text-sm font-medium">+241</span>
                          </div>
                          <Input
                            placeholder="06 03 12 34"
                            value={formData.phone2}
                            onChange={(e) => handleInputChange("phone2", e.target.value)}
                            className="flex-1 h-12 rounded-xl bg-background"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Step 3: Credentials */}
              {currentStep === 3 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Lock className="w-5 h-5" />
                      <h2 className="font-display text-xl font-semibold">Identifiants de connexion</h2>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    {/* Email and Password */}
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Email <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            type="email"
                            placeholder="votre@email.com"
                            value={formData.email}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                            required
                            className="h-12 pl-12 rounded-xl bg-background"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Confirmation <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            type="email"
                            placeholder="confirmez@email.com"
                            value={formData.confirmEmail}
                            onChange={(e) => handleInputChange("confirmEmail", e.target.value)}
                            required
                            className="h-12 pl-12 rounded-xl bg-background"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Mot de passe <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="********"
                            value={formData.password}
                            onChange={(e) => handleInputChange("password", e.target.value)}
                            required
                            className="h-12 pr-12 rounded-xl bg-background"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Info Card */}
                    <Card className="bg-accent/5 border-accent/20 p-4 rounded-xl">
                      <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-foreground mb-1">Sécurité de votre compte</p>
                          <p className="text-xs text-muted-foreground">
                            Votre mot de passe doit contenir au moins 8 caractères, inclure des majuscules, 
                            minuscules et chiffres pour une sécurité optimale.
                          </p>
                        </div>
                      </div>
                    </Card>

                    {/* Terms */}
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
                        <Checkbox
                          id="terms"
                          checked={formData.acceptTerms}
                          onCheckedChange={(checked) =>
                            handleInputChange("acceptTerms", checked as boolean)
                          }
                          className="mt-1"
                        />
                        <Label htmlFor="terms" className="text-sm leading-relaxed">
                          En créant mon compte, j'accepte les{" "}
                          <a href="/cgu" className="text-accent hover:underline font-medium">
                            Conditions Générales d'Utilisation
                          </a>{" "}
                          et la{" "}
                          <a href="/privacy" className="text-accent hover:underline font-medium">
                            Politique de Confidentialité
                          </a>
                          . Je certifie que les informations fournies sont exactes.
                        </Label>
                      </div>

                      <p className="text-xs text-muted-foreground text-center">
                        (<span className="text-destructive">*</span>) Champs obligatoires
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-8">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className="gap-2 rounded-xl h-12 px-6"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Précédent
                </Button>

                {currentStep < totalSteps ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl h-12 px-8 gap-2"
                  >
                    Continuer
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="bg-success hover:bg-success/90 text-success-foreground rounded-xl h-12 px-8 gap-2"
                  >
                    Créer mon compte
                    <CheckCircle2 className="w-4 h-4" />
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