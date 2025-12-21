import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  ArrowRight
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

  const FormSection = ({ 
    icon: Icon, 
    title, 
    children 
  }: { 
    icon: React.ElementType; 
    title: string; 
    children: React.ReactNode;
  }) => (
    <div className="mb-8">
      <div className="bg-primary text-primary-foreground px-6 py-4 rounded-t-lg flex items-center gap-3">
        <Icon className="w-5 h-5" />
        <h2 className="font-display text-xl font-semibold">{title}</h2>
      </div>
      <div className="bg-card border border-t-0 border-border rounded-b-lg p-6">
        {children}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted">
      <Header />

      {/* Hero Section */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
            Recruteurs, inscrivez-vous et publiez vos offres d'emploi !
          </h1>
          <p className="text-lg text-primary-foreground/90 max-w-2xl mx-auto">
            Créez votre compte recruteur et accédez à la CVthèque de talents gabonais certifiés
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <form onSubmit={handleSubmit}>
            {/* Company Section */}
            <FormSection icon={Building2} title="Votre entreprise">
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">
                    Nom de l'entreprise <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="companyName"
                    placeholder="Nom de l'entreprise"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange("companyName", e.target.value)}
                    required
                    className="bg-background"
                  />
                  <p className="text-xs text-muted-foreground">
                    limite de 50 caractères, il reste : {50 - formData.companyName.length}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">
                    Adresse <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="address"
                    placeholder="Adresse"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>
                    Secteur d'activité <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.sector}
                    onValueChange={(value) => handleInputChange("sector", value)}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Secteur d'activité" />
                    </SelectTrigger>
                    <SelectContent>
                      {sectors.map((sector) => (
                        <SelectItem key={sector} value={sector}>
                          {sector}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">(5 choix max.)</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <Label htmlFor="description">
                  Description de l'entreprise <span className="text-destructive">*</span>
                </Label>
                <p className="text-xs text-muted-foreground">
                  Attention : si vous faites un copier-coller de Word, veuillez utiliser le bouton "Coller depuis Word"
                </p>
                <Textarea
                  id="description"
                  placeholder="Décrivez votre entreprise, ses activités, sa culture..."
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  required
                  className="min-h-[150px] bg-background"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Code postal</Label>
                  <Input
                    id="postalCode"
                    placeholder="Code postal"
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange("postalCode", e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">
                    Ville <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="city"
                    placeholder="Ville"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>
                    Pays <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.country}
                    onValueChange={(value) => handleInputChange("country", value)}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Pays" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>
                    Nombre d'employés <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.employeeCount}
                    onValueChange={(value) => handleInputChange("employeeCount", value)}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Nombre d'employés" />
                    </SelectTrigger>
                    <SelectContent>
                      {employeeCounts.map((count) => (
                        <SelectItem key={count} value={count}>
                          {count}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Site Internet de l'entreprise</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="website"
                      placeholder="https://www.exemple.com"
                      value={formData.website}
                      onChange={(e) => handleInputChange("website", e.target.value)}
                      className="pl-10 bg-background"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Logo</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 transition-colors cursor-pointer bg-background">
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
                        {formData.logo ? formData.logo.name : "(cliquez pour charger l'image)"}
                      </p>
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Extensions autorisées : png, gif, jpg, jpeg
                  </p>
                </div>
              </div>
            </FormSection>

            {/* Contact Section */}
            <FormSection icon={User} title="Vos coordonnées de contact">
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <Label>
                    Civilité <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.civility}
                    onValueChange={(value) => handleInputChange("civility", value)}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Civilité" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M.">M.</SelectItem>
                      <SelectItem value="Mme">Mme</SelectItem>
                      <SelectItem value="Mlle">Mlle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firstName">
                    Prénom <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="firstName"
                    placeholder="Prénom"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">
                    Nom <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="lastName"
                    placeholder="Nom"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <Label>
                    Quelle est votre fonction ? <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.function}
                    onValueChange={(value) => handleInputChange("function", value)}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Quelle est votre fonction ?" />
                    </SelectTrigger>
                    <SelectContent>
                      {functions.map((func) => (
                        <SelectItem key={func} value={func}>
                          {func}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin">Page LinkedIn</Label>
                  <Input
                    id="linkedin"
                    placeholder="https://linkedin.com/in/votre-profil"
                    value={formData.linkedin}
                    onChange={(e) => handleInputChange("linkedin", e.target.value)}
                    className="bg-background"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone1">
                    Téléphone principal <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 bg-muted border border-border rounded-md">
                      <span className="text-sm">🇬🇦</span>
                      <span className="text-sm font-medium">+241</span>
                    </div>
                    <Input
                      id="phone1"
                      placeholder="06 03 12 34"
                      value={formData.phone1}
                      onChange={(e) => handleInputChange("phone1", e.target.value)}
                      required
                      className="flex-1 bg-background"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone2">Téléphone secondaire</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 bg-muted border border-border rounded-md">
                      <span className="text-sm">🇬🇦</span>
                      <span className="text-sm font-medium">+241</span>
                    </div>
                    <Input
                      id="phone2"
                      placeholder="06 03 12 34"
                      value={formData.phone2}
                      onChange={(e) => handleInputChange("phone2", e.target.value)}
                      className="flex-1 bg-background"
                    />
                  </div>
                </div>
              </div>
            </FormSection>

            {/* Credentials Section */}
            <FormSection icon={Lock} title="Vos identifiants">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Votre email <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="votre@email.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                      className="pl-10 bg-background"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmEmail">
                    Confirmez votre email <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="confirmEmail"
                      type="email"
                      placeholder="Confirmez votre email"
                      value={formData.confirmEmail}
                      onChange={(e) => handleInputChange("confirmEmail", e.target.value)}
                      required
                      className="pl-10 bg-background"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">
                    Choisissez un mot de passe <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Mot de passe"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      required
                      className="pr-10 bg-background"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </FormSection>

            {/* Terms and Submit */}
            <div className="bg-card border border-border rounded-lg p-6 text-center">
              <p className="text-sm text-muted-foreground mb-4">
                (<span className="text-destructive">*</span>) champ obligatoire
              </p>

              <div className="flex items-center justify-center gap-2 mb-6">
                <Checkbox
                  id="terms"
                  checked={formData.acceptTerms}
                  onCheckedChange={(checked) =>
                    handleInputChange("acceptTerms", checked as boolean)
                  }
                />
                <Label htmlFor="terms" className="text-sm">
                  En cliquant sur le bouton « Je m'inscris » vous acceptez les{" "}
                  <a href="#" className="text-primary hover:underline">
                    Conditions Générales de Vente et d'Utilisation
                  </a>
                </Label>
              </div>

              <Button type="submit" variant="gold" size="xl" className="gap-2">
                Je m'inscris
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PublierAnnonce;
