import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Save, Rocket } from "lucide-react";
import { useConfetti } from "@/hooks/useConfetti";

import WizardSidebar from "@/components/portecv/wizard/WizardSidebar";
import WizardMobileProgress from "@/components/portecv/wizard/WizardMobileProgress";
import LivePreviewPanel from "@/components/portecv/wizard/LivePreviewPanel";
import Step1HeroIdentity from "@/components/portecv/wizard/steps/Step1HeroIdentity";
import Step2VideoLinguistics from "@/components/portecv/wizard/steps/Step2VideoLinguistics";
import Step3SkillsManagement from "@/components/portecv/wizard/steps/Step3SkillsManagement";
import Step4ExperiencesPro from "@/components/portecv/wizard/steps/Step4ExperiencesPro";
import Step5AcademicVault from "@/components/portecv/wizard/steps/Step5AcademicVault";
import Step6ContactFooter from "@/components/portecv/wizard/steps/Step6ContactFooter";

const steps = [
  { id: 1, title: "En-tête Premium", icon: "✨", description: "Identité & Photo" },
  { id: 2, title: "Présentation & Langues", icon: "🎬", description: "Vidéo & CECRL" },
  { id: 3, title: "Compétences", icon: "💪", description: "Skills & Outils" },
  { id: 4, title: "Expériences", icon: "🚀", description: "Stages & Projets" },
  { id: 5, title: "Documents", icon: "📄", description: "CV & Diplômes" },
  { id: 6, title: "Contact & RDV", icon: "📅", description: "Calendly & Infos" },
];

