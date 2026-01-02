import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Save, Rocket, Monitor, Smartphone } from "lucide-react";

import StepProgress from "@/components/portecv/StepProgress";
import PorteCVPreview from "@/components/portecv/PorteCVPreview";
import PersonalInfoStep from "@/components/portecv/steps/PersonalInfoStep";
import ProfessionalIdentityStep from "@/components/portecv/steps/ProfessionalIdentityStep";
import EducationStep from "@/components/portecv/steps/EducationStep";
import SkillsStep from "@/components/portecv/steps/SkillsStep";
import ExperienceStep from "@/components/portecv/steps/ExperienceStep";
import DocumentsStep from "@/components/portecv/steps/DocumentsStep";
import FinalizationStep from "@/components/portecv/steps/FinalizationStep";

const steps = [
  { id: 1, title: "Identité", icon: "👤" },
  { id: 2, title: "Profil Pro", icon: "🎯" },
  { id: 3, title: "Formation", icon: "🎓" },
  { id: 4, title: "Compétences", icon: "💪" },
  { id: 5, title: "Expériences", icon: "🚀" },
  { id: 6, title: "Documents", icon: "📄" },
  { id: 7, title: "Finalisation", icon: "🎨" },
];

const PorteCVCreate = () => {
  const { user, profile, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState<"mobile" | "desktop">("desktop");

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "", location: "", photoUrl: "",
    professionalTitle: "", tagline: "", availability: "", availabilityDate: "",
    school: "", educationLevel: "", diploma: "", specialization: "",
    educationStartDate: "", educationEndDate: "", currentlyStudying: true,
    skills: [] as Array<{ name: string; level: number }>,
    languages: [{ name: "Français", level: "Natif" }] as Array<{ name: string; level: string }>,
    softSkills: [] as string[],
    experiences: [] as Array<{ type: string; title: string; company: string; location: string; startDate: string; endDate: string; current: boolean; description: string; skills: string[] }>,
    projects: [] as Array<{ name: string; description: string; technologies: string[]; url: string }>,
    cvDocument: null as string | null, coverLetter: null as string | null,
    certifications: [] as Array<{ name: string; issuer: string; dateIssued: string; expirationDate: string; file: string | null }>,
    theme: "classic", visibility: "public", contactPreference: "contact_form",
    enableVideo: false, videoUrl: "",
  });

  useEffect(() => {
    if (!isLoading && !user) navigate("/auth");
  }, [user, isLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        firstName: profile.first_name || "",
        lastName: profile.last_name || "",
        email: profile.email || "",
      }));
    }
  }, [profile]);

  const updateField = (field: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 7) {
      setCompletedSteps(prev => prev.includes(currentStep) ? prev : [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => currentStep > 1 && setCurrentStep(prev => prev - 1);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user!.id).maybeSingle();
      if (!student) throw new Error("Student not found");

      await supabase.from("portecv").upsert({
        student_id: student.id,
        title: formData.professionalTitle,
        summary: formData.tagline,
        is_public: formData.visibility === "public",
        status: "draft",
        completion_percentage: Math.round((completedSteps.length / 7) * 100),
      }, { onConflict: "student_id" });

      toast({ title: "Brouillon enregistré", description: "Votre PorteCV a été sauvegardé" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de sauvegarder", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user!.id).maybeSingle();
      if (!student) throw new Error("Student not found");

      await supabase.from("portecv").upsert({
        student_id: student.id,
        title: formData.professionalTitle,
        summary: formData.tagline,
        is_public: formData.visibility === "public",
        status: "active",
        completion_percentage: 100,
      }, { onConflict: "student_id" });

      toast({ title: "🎉 PorteCV publié !", description: "Votre profil est maintenant visible" });
      navigate("/dashboard");
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de publier", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1: return <PersonalInfoStep data={formData} onChange={updateField} profile={profile} />;
      case 2: return <ProfessionalIdentityStep data={formData} onChange={updateField} />;
      case 3: return <EducationStep data={formData} onChange={updateField} />;
      case 4: return <SkillsStep data={formData} onChange={updateField} />;
      case 5: return <ExperienceStep data={formData} onChange={updateField} />;
      case 6: return <DocumentsStep data={formData} onChange={updateField} />;
      case 7: return <FinalizationStep data={formData} onChange={updateField} />;
      default: return null;
    }
  };

  const previewData = {
    ...formData,
    skills: formData.skills,
    languages: formData.languages,
    experiences: formData.experiences.map(e => ({ title: e.title, company: e.company, period: `${e.startDate} - ${e.endDate}`, description: e.description })),
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Créer mon PorteCV Premium</h1>
              <p className="text-muted-foreground text-sm">Assistant 7 étapes pour un profil certifiable</p>
            </div>
            <Button variant="outline" onClick={handleSave} disabled={isSaving}>
              <Save className="w-4 h-4 mr-2" /> Enregistrer
            </Button>
          </div>

          {/* Progress */}
          <div className="mb-8">
            <StepProgress steps={steps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />
          </div>

          {/* Main content */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Form */}
            <div className="lg:col-span-3">
              <div className="bg-card rounded-xl shadow-lg border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl">{steps[currentStep - 1].icon}</span>
                  <div>
                    <h2 className="text-xl font-semibold">{steps[currentStep - 1].title}</h2>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                    {renderStep()}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t">
                  <Button variant="outline" onClick={handleBack} disabled={currentStep === 1}>
                    <ChevronLeft className="w-4 h-4 mr-1" /> Retour
                  </Button>
                  {currentStep < 7 ? (
                    <Button onClick={handleNext}>Continuer <ChevronRight className="w-4 h-4 ml-1" /></Button>
                  ) : (
                    <Button onClick={handlePublish} disabled={isSaving} className="bg-gradient-to-r from-primary to-accent">
                      <Rocket className="w-4 h-4 mr-2" /> Publier mon PorteCV
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="lg:col-span-2 hidden lg:block">
              <div className="sticky top-24">
                <div className="flex justify-end gap-2 mb-3">
                  <Button variant={viewMode === "desktop" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("desktop")}><Monitor className="w-4 h-4" /></Button>
                  <Button variant={viewMode === "mobile" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("mobile")}><Smartphone className="w-4 h-4" /></Button>
                </div>
                <div className={viewMode === "mobile" ? "flex justify-center" : ""}>
                  <PorteCVPreview data={previewData} viewMode={viewMode} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PorteCVCreate;
