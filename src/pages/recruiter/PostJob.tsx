import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/hooks/useCart";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { jobPostingSchema, validateWithSchema } from "@/lib/validations";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  X,
  Plus,
  Send,
} from "lucide-react";

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addToCart } = useCart();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    contractType: "",
    salaryMin: "",
    salaryMax: "",
    experienceRequired: "",
    skillsRequired: [] as string[],
    newSkill: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear validation errors when user starts typing
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
  };

  const addSkill = () => {
    const trimmedSkill = formData.newSkill.trim();
    if (trimmedSkill && trimmedSkill.length <= 50 && !formData.skillsRequired.includes(trimmedSkill)) {
      if (formData.skillsRequired.length >= 20) {
        toast({
          title: "Limite atteinte",
          description: "Vous ne pouvez pas ajouter plus de 20 compétences",
          variant: "destructive",
        });
        return;
      }
      setFormData((prev) => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, trimmedSkill],
        newSkill: "",
      }));
    }
  };

  const removeSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors([]);
    
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour publier une annonce",
        variant: "destructive",
      });
      navigate("/auth?mode=login");
      return;
    }

    // Validate form data
    const validation = validateWithSchema(jobPostingSchema, {
      title: formData.title,
      description: formData.description,
      location: formData.location,
      contractType: formData.contractType,
      salaryMin: formData.salaryMin,
      salaryMax: formData.salaryMax,
      experienceRequired: formData.experienceRequired,
      skillsRequired: formData.skillsRequired,
    });

    if (!validation.success) {
      setValidationErrors(validation.errors);
      toast({
        title: "Erreur de validation",
        description: validation.errors[0],
        variant: "destructive",
      });
      return;
    }

    const validatedData = validation.data;

    setIsSubmitting(true);

    try {
      // Get recruiter's company
      const { data: recruiterData } = await supabase
        .from("company_recruiters")
        .select("company_id")
        .eq("user_id", user.id)
        .maybeSingle();

      let companyId = recruiterData?.company_id;

      // If no company exists, create one
      if (!companyId) {
        const { data: newCompany, error: companyError } = await supabase
          .from("companies")
          .insert({ name: "Ma Société" })
          .select("id")
          .single();

        if (companyError) throw companyError;
        companyId = newCompany.id;

        // Link recruiter to company
        await supabase.from("company_recruiters").insert({
          company_id: companyId,
          user_id: user.id,
        });
      }

      // Create job posting
      const { error } = await supabase.from("job_postings").insert({
        company_id: companyId,
        created_by: user.id,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        contract_type: formData.contractType,
        salary_min: formData.salaryMin ? parseInt(formData.salaryMin) : null,
        salary_max: formData.salaryMax ? parseInt(formData.salaryMax) : null,
        experience_required: formData.experienceRequired,
        skills_required: formData.skillsRequired,
        status: "active",
      });

      if (error) throw error;

      toast({
        title: "Annonce publiée !",
        description: "Votre offre d'emploi est maintenant visible",
      });

      navigate("/recruiter/applications");
    } catch (error) {
      console.error("Error posting job:", error);
      toast({
        title: "Erreur",
        description: "Impossible de publier l'annonce",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddToCart = async () => {
    const added = await addToCart("job_posting", "Annonce d'emploi - " + formData.title, 50000);
    if (added) {
      navigate("/checkout");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold mb-2">Publier une annonce</h1>
            <p className="text-muted-foreground">
              Créez votre offre d'emploi et trouvez les meilleurs talents
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Informations du poste
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre du poste *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="Ex: Développeur Full Stack"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Décrivez le poste, les missions, les responsabilités..."
                    rows={6}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Localisation</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => handleInputChange("location", e.target.value)}
                        placeholder="Libreville, Gabon"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Type de contrat *</Label>
                    <Select
                      value={formData.contractType}
                      onValueChange={(value) => handleInputChange("contractType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CDI">CDI</SelectItem>
                        <SelectItem value="CDD">CDD</SelectItem>
                        <SelectItem value="Stage">Stage</SelectItem>
                        <SelectItem value="Alternance">Alternance</SelectItem>
                        <SelectItem value="Freelance">Freelance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="salaryMin">Salaire minimum (FCFA)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="salaryMin"
                        type="number"
                        value={formData.salaryMin}
                        onChange={(e) => handleInputChange("salaryMin", e.target.value)}
                        placeholder="150000"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salaryMax">Salaire maximum (FCFA)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="salaryMax"
                        type="number"
                        value={formData.salaryMax}
                        onChange={(e) => handleInputChange("salaryMax", e.target.value)}
                        placeholder="300000"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Expérience requise</Label>
                  <Select
                    value={formData.experienceRequired}
                    onValueChange={(value) => handleInputChange("experienceRequired", value)}
                  >
                    <SelectTrigger>
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Débutant">Débutant (0-1 an)</SelectItem>
                      <SelectItem value="Junior">Junior (1-3 ans)</SelectItem>
                      <SelectItem value="Intermédiaire">Intermédiaire (3-5 ans)</SelectItem>
                      <SelectItem value="Senior">Senior (5+ ans)</SelectItem>
                      <SelectItem value="Expert">Expert (10+ ans)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Compétences requises</CardTitle>
                <CardDescription>Ajoutez les compétences recherchées</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={formData.newSkill}
                    onChange={(e) => handleInputChange("newSkill", e.target.value)}
                    placeholder="Ex: React, Python, Marketing..."
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" onClick={addSkill}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {formData.skillsRequired.map((skill) => (
                    <Badge key={skill} variant="secondary" className="px-3 py-1">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-2 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button type="submit" className="flex-1 gap-2" disabled={isSubmitting}>
                <Send className="w-4 h-4" />
                {isSubmitting ? "Publication..." : "Publier l'annonce"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleAddToCart}
                disabled={!formData.title}
              >
                Ajouter au panier (50 000 FCFA)
              </Button>
            </div>
          </form>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default PostJob;
