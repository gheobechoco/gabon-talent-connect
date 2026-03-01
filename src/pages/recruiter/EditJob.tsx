import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { 
  ArrowLeft, 
  Save, 
  X, 
  Plus, 
  Briefcase, 
  MapPin, 
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Calendar,
  Loader2
} from "lucide-react";

// Données mockées de l'offre
const mockJob = {
  id: "job-123",
  title: "Développeur Fullstack Junior",
  company: "Agence Digitale Leader au Gabon",
  companyId: "company-456",
  location: "Libreville, Gabon",
  contractType: "CDI",
  salaryMin: 400000,
  salaryMax: 600000,
  description: "Nous recherchons un développeur fullstack passionné...",
  missions: [
    "Conception et développement de nouvelles fonctionnalités",
    "Optimisation des performances front-end et back-end",
    "Collaboration avec l'équipe UI/UX Design",
    "Maintenance corrective et évolutive des applications",
  ],
  profilRecherche: "Nous recherchons un passionné (H/F) avec une première expérience...",
  skills: ["React.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Git & GitHub"],
  experienceLevel: "debutant",
  educationLevel: "Bac+3",
  status: "active",
  expiresAt: "2026-04-15",
};

const contractTypes = ["CDI", "CDD", "Stage", "Alternance", "Freelance"];
const experienceLevels = [
  { value: "debutant", label: "Débutant (0-1 an)" },
  { value: "intermediaire", label: "Intermédiaire (1-2 ans)" },
  { value: "confirme", label: "Confirmé (3-5 ans)" },
  { value: "senior", label: "Senior (5+ ans)" },
];
const educationLevels = ["Sans diplôme", "Bac", "Bac+2", "Bac+3", "Bac+5", "Bac+8"];

