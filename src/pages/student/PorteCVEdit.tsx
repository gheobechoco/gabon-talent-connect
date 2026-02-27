import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  porteCVSchema,
  educationItemSchema,
  experienceItemSchema,
  skillItemSchema,
  projectItemSchema,
  validateWithSchema,
} from "@/lib/validations";
import {
  User,
  GraduationCap,
  Briefcase,
  Code,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  Save,
  Eye,
  Check,
} from "lucide-react";

const steps = [
  { id: 1, title: "Informations", icon: User },
  { id: 2, title: "Formation", icon: GraduationCap },
  { id: 3, title: "Expérience", icon: Briefcase },
  { id: 4, title: "Compétences", icon: Code },
  { id: 5, title: "Projets", icon: FolderOpen },
];

interface PorteCVData {
  title: string;
  summary: string;
  phone: string;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    current: boolean;
  }>;
  experience: Array<{
    company: string;
    position: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  }>;
  skills: Array<{ name: string; level: string }>;
  projects: Array<{
    title: string;
    description: string;
    technologies: string[];
    url: string;
  }>;
}

const PorteCVEdit = () => {
  const { user, profile, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [portecvId, setPortecvId] = useState<string | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<PorteCVData>({
    title: "",
    summary: "",
    phone: "",
    education: [{ institution: "", degree: "", field: "", startDate: "", endDate: "", current: false }],
    experience: [],
    skills: [{ name: "", level: "Intermédiaire" }],
    projects: [],
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchPorteCV();
    }
  }, [user]);

  const fetchPorteCV = async () => {
    try {
      // Get student record
      const { data: studentData } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (studentData) {
        setStudentId(studentData.id);

        // Get or create PorteCV
        const { data: portecv } = await supabase
          .from("portecv")
          .select("*")
          .eq("student_id", studentData.id)
          .maybeSingle();

        if (portecv) {
          setPortecvId(portecv.id);
          setFormData(prev => ({
            ...prev,
            title: portecv.title || "",
            summary: portecv.summary || "",
          }));

          // Fetch related data
          const [eduRes, expRes, skillsRes, projectsRes] = await Promise.all([
            supabase.from("portecv_education").select("*").eq("portecv_id", portecv.id),
            supabase.from("portecv_experience").select("*").eq("portecv_id", portecv.id),
            supabase.from("portecv_skills").select("*").eq("portecv_id", portecv.id),
            supabase.from("portecv_projects").select("*").eq("portecv_id", portecv.id),
          ]);

          setFormData(prev => ({
            ...prev,
            education: eduRes.data?.length ? eduRes.data.map(e => ({
              institution: e.institution,
              degree: e.degree,
              field: e.field || "",
              startDate: e.start_date || "",
              endDate: e.end_date || "",
              current: e.current || false,
            })) : prev.education,
            experience: expRes.data?.map(e => ({
              company: e.company,
              position: e.position,
              location: e.location || "",
              startDate: e.start_date || "",
              endDate: e.end_date || "",
              current: e.current || false,
              description: e.description || "",
            })) || [],
            skills: skillsRes.data?.length ? skillsRes.data.map(s => ({
              name: s.name,
              level: s.level || "Intermédiaire",
            })) : prev.skills,
            projects: projectsRes.data?.map(p => ({
              title: p.title,
              description: p.description || "",
              technologies: p.technologies || [],
              url: p.url || "",
            })) || [],
          }));
        }
      }
    } catch (error) {
      console.error("Error fetching PorteCV:", error);
    }
  };

  const calculateCompletion = () => {
    let score = 0;
    if (formData.title) score += 10;
    if (formData.summary) score += 15;
    if (formData.education.some(e => e.institution && e.degree)) score += 25;
    if (formData.experience.length > 0) score += 20;
    if (formData.skills.some(s => s.name)) score += 15;
    if (formData.projects.length > 0) score += 15;
    return score;
  };

  const handleSave = async () => {
    if (!studentId) {
      toast({ title: "Erreur", description: "Profil étudiant non trouvé", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      // Validate main PorteCV data
      const portecvValidation = validateWithSchema(porteCVSchema, {
        title: formData.title,
        summary: formData.summary,
        phone: formData.phone,
      });

      if (!portecvValidation.success) {
        toast({ title: "Erreur de validation", description: portecvValidation.errors[0], variant: "destructive" });
        setIsSaving(false);
        return;
      }

      let cvId = portecvId;

      // Create or update PorteCV
      if (!cvId) {
        const { data: newPortecv, error } = await supabase
          .from("portecv")
          .insert({
            student_id: studentId,
            title: portecvValidation.data.title || null,
            summary: portecvValidation.data.summary || null,
            completion_percentage: calculateCompletion(),
          })
          .select()
          .single();

        if (error) throw error;
        cvId = newPortecv.id;
        setPortecvId(cvId);
      } else {
        await supabase
          .from("portecv")
          .update({
            title: portecvValidation.data.title || null,
            summary: portecvValidation.data.summary || null,
            completion_percentage: calculateCompletion(),
          })
          .eq("id", cvId);
      }

      // Validate and save education
      await supabase.from("portecv_education").delete().eq("portecv_id", cvId);
      const validEducation = formData.education.filter(e => e.institution && e.degree);
      const validatedEducation = validEducation.filter(e => {
        const result = validateWithSchema(educationItemSchema, e);
        return result.success;
      });
      
      if (validatedEducation.length > 0) {
        await supabase.from("portecv_education").insert(
          validatedEducation.map(e => ({
            portecv_id: cvId,
            institution: e.institution.trim().slice(0, 200),
            degree: e.degree.trim().slice(0, 100),
            field: e.field?.trim().slice(0, 100) || null,
            start_date: e.startDate || null,
            end_date: e.endDate || null,
            current: e.current,
          }))
        );
      }

      // Validate and save experience
      await supabase.from("portecv_experience").delete().eq("portecv_id", cvId);
      const validExperience = formData.experience.filter(e => e.company && e.position);
      const validatedExperience = validExperience.filter(e => {
        const result = validateWithSchema(experienceItemSchema, e);
        return result.success;
      });
      
      if (validatedExperience.length > 0) {
        await supabase.from("portecv_experience").insert(
          validatedExperience.map(e => ({
            portecv_id: cvId,
            company: e.company.trim().slice(0, 200),
            position: e.position.trim().slice(0, 100),
            location: e.location?.trim().slice(0, 100) || null,
            start_date: e.startDate || null,
            end_date: e.endDate || null,
            current: e.current,
            description: e.description?.trim().slice(0, 2000) || null,
          }))
        );
      }

      // Validate and save skills
      await supabase.from("portecv_skills").delete().eq("portecv_id", cvId);
      const validSkills = formData.skills.filter(s => s.name);
      const validatedSkills = validSkills.filter(s => {
        const result = validateWithSchema(skillItemSchema, s);
        return result.success;
      });
      
      if (validatedSkills.length > 0) {
        await supabase.from("portecv_skills").insert(
          validatedSkills.map(s => ({
            portecv_id: cvId,
            name: s.name.trim().slice(0, 50),
            level: s.level?.slice(0, 30) || null,
          }))
        );
      }

      // Validate and save projects
      await supabase.from("portecv_projects").delete().eq("portecv_id", cvId);
      const validProjects = formData.projects.filter(p => p.title);
      const validatedProjects = validProjects.filter(p => {
        const result = validateWithSchema(projectItemSchema, p);
        return result.success;
      });
      
      if (validatedProjects.length > 0) {
        await supabase.from("portecv_projects").insert(
          validatedProjects.map(p => ({
            portecv_id: cvId,
            title: p.title.trim().slice(0, 100),
            description: p.description?.trim().slice(0, 2000) || null,
            technologies: p.technologies.slice(0, 15).map(t => t.trim().slice(0, 50)),
            url: p.url?.trim().slice(0, 500) || null,
          }))
        );
      }

      toast({ title: "Sauvegardé", description: "Votre PorteCV a été enregistré" });
    } catch (error) {
      console.error("Error saving:", error);
      toast({ title: "Erreur", description: "Impossible de sauvegarder", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, { institution: "", degree: "", field: "", startDate: "", endDate: "", current: false }],
    }));
  };

  const addExperience = () => {
    setFormData(prev => ({
      ...prev,
      experience: [...prev.experience, { company: "", position: "", location: "", startDate: "", endDate: "", current: false, description: "" }],
    }));
  };

  const addSkill = () => {
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, { name: "", level: "Intermédiaire" }],
    }));
  };

  const addProject = () => {
    setFormData(prev => ({
      ...prev,
      projects: [...prev.projects, { title: "", description: "", technologies: [], url: "" }],
    }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titre professionnel</Label>
              <Input
                id="title"
                placeholder="Ex: Développeur Full Stack Junior"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary">Résumé / À propos de moi</Label>
              <Textarea
                id="summary"
                placeholder="Décrivez-vous en quelques lignes..."
                value={formData.summary}
                onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                rows={5}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prénom</Label>
                <Input value={profile?.first_name || ""} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input value={profile?.last_name || ""} disabled className="bg-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={profile?.email || ""} disabled className="bg-muted" />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            {formData.education.map((edu, index) => (
              <Card key={index}>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Établissement</Label>
                      <Input
                        placeholder="Nom de l'école ou université"
                        value={edu.institution}
                        onChange={(e) => {
                          const newEdu = [...formData.education];
                          newEdu[index].institution = e.target.value;
                          setFormData(prev => ({ ...prev, education: newEdu }));
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Diplôme</Label>
                      <Input
                        placeholder="Ex: Licence, Master, BTS..."
                        value={edu.degree}
                        onChange={(e) => {
                          const newEdu = [...formData.education];
                          newEdu[index].degree = e.target.value;
                          setFormData(prev => ({ ...prev, education: newEdu }));
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Domaine d'études</Label>
                    <Input
                      placeholder="Ex: Informatique, Commerce..."
                      value={edu.field}
                      onChange={(e) => {
                        const newEdu = [...formData.education];
                        newEdu[index].field = e.target.value;
                        setFormData(prev => ({ ...prev, education: newEdu }));
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date de début</Label>
                      <Input
                        type="date"
                        value={edu.startDate}
                        onChange={(e) => {
                          const newEdu = [...formData.education];
                          newEdu[index].startDate = e.target.value;
                          setFormData(prev => ({ ...prev, education: newEdu }));
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date de fin</Label>
                      <Input
                        type="date"
                        value={edu.endDate}
                        disabled={edu.current}
                        onChange={(e) => {
                          const newEdu = [...formData.education];
                          newEdu[index].endDate = e.target.value;
                          setFormData(prev => ({ ...prev, education: newEdu }));
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={addEducation} className="w-full">
              + Ajouter une formation
            </Button>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {formData.experience.length === 0 && (
              <p className="text-muted-foreground text-center py-8">
                Aucune expérience ajoutée. Ajoutez vos stages, emplois ou projets professionnels.
              </p>
            )}
            {formData.experience.map((exp, index) => (
              <Card key={index}>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Entreprise</Label>
                      <Input
                        placeholder="Nom de l'entreprise"
                        value={exp.company}
                        onChange={(e) => {
                          const newExp = [...formData.experience];
                          newExp[index].company = e.target.value;
                          setFormData(prev => ({ ...prev, experience: newExp }));
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Poste</Label>
                      <Input
                        placeholder="Titre du poste"
                        value={exp.position}
                        onChange={(e) => {
                          const newExp = [...formData.experience];
                          newExp[index].position = e.target.value;
                          setFormData(prev => ({ ...prev, experience: newExp }));
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Décrivez vos missions et réalisations..."
                      value={exp.description}
                      onChange={(e) => {
                        const newExp = [...formData.experience];
                        newExp[index].description = e.target.value;
                        setFormData(prev => ({ ...prev, experience: newExp }));
                      }}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={addExperience} className="w-full">
              + Ajouter une expérience
            </Button>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formData.skills.map((skill, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Compétence"
                    value={skill.name}
                    onChange={(e) => {
                      const newSkills = [...formData.skills];
                      newSkills[index].name = e.target.value;
                      setFormData(prev => ({ ...prev, skills: newSkills }));
                    }}
                    className="flex-1"
                  />
                  <select
                    value={skill.level}
                    onChange={(e) => {
                      const newSkills = [...formData.skills];
                      newSkills[index].level = e.target.value;
                      setFormData(prev => ({ ...prev, skills: newSkills }));
                    }}
                    className="px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="Débutant">Débutant</option>
                    <option value="Intermédiaire">Intermédiaire</option>
                    <option value="Avancé">Avancé</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>
              ))}
            </div>
            <Button variant="outline" onClick={addSkill} className="w-full">
              + Ajouter une compétence
            </Button>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            {formData.projects.length === 0 && (
              <p className="text-muted-foreground text-center py-8">
                Aucun projet ajouté. Mettez en avant vos réalisations personnelles ou académiques.
              </p>
            )}
            {formData.projects.map((project, index) => (
              <Card key={index}>
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                    <Label>Titre du projet</Label>
                    <Input
                      placeholder="Nom du projet"
                      value={project.title}
                      onChange={(e) => {
                        const newProjects = [...formData.projects];
                        newProjects[index].title = e.target.value;
                        setFormData(prev => ({ ...prev, projects: newProjects }));
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Décrivez le projet..."
                      value={project.description}
                      onChange={(e) => {
                        const newProjects = [...formData.projects];
                        newProjects[index].description = e.target.value;
                        setFormData(prev => ({ ...prev, projects: newProjects }));
                      }}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Lien (optionnel)</Label>
                    <Input
                      placeholder="https://..."
                      value={project.url}
                      onChange={(e) => {
                        const newProjects = [...formData.projects];
                        newProjects[index].url = e.target.value;
                        setFormData(prev => ({ ...prev, projects: newProjects }));
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={addProject} className="w-full">
              + Ajouter un projet
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  if (authLoading) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold">Créer mon PorteCV</h1>
              <p className="text-muted-foreground">Complétez votre profil pour augmenter votre visibilité</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {calculateCompletion()}% complété
              </Badge>
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="w-4 h-4" />
                {isSaving ? "Sauvegarde..." : "Sauvegarder"}
              </Button>
            </div>
          </div>

          {/* Progress */}
          <div className="mb-8">
            <Progress value={calculateCompletion()} className="h-2 mb-4" />
            <div className="flex justify-between">
              {steps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex flex-col items-center gap-2 transition-colors ${
                    currentStep === step.id
                      ? "text-primary"
                      : currentStep > step.id
                      ? "text-muted-foreground"
                      : "text-muted-foreground/50"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentStep === step.id
                        ? "bg-primary text-primary-foreground"
                        : currentStep > step.id
                        ? "bg-primary/20 text-primary"
                        : "bg-muted"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs hidden md:block">{step.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {(() => {
                  const StepIcon = steps[currentStep - 1].icon;
                  return <StepIcon className="w-5 h-5" />;
                })()}
                {steps[currentStep - 1].title}
              </CardTitle>
              <CardDescription>
                Étape {currentStep} sur {steps.length}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderStep()}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Précédent
            </Button>
            {currentStep === steps.length ? (
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="w-4 h-4" />
                Terminer et sauvegarder
              </Button>
            ) : (
              <Button onClick={() => setCurrentStep(prev => Math.min(steps.length, prev + 1))} className="gap-2">
                Suivant
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default PorteCVEdit;