const PorteCVCreate = () => {
  const { user, profile, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireConfetti, fireSideConfetti } = useConfetti();

  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    hero: { name: "", title: "", tagline: "", isFreelance: false, roles: [] as string[], searchTypes: [] as string[], projectsCount: 0, skillsCount: 0, description: "", photoUrl: "" },
    video: { url: "", transcript: "", title: "Ma Présentation en Vidéo", subtitle: "Découvrez mon parcours" },
    languages: [{ code: "fr", name: "Français", flag: "🇫🇷", level: "Natif", audioUrl: "", audioTranscript: "", isNative: true }] as Array<{ code: string; name: string; flag: string; level: string; audioUrl: string; audioTranscript: string; isNative: boolean }>,
    digitalSkills: { officeSuite: [] as Array<{ name: string; description: string; percentage: number }>, managementTools: [] as Array<{ name: string; description: string; percentage: number }> },
    experiences: [] as Array<{ company: string; position: string; period: string; imageUrl: string; skills: Array<{ name: string; percentage: number }>; result: string; description: string }>,
    documents: [] as Array<{ title: string; type: string; description: string; size: string; badge: string; color: string; fileUrl: string }>,
    appointment: { title: "Prêt à Me Rencontrer ?", subtitle: "", notificationEmail: "", calendlyUrl: "", showNotifications: true },
    footer: { description: "", email: "", phone: "", location: "", linkedinUrl: "", whatsappUrl: "", developerCredit: "" },
  });

  useEffect(() => { if (!isLoading && !user) navigate("/auth"); }, [user, isLoading, navigate]);
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        hero: { ...prev.hero, name: `${profile.first_name || ""} ${profile.last_name || ""}`.trim().toUpperCase() },
        footer: { ...prev.footer, email: profile.email || "" },
      }));
    }
  }, [profile]);

  const updateField = (field: string, value: unknown) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (currentStep < 6) {
      setCompletedSteps(prev => prev.includes(currentStep) ? prev : [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => currentStep > 1 && setCurrentStep(prev => prev - 1);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Get student ID
      const { data: student } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      
      if (!student) throw new Error("Profil étudiant introuvable");

      // Upsert main portecv record (draft)
      const { data: portecv, error: portecvError } = await supabase
        .from("portecv")
        .upsert({
          student_id: student.id,
          title: formData.hero.title || "Mon PorteCV",
          summary: formData.hero.tagline,
          is_public: false,
          status: "draft",
          completion_percentage: Math.round((completedSteps.length / 6) * 100)
        }, { onConflict: "student_id" })
        .select()
        .single();

      if (portecvError) throw portecvError;
      if (!portecv) throw new Error("Erreur lors de la création du PorteCV");

      // Save languages
      if (formData.languages.length > 0) {
        const { error: langError } = await supabase
          .from("portecv_languages")
          .delete()
          .eq("portecv_id", portecv.id);

        const languagesToInsert = formData.languages
          .filter(lang => lang.name && lang.level)
          .map(lang => ({
            portecv_id: portecv.id,
            name: lang.name,
            level: lang.level
          }));

        if (languagesToInsert.length > 0) {
          await supabase.from("portecv_languages").insert(languagesToInsert);
        }
      }

      // Save experiences
      if (formData.experiences.length > 0) {
        await supabase
          .from("portecv_experience")
          .delete()
          .eq("portecv_id", portecv.id);

        const experiencesToInsert = formData.experiences
          .filter(exp => exp.company && exp.position)
          .map(exp => ({
            portecv_id: portecv.id,
            company: exp.company,
            position: exp.position,
            description: exp.description || exp.result,
            current: false
          }));

        if (experiencesToInsert.length > 0) {
          await supabase.from("portecv_experience").insert(experiencesToInsert);
        }
      }

      // Save digital skills
      const allSkills = [
        ...formData.digitalSkills.officeSuite,
        ...formData.digitalSkills.managementTools
      ];

      if (allSkills.length > 0) {
        await supabase
          .from("portecv_skills")
          .delete()
          .eq("portecv_id", portecv.id);

        const skillsToInsert = allSkills
          .filter(skill => skill.name)
          .map(skill => ({
            portecv_id: portecv.id,
            name: skill.name,
            level: `${skill.percentage}%`
          }));

        if (skillsToInsert.length > 0) {
          await supabase.from("portecv_skills").insert(skillsToInsert);
        }
      }

      toast({ 
        title: "💾 Brouillon enregistré", 
        description: "Votre PorteCV a été sauvegardé avec succès" 
      });
    } catch (error: any) {
      console.error("Save error:", error);
      toast({ 
        title: "Erreur de sauvegarde", 
        description: error.message || "Impossible de sauvegarder le PorteCV", 
        variant: "destructive" 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    // Validate required fields
    if (!formData.hero.name || !formData.hero.title) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir au moins votre nom et votre titre",
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);
    try {
      // Get student ID
      const { data: student } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      
      if (!student) throw new Error("Profil étudiant introuvable");

      // Upsert main portecv record (published)
      const { data: portecv, error: portecvError } = await supabase
        .from("portecv")
        .upsert({
          student_id: student.id,
          title: formData.hero.title,
          summary: formData.hero.tagline,
          is_public: true,
          status: "active",
          completion_percentage: 100
        }, { onConflict: "student_id" })
        .select()
        .single();

      if (portecvError) throw portecvError;
      if (!portecv) throw new Error("Erreur lors de la publication du PorteCV");

      // Save all data (same as handleSave)
      // Save languages
      if (formData.languages.length > 0) {
        await supabase
          .from("portecv_languages")
          .delete()
          .eq("portecv_id", portecv.id);

        const languagesToInsert = formData.languages
          .filter(lang => lang.name && lang.level)
          .map(lang => ({
            portecv_id: portecv.id,
            name: lang.name,
            level: lang.level
          }));

        if (languagesToInsert.length > 0) {
          await supabase.from("portecv_languages").insert(languagesToInsert);
        }
      }

      // Save experiences
      if (formData.experiences.length > 0) {
        await supabase
          .from("portecv_experience")
          .delete()
          .eq("portecv_id", portecv.id);

        const experiencesToInsert = formData.experiences
          .filter(exp => exp.company && exp.position)
          .map(exp => ({
            portecv_id: portecv.id,
            company: exp.company,
            position: exp.position,
            description: exp.description || exp.result,
            current: false
          }));

        if (experiencesToInsert.length > 0) {
          await supabase.from("portecv_experience").insert(experiencesToInsert);
        }
      }

      // Save digital skills
      const allSkills = [
        ...formData.digitalSkills.officeSuite,
        ...formData.digitalSkills.managementTools
      ];

      if (allSkills.length > 0) {
        await supabase
          .from("portecv_skills")
          .delete()
          .eq("portecv_id", portecv.id);

        const skillsToInsert = allSkills
          .filter(skill => skill.name)
          .map(skill => ({
            portecv_id: portecv.id,
            name: skill.name,
            level: `${skill.percentage}%`
          }));

        if (skillsToInsert.length > 0) {
          await supabase.from("portecv_skills").insert(skillsToInsert);
        }
      }

      // Fire celebration confetti!
      fireConfetti();
      setTimeout(() => fireSideConfetti(), 300);

      toast({ 
        title: "🎉 PorteCV publié !", 
        description: "Votre profil est maintenant visible par les recruteurs" 
      });

      // Redirect to success page with CTAs
      navigate(`/student/portecv/success/${portecv.id}`);
    } catch (error: any) {
      console.error("Publish error:", error);
      toast({ 
        title: "Erreur de publication", 
        description: error.message || "Impossible de publier le PorteCV", 
        variant: "destructive" 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1: return <Step1HeroIdentity data={formData.hero} onChange={(field, value) => updateField("hero", { ...formData.hero, [field]: value })} />;
      case 2: return <Step2VideoLinguistics data={{ video: formData.video, languages: formData.languages }} onChange={updateField} />;
      case 3: return <Step3SkillsManagement data={{ digitalSkills: formData.digitalSkills }} onChange={updateField} />;
      case 4: return <Step4ExperiencesPro data={{ experiences: formData.experiences }} onChange={updateField} />;
      case 5: return <Step5AcademicVault data={{ documents: formData.documents }} onChange={updateField} />;
      case 6: return <Step6ContactFooter data={{ appointment: formData.appointment, footer: formData.footer }} onChange={updateField} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Créer mon PorteCV Premium</h1>
              <p className="text-muted-foreground text-sm">Assistant 6 étapes vers le succès</p>
            </div>
            <Button variant="outline" onClick={handleSave} disabled={isSaving}><Save className="w-4 h-4 mr-2" /> Enregistrer</Button>
          </div>

          {/* Mobile progress */}
          <WizardMobileProgress steps={steps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />

          {/* Main layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-3">
              <WizardSidebar steps={steps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />
            </div>

            {/* Form */}
            <div className="lg:col-span-5">
              <div className="bg-card rounded-2xl shadow-lg border p-6">
                <AnimatePresence mode="wait">
                  <motion.div key={currentStep} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                    {renderStep()}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t">
                  <Button variant="outline" onClick={handleBack} disabled={currentStep === 1}><ChevronLeft className="w-4 h-4 mr-1" /> Retour</Button>
                  {currentStep < 6 ? (
                    <Button onClick={handleNext} className="gap-1">Continuer <ChevronRight className="w-4 h-4" /></Button>
                  ) : (
                    <Button onClick={handlePublish} disabled={isSaving} className="bg-gradient-to-r from-primary to-accent gap-2">
                      <Rocket className="w-4 h-4" /> Publier mon PorteCV
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="lg:col-span-4 hidden lg:block">
              <LivePreviewPanel data={formData} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PorteCVCreate;