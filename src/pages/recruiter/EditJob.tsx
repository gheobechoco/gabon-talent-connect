/**
 * /recruiter/edit-job/:jobId : modification d'une offre existante (table job_postings).
 * L'accès est limité aux recruteurs de l'entreprise par la politique RLS de job_postings.
 */
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Save, X, Plus, Loader2 } from "lucide-react";

const contractTypes = ["CDI", "CDD", "Stage", "Alternance", "Freelance", "Job étudiant"];
const experienceLevels = [
  { value: "debutant", label: "Débutant (0-1 an)" },
  { value: "intermediaire", label: "Intermédiaire (1-2 ans)" },
  { value: "confirme", label: "Confirmé (3-5 ans)" },
  { value: "senior", label: "Senior (5+ ans)" },
];

type JobForm = {
  title: string;
  contractType: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  description: string;
  skills: string[];
  experienceLevel: string;
  status: string;
  expiresAt: string;
};

const EditJob = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { toast } = useToast();
  const tx = useTx();
  const { user, primaryRole } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [formData, setFormData] = useState<JobForm>({
    title: "",
    contractType: "",
    location: "",
    salaryMin: 0,
    salaryMax: 0,
    description: "",
    skills: [],
    experienceLevel: "",
    status: "",
    expiresAt: "",
  });
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    // Vérifier les permissions
    if (!user || primaryRole !== "recruiter") {
      toast({
        title: tx("Accès non autorisé", "Access denied"),
        description: tx("Vous devez être recruteur pour modifier cette offre", "You must be a recruiter to edit this job"),
        variant: "destructive",
      });
      navigate("/espace-recruteur");
      return;
    }
    if (!jobId) return;

    const loadJob = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("job_postings")
        .select("id, title, contract_type, location, salary_min, salary_max, description, skills_required, experience_required, status, expires_at")
        .eq("id", jobId)
        .maybeSingle();
      if (error) {
        toast({ title: tx("Chargement impossible", "Could not load"), description: error.message, variant: "destructive" });
      }
      if (!data) {
        setNotFound(true);
      } else {
        setFormData({
          title: data.title ?? "",
          contractType: data.contract_type ?? "",
          location: data.location ?? "",
          salaryMin: data.salary_min ?? 0,
          salaryMax: data.salary_max ?? 0,
          description: data.description ?? "",
          skills: data.skills_required ?? [],
          experienceLevel: data.experience_required ?? "",
          status: data.status ?? "active",
          expiresAt: data.expires_at ? data.expires_at.slice(0, 10) : "",
        });
      }
      setLoading(false);
    };

    loadJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un chargement par offre
  }, [user, primaryRole, jobId]);

  const handleInputChange = <K extends keyof JobForm>(field: K, value: JobForm[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  const handleSave = async () => {
    if (!jobId) return;
    if (!formData.title || !formData.contractType || !formData.location) {
      toast({
        title: tx("Champs obligatoires", "Required fields"),
        description: tx("Indiquez le titre, le type de contrat et la localisation.", "Fill in the title, contract type and location."),
        variant: "destructive",
      });
      return;
    }
    if (formData.salaryMax && formData.salaryMax < formData.salaryMin) {
      toast({ title: tx("Rémunération incohérente", "Inconsistent pay"), description: tx("Le maximum doit être supérieur au minimum.", "The maximum must be higher than the minimum."), variant: "destructive" });
      return;
    }

    setIsSaving(true);
    const { error } = await supabase
      .from("job_postings")
      .update({
        title: formData.title.trim(),
        contract_type: formData.contractType,
        location: formData.location,
        salary_min: formData.salaryMin || null,
        salary_max: formData.salaryMax || null,
        description: formData.description || null,
        skills_required: formData.skills,
        experience_required: formData.experienceLevel || null,
        status: formData.status || "active",
        expires_at: formData.expiresAt || null,
      })
      .eq("id", jobId);
    setIsSaving(false);

    if (error) {
      toast({ title: tx("Enregistrement impossible", "Could not save"), description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: tx("Modifications enregistrées", "Changes saved"), description: tx("Votre offre est à jour.", "Your job is up to date.") });
    navigate(`/jobs/${jobId}`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-3xl">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2 mb-4 min-h-11 sm:min-h-0">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          {tx("Retour", "Back")}
        </Button>

        <div className="mb-6">
          <h1 className="font-sans text-2xl font-semibold text-foreground">{tx("Modifier l'offre", "Edit job")}</h1>
          {formData.title && !loading && <p className="mt-1 text-sm text-muted-foreground">{formData.title}</p>}
        </div>

        {loading ? (
          <div className="space-y-4" aria-busy="true" aria-label={tx("Chargement de l'offre", "Loading job")}>
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        ) : notFound ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">{tx("Offre introuvable ou vous n'y avez pas accès.", "Job not found or you don't have access to it.")}</p>
            <Button asChild size="sm" className="mt-4"><Link to="/recruiter/applications">{tx("Voir mes offres", "See my jobs")}</Link></Button>
          </Card>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">
            {/* Informations générales */}
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-semibold">{tx("Informations générales", "General information")}</h2>

              <div className="space-y-1.5">
                <Label htmlFor="ej-title" className="text-sm font-medium">
                  {tx("Titre de l'offre", "Job title")} <span className="text-destructive">*</span>
                </Label>
                <Input id="ej-title" value={formData.title} onChange={(e) => handleInputChange("title", e.target.value)} required />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">
                    {tx("Type de contrat", "Contract type")} <span className="text-destructive">*</span>
                  </Label>
                  <Select value={formData.contractType} onValueChange={(v) => handleInputChange("contractType", v)}>
                    <SelectTrigger aria-label={tx("Type de contrat", "Contract type")}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(contractTypes.includes(formData.contractType) || !formData.contractType ? contractTypes : [formData.contractType, ...contractTypes]).map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ej-location" className="text-sm font-medium">
                    {tx("Localisation", "Location")} <span className="text-destructive">*</span>
                  </Label>
                  <Input id="ej-location" value={formData.location} onChange={(e) => handleInputChange("location", e.target.value)} placeholder="Libreville" required />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ej-min" className="text-sm font-medium">{tx("Salaire minimum (FCFA)", "Minimum salary (FCFA)")}</Label>
                  <Input id="ej-min" type="number" inputMode="numeric" min={0} value={formData.salaryMin || ""} onChange={(e) => handleInputChange("salaryMin", parseInt(e.target.value) || 0)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ej-max" className="text-sm font-medium">{tx("Salaire maximum (FCFA)", "Maximum salary (FCFA)")}</Label>
                  <Input id="ej-max" type="number" inputMode="numeric" min={0} value={formData.salaryMax || ""} onChange={(e) => handleInputChange("salaryMax", parseInt(e.target.value) || 0)} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">{tx("Niveau d'expérience", "Experience level")}</Label>
                <Select value={formData.experienceLevel} onValueChange={(v) => handleInputChange("experienceLevel", v)}>
                  <SelectTrigger aria-label={tx("Niveau d'expérience", "Experience level")}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map(level => (
                      <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Description */}
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-semibold">{tx("Description du poste", "Job description")}</h2>
              <div className="space-y-1.5">
                <Label htmlFor="ej-desc" className="text-sm font-medium">{tx("Missions et profil recherché", "Duties and profile")}</Label>
                <Textarea id="ej-desc" value={formData.description} onChange={(e) => handleInputChange("description", e.target.value)} className="min-h-[160px]" />
              </div>
            </Card>

            {/* Compétences */}
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-semibold">{tx("Compétences requises", "Required skills")}</h2>
              {formData.skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="gap-1 px-2.5 py-1">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-1 rounded-sm hover:text-destructive"
                        aria-label={tx(`Retirer ${skill}`, `Remove ${skill}`)}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder={tx("Ajouter une compétence", "Add a skill")}
                  aria-label={tx("Nouvelle compétence", "New skill")}
                  className="flex-1"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                />
                <Button type="button" variant="outline" size="icon" onClick={addSkill} className="shrink-0" aria-label={tx("Ajouter la compétence", "Add skill")}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </Card>

            {/* Publication */}
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-semibold">{tx("Publication", "Publishing")}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">{tx("Statut", "Status")}</Label>
                  <Select value={formData.status} onValueChange={(v) => handleInputChange("status", v)}>
                    <SelectTrigger aria-label={tx("Statut", "Status")}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{tx("Active", "Active")}</SelectItem>
                      <SelectItem value="paused">{tx("En pause", "Paused")}</SelectItem>
                      <SelectItem value="closed">{tx("Fermée", "Closed")}</SelectItem>
                      {formData.status === "pending_payment" && (
                        <SelectItem value="pending_payment" disabled>{tx("En attente de paiement", "Awaiting payment")}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ej-exp" className="text-sm font-medium">{tx("Date d'expiration", "Expiry date")}</Label>
                  <Input id="ej-exp" type="date" value={formData.expiresAt} onChange={(e) => handleInputChange("expiresAt", e.target.value)} />
                </div>
              </div>
            </Card>

            {/* Boutons d'action */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" className="min-h-11 sm:min-h-0" onClick={() => navigate(-1)} disabled={isSaving}>
                {tx("Annuler", "Cancel")}
              </Button>
              <Button type="submit" size="lg" className="min-h-11 sm:min-h-0" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
                {tx("Enregistrer", "Save")}
              </Button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default EditJob;
