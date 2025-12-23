import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { 
  User, 
  GraduationCap, 
  Briefcase, 
  Code, 
  FolderOpen, 
  Languages, 
  Award,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  X,
  Save
} from "lucide-react";

const steps = [
  { id: 1, title: "Informations personnelles", icon: User },
  { id: 2, title: "Formation", icon: GraduationCap },
  { id: 3, title: "Expériences", icon: Briefcase },
  { id: 4, title: "Compétences", icon: Code },
  { id: 5, title: "Projets", icon: FolderOpen },
  { id: 6, title: "Langues & Certifications", icon: Languages },
];

const CreerPorteCV = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Personal info
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    city: "",
    country: "Gabon",
    bio: "",
    linkedin: "",
    portfolio: "",
    // Education
    education: [{ school: "", degree: "", field: "", startYear: "", endYear: "", description: "" }],
    // Experience
    experiences: [{ company: "", position: "", startDate: "", endDate: "", current: false, description: "" }],
    // Skills
    skills: [] as string[],
    newSkill: "",
    // Projects
    projects: [{ title: "", description: "", technologies: "", link: "" }],
    // Languages & Certifications
    languages: [{ name: "", level: "" }],
    certifications: [{ name: "", issuer: "", year: "" }],
  });

  const progress = (currentStep / steps.length) * 100;

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleArrayChange = (arrayName: string, index: number, field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [arrayName]: (prev[arrayName as keyof typeof prev] as any[]).map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addArrayItem = (arrayName: string, template: object) => {
    setFormData((prev) => ({
      ...prev,
      [arrayName]: [...(prev[arrayName as keyof typeof prev] as any[]), template],
    }));
  };

  const removeArrayItem = (arrayName: string, index: number) => {
    setFormData((prev) => ({
      ...prev,
      [arrayName]: (prev[arrayName as keyof typeof prev] as any[]).filter((_, i) => i !== index),
    }));
  };

  const addSkill = () => {
    if (formData.newSkill.trim() && !formData.skills.includes(formData.newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, prev.newSkill.trim()],
        newSkill: "",
      }));
    }
  };

  const removeSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange("firstName", e.target.value)}
                  placeholder="Votre prénom"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange("lastName", e.target.value)}
                  placeholder="Votre nom"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="votre@email.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="+241 XX XX XX XX"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">Ville *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  placeholder="Libreville"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Pays</Label>
                <Select value={formData.country} onValueChange={(value) => handleInputChange("country", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gabon">Gabon</SelectItem>
                    <SelectItem value="Cameroun">Cameroun</SelectItem>
                    <SelectItem value="Congo">Congo</SelectItem>
                    <SelectItem value="Guinée Équatoriale">Guinée Équatoriale</SelectItem>
                    <SelectItem value="Autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Présentation / Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
                placeholder="Présentez-vous en quelques lignes..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn (optionnel)</Label>
                <Input
                  id="linkedin"
                  value={formData.linkedin}
                  onChange={(e) => handleInputChange("linkedin", e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portfolio">Portfolio (optionnel)</Label>
                <Input
                  id="portfolio"
                  value={formData.portfolio}
                  onChange={(e) => handleInputChange("portfolio", e.target.value)}
                  placeholder="https://votre-portfolio.com"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            {formData.education.map((edu, index) => (
              <Card key={index} className="relative">
                <CardContent className="pt-6">
                  {formData.education.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => removeArrayItem("education", index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Établissement *</Label>
                      <Input
                        value={edu.school}
                        onChange={(e) => handleArrayChange("education", index, "school", e.target.value)}
                        placeholder="Nom de l'école / université"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Diplôme *</Label>
                      <Select
                        value={edu.degree}
                        onValueChange={(value) => handleArrayChange("education", index, "degree", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Baccalauréat">Baccalauréat</SelectItem>
                          <SelectItem value="BTS">BTS</SelectItem>
                          <SelectItem value="DUT">DUT</SelectItem>
                          <SelectItem value="Licence">Licence</SelectItem>
                          <SelectItem value="Master">Master</SelectItem>
                          <SelectItem value="Doctorat">Doctorat</SelectItem>
                          <SelectItem value="Autre">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div className="space-y-2">
                      <Label>Filière</Label>
                      <Input
                        value={edu.field}
                        onChange={(e) => handleArrayChange("education", index, "field", e.target.value)}
                        placeholder="Ex: Informatique"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Année début</Label>
                      <Input
                        value={edu.startYear}
                        onChange={(e) => handleArrayChange("education", index, "startYear", e.target.value)}
                        placeholder="2020"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Année fin</Label>
                      <Input
                        value={edu.endYear}
                        onChange={(e) => handleArrayChange("education", index, "endYear", e.target.value)}
                        placeholder="2023"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 mt-4">
                    <Label>Description (optionnel)</Label>
                    <Textarea
                      value={edu.description}
                      onChange={(e) => handleArrayChange("education", index, "description", e.target.value)}
                      placeholder="Décrivez votre formation..."
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => addArrayItem("education", { school: "", degree: "", field: "", startYear: "", endYear: "", description: "" })}
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une formation
            </Button>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {formData.experiences.map((exp, index) => (
              <Card key={index} className="relative">
                <CardContent className="pt-6">
                  {formData.experiences.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => removeArrayItem("experiences", index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Entreprise *</Label>
                      <Input
                        value={exp.company}
                        onChange={(e) => handleArrayChange("experiences", index, "company", e.target.value)}
                        placeholder="Nom de l'entreprise"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Poste *</Label>
                      <Input
                        value={exp.position}
                        onChange={(e) => handleArrayChange("experiences", index, "position", e.target.value)}
                        placeholder="Intitulé du poste"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="space-y-2">
                      <Label>Date début</Label>
                      <Input
                        type="month"
                        value={exp.startDate}
                        onChange={(e) => handleArrayChange("experiences", index, "startDate", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date fin</Label>
                      <Input
                        type="month"
                        value={exp.endDate}
                        onChange={(e) => handleArrayChange("experiences", index, "endDate", e.target.value)}
                        disabled={exp.current as boolean}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 mt-4">
                    <Label>Description</Label>
                    <Textarea
                      value={exp.description}
                      onChange={(e) => handleArrayChange("experiences", index, "description", e.target.value)}
                      placeholder="Décrivez vos missions et réalisations..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => addArrayItem("experiences", { company: "", position: "", startDate: "", endDate: "", current: false, description: "" })}
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une expérience
            </Button>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Ajouter une compétence</Label>
              <div className="flex gap-2">
                <Input
                  value={formData.newSkill}
                  onChange={(e) => handleInputChange("newSkill", e.target.value)}
                  placeholder="Ex: React, Python, Marketing..."
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                />
                <Button onClick={addSkill}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm">
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="ml-2 hover:text-destructive">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            {formData.skills.length === 0 && (
              <p className="text-muted-foreground text-sm text-center py-8">
                Ajoutez vos compétences techniques et transversales
              </p>
            )}
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Suggestions :</strong> JavaScript, Python, Excel, Gestion de projet, Communication, 
                Marketing digital, Comptabilité, Design graphique, Anglais...
              </p>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            {formData.projects.map((project, index) => (
              <Card key={index} className="relative">
                <CardContent className="pt-6">
                  {formData.projects.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => removeArrayItem("projects", index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Titre du projet *</Label>
                      <Input
                        value={project.title}
                        onChange={(e) => handleArrayChange("projects", index, "title", e.target.value)}
                        placeholder="Nom du projet"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={project.description}
                        onChange={(e) => handleArrayChange("projects", index, "description", e.target.value)}
                        placeholder="Décrivez le projet, vos contributions..."
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Technologies utilisées</Label>
                        <Input
                          value={project.technologies}
                          onChange={(e) => handleArrayChange("projects", index, "technologies", e.target.value)}
                          placeholder="React, Node.js, ..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Lien (optionnel)</Label>
                        <Input
                          value={project.link}
                          onChange={(e) => handleArrayChange("projects", index, "link", e.target.value)}
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => addArrayItem("projects", { title: "", description: "", technologies: "", link: "" })}
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un projet
            </Button>
          </div>
        );

      case 6:
        return (
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Languages className="w-5 h-5" />
                Langues
              </h3>
              {formData.languages.map((lang, index) => (
                <div key={index} className="flex gap-4 items-end">
                  <div className="flex-1 space-y-2">
                    <Label>Langue</Label>
                    <Input
                      value={lang.name}
                      onChange={(e) => handleArrayChange("languages", index, "name", e.target.value)}
                      placeholder="Français, Anglais..."
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>Niveau</Label>
                    <Select
                      value={lang.level}
                      onValueChange={(value) => handleArrayChange("languages", index, "level", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Débutant">Débutant</SelectItem>
                        <SelectItem value="Intermédiaire">Intermédiaire</SelectItem>
                        <SelectItem value="Avancé">Avancé</SelectItem>
                        <SelectItem value="Bilingue">Bilingue</SelectItem>
                        <SelectItem value="Natif">Natif</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.languages.length > 1 && (
                    <Button variant="ghost" size="icon" onClick={() => removeArrayItem("languages", index)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addArrayItem("languages", { name: "", level: "" })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter une langue
              </Button>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Award className="w-5 h-5" />
                Certifications
              </h3>
              {formData.certifications.map((cert, index) => (
                <div key={index} className="flex gap-4 items-end">
                  <div className="flex-1 space-y-2">
                    <Label>Certification</Label>
                    <Input
                      value={cert.name}
                      onChange={(e) => handleArrayChange("certifications", index, "name", e.target.value)}
                      placeholder="Nom de la certification"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>Organisme</Label>
                    <Input
                      value={cert.issuer}
                      onChange={(e) => handleArrayChange("certifications", index, "issuer", e.target.value)}
                      placeholder="Organisme émetteur"
                    />
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Année</Label>
                    <Input
                      value={cert.year}
                      onChange={(e) => handleArrayChange("certifications", index, "year", e.target.value)}
                      placeholder="2023"
                    />
                  </div>
                  {formData.certifications.length > 1 && (
                    <Button variant="ghost" size="icon" onClick={() => removeArrayItem("certifications", index)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addArrayItem("certifications", { name: "", issuer: "", year: "" })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter une certification
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
            Créer mon <span className="text-primary">PorteCV</span>
          </h1>
          <p className="text-muted-foreground">
            Complétez les informations étape par étape pour créer votre profil professionnel
          </p>
        </motion.div>

        {/* Progress */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-muted-foreground">Étape {currentStep} sur {steps.length}</span>
            <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          
          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex flex-col items-center gap-1 transition-colors ${
                    step.id === currentStep
                      ? "text-primary"
                      : step.id < currentStep
                      ? "text-primary/60"
                      : "text-muted-foreground"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      step.id === currentStep
                        ? "border-primary bg-primary text-primary-foreground"
                        : step.id < currentStep
                        ? "border-primary/60 bg-primary/10"
                        : "border-muted"
                    }`}
                  >
                    {step.id < currentStep ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs hidden md:block">{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {(() => {
                const Icon = steps[currentStep - 1].icon;
                return <Icon className="w-5 h-5 text-primary" />;
              })()}
              {steps[currentStep - 1].title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Précédent
              </Button>

              {currentStep === steps.length ? (
                <Button className="gap-2">
                  <Save className="w-4 h-4" />
                  Enregistrer mon PorteCV
                </Button>
              ) : (
                <Button onClick={nextStep}>
                  Suivant
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default CreerPorteCV;