const EditJob = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { toast } = useToast();
  const { user, primaryRole } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    contractType: "",
    location: "",
    salaryMin: 0,
    salaryMax: 0,
    description: "",
    missions: [] as string[],
    profilRecherche: "",
    skills: [] as string[],
    experienceLevel: "",
    educationLevel: "",
    status: "",
    expiresAt: "",
  });
  const [newSkill, setNewSkill] = useState("");
  const [newMission, setNewMission] = useState("");

  useEffect(() => {
    // Vérifier les permissions
    if (!user || primaryRole !== "recruiter") {
      toast({
        title: "Accès non autorisé",
        description: "Vous devez être recruteur pour modifier cette offre",
        variant: "destructive",
      });
      navigate("/espace-recruteur");
      return;
    }

    // Charger les données de l'offre
    const loadJob = async () => {
      setLoading(true);
      try {
        // Simuler un appel API
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Vérifier que le recruteur est bien le propriétaire
        // if (mockJob.companyId !== user.companyId) {
        //   throw new Error("Non autorisé");
        // }

        setFormData({
          title: mockJob.title,
          contractType: mockJob.contractType,
          location: mockJob.location,
          salaryMin: mockJob.salaryMin,
          salaryMax: mockJob.salaryMax,
          description: mockJob.description,
          missions: mockJob.missions,
          profilRecherche: mockJob.profilRecherche,
          skills: mockJob.skills,
          experienceLevel: mockJob.experienceLevel,
          educationLevel: mockJob.educationLevel,
          status: mockJob.status,
          expiresAt: mockJob.expiresAt,
        });

      } catch (error) {
        console.error("Erreur de chargement:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger l'offre",
          variant: "destructive",
        });
        navigate("/espace-recruteur");
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [user, primaryRole, jobId, navigate, toast]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const addMission = () => {
    if (newMission.trim()) {
      setFormData(prev => ({
        ...prev,
        missions: [...prev.missions, newMission.trim()]
      }));
      setNewMission("");
    }
  };

  const removeMission = (index: number) => {
    setFormData(prev => ({
      ...prev,
      missions: prev.missions.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    // Validation
    if (!formData.title || !formData.contractType || !formData.location) {
      toast({
        title: "Champs obligatoires",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      // Simuler la sauvegarde
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Ici vous feriez un appel API pour sauvegarder
      // await fetch(`/api/jobs/${jobId}`, {
      //   method: 'PUT',
      //   body: JSON.stringify(formData)
      // });

      toast({
        title: "Modifications enregistrées !",
        description: "Votre offre a été mise à jour avec succès",
      });

      // Rediriger vers la page de détail de l'offre
      navigate(`/jobs/${jobId}`);

    } catch (error) {
      console.error("Erreur de sauvegarde:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer les modifications",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Chargement de l'offre...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="gradient-hero py-12">
        <div className="container mx-auto px-4">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'offre
          </button>

          <div className="text-center">
            <Badge className="bg-accent/20 text-accent-foreground border-0 mb-4">
              Mode Édition
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
              Modifier l'offre
            </h1>
            <p className="text-primary-foreground/90">{formData.title}</p>
          </div>
        </div>
      </section>

      {/* Formulaire d'édition */}
      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
            {/* Informations générales */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Informations générales</h2>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Titre de l'offre <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    className="h-12 rounded-xl"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Type de contrat <span className="text-destructive">*</span>
                    </Label>
                    <Select 
                      value={formData.contractType}
                      onValueChange={(v) => handleInputChange("contractType", v)}
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {contractTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Localisation <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      className="h-12 rounded-xl"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Salaire minimum (FCFA)
                    </Label>
                    <Input
                      type="number"
                      value={formData.salaryMin || ""}
                      onChange={(e) => handleInputChange("salaryMin", parseInt(e.target.value) || 0)}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Salaire maximum (FCFA)
                    </Label>
                    <Input
                      type="number"
                      value={formData.salaryMax || ""}
                      onChange={(e) => handleInputChange("salaryMax", parseInt(e.target.value) || 0)}
                      className="h-12 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Niveau d'expérience
                    </Label>
                    <Select 
                      value={formData.experienceLevel}
                      onValueChange={(v) => handleInputChange("experienceLevel", v)}
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {experienceLevels.map(level => (
                          <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Niveau d'études requis
                    </Label>
                    <Select 
                      value={formData.educationLevel}
                      onValueChange={(v) => handleInputChange("educationLevel", v)}
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {educationLevels.map(level => (
                          <SelectItem key={level} value={level}>{level}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Description du poste</h2>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Description générale
                  </Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    className="min-h-[120px] rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Missions
                  </Label>
                  <div className="space-y-2">
                    {formData.missions.map((mission, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                        <span className="flex-1 text-sm">{mission}</span>
                        <button
                          type="button"
                          onClick={() => removeMission(index)}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Input
                        value={newMission}
                        onChange={(e) => setNewMission(e.target.value)}
                        placeholder="Nouvelle mission..."
                        className="flex-1 rounded-xl"
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addMission())}
                      />
                      <Button type="button" onClick={addMission} className="shrink-0">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Profil recherché
                  </Label>
                  <Textarea
                    value={formData.profilRecherche}
                    onChange={(e) => handleInputChange("profilRecherche", e.target.value)}
                    className="min-h-[100px] rounded-xl"
                  />
                </div>
              </div>
            </Card>

            {/* Compétences */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Compétences requises</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {formData.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="gap-1 px-3 py-1.5">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Ajouter une compétence..."
                    className="flex-1 rounded-xl"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" onClick={addSkill} className="shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* Publication */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Paramètres de publication</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Statut
                    </Label>
                    <Select 
                      value={formData.status}
                      onValueChange={(v) => handleInputChange("status", v)}
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="paused">En pause</SelectItem>
                        <SelectItem value="closed">Fermée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Date d'expiration
                    </Label>
                    <Input
                      type="date"
                      value={formData.expiresAt}
                      onChange={(e) => handleInputChange("expiresAt", e.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Boutons d'action */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1 rounded-xl h-14"
                onClick={() => navigate(-1)}
                disabled={isSaving}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                size="lg"
                className="flex-[2] bg-success hover:bg-success/90 text-success-foreground rounded-xl h-14 gap-2"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Enregistrer les modifications
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default EditJob;