import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { persistMedia } from "@/lib/portecvContent";
import { db } from "@/lib/db";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Save, Send, AlertCircle, LogOut } from "lucide-react";
import { useConfetti } from "@/hooks/useConfetti";
import { useTx } from "@/contexts/LanguageContext";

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
  { id: 1, title: "En-tête Premium", icon: "1", description: "Identité & Photo" },
  { id: 2, title: "Présentation & Langues", icon: "2", description: "Vidéo & CECRL" },
  { id: 3, title: "Compétences", icon: "3", description: "Skills & Outils" },
  { id: 4, title: "Expériences", icon: "4", description: "Stages & Projets" },
  { id: 5, title: "Documents", icon: "5", description: "CV & Diplômes" },
  { id: 6, title: "Contact & RDV", icon: "6", description: "Calendly & Infos" },
];

interface AcademicDocument {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  file?: File;
  fileUrl?: string;
  fileType?: string;
}

const PorteCVCreate = () => {
  const { user, profile, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireConfetti, fireSideConfetti } = useConfetti();
  const tx = useTx();
  const reduceMotion = useReducedMotion();

  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    hero: { name: "", title: "", tagline: "", isFreelance: false, roles: [] as string[], searchTypes: [] as string[], projectsCount: 0, skillsCount: 0, description: "", photoUrl: "" },
    video: { url: "", transcript: "", title: "Ma Présentation en Vidéo", subtitle: "Découvrez mon parcours" },
    languages: [{ code: "fr", name: "Français", flag: "🇫🇷", level: "Natif", audioUrl: "", audioTranscript: "", isNative: true }] as Array<{ code: string; name: string; flag: string; level: string; audioUrl: string; audioTranscript: string; isNative: boolean }>,
    digitalSkills: { officeSuite: [] as Array<{ name: string; description: string; percentage: number }>, managementTools: [] as Array<{ name: string; description: string; percentage: number }> },
    experiences: [] as Array<{ company: string; position: string; period: string; imageUrl: string; skills: Array<{ name: string; percentage: number }>; result: string; description: string }>,
    documents: [] as AcademicDocument[],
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

  const mediaCache = useRef(new Map<unknown, string>());

  // Reprendre le brouillon Premium enregistré en base, y compris depuis un autre appareil.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user.id).maybeSingle();
      if (!student) return;
      const { data, error } = await db.from("portecv").select("content").eq("student_id", student.id).maybeSingle();
      if (error || data?.content?.portecvType !== "premium" || cancelled) return;
      const { portecvType: _type, ...saved } = data.content;
      setFormData((prev) => ({ ...prev, ...saved }));
    })();
    return () => { cancelled = true; };
  }, [user]);

  const updateField = (field: string, value: unknown) => setFormData(prev => ({ ...prev, [field]: value }));

  // ----- Validation détaillée -----
  const getMissingFields = (step: number): string[] => {
    const missing: string[] = [];
    switch (step) {
      case 1:
        if (!formData.hero.name?.trim()) missing.push("Nom complet");
        if (!formData.hero.title?.trim()) missing.push("Titre professionnel");
        if (!formData.hero.tagline?.trim()) missing.push("Accroche");
        if (!formData.hero.description?.trim()) missing.push("Description");
        break;
      case 2:
        if (formData.languages.length === 0) missing.push("Au moins une langue");
        break;
      case 3:
        if (formData.digitalSkills.officeSuite.length === 0 && formData.digitalSkills.managementTools.length === 0)
          missing.push("Au moins une compétence (Suite Office ou outil de gestion)");
        break;
      case 4:
        if (formData.experiences.length === 0) missing.push("Au moins une expérience professionnelle");
        break;
      case 5:
        if (formData.documents.length === 0) missing.push("Au moins un document (CV, diplôme, etc.)");
        else if (formData.documents.some(doc => !doc.file && !doc.fileUrl)) missing.push("Certains documents n'ont pas de fichier joint");
        break;
      case 6:
        if (!formData.footer.email?.trim()) missing.push("Email");
        if (!formData.footer.phone?.trim()) missing.push("Téléphone");
        break;
    }
    return missing;
  };

  const isStepComplete = (step: number): boolean => getMissingFields(step).length === 0;

  const getStepErrorMessage = (step: number): string => {
    const missing = getMissingFields(step);
    if (missing.length === 0) return "";
    return `Veuillez remplir : ${missing.join(", ")}.`;
  };

  const scrollToFirstMissingField = (step: number) => {
    const missing = getMissingFields(step);
    if (missing.length === 0) return;

    const fieldIdMap: Record<string, string> = {
      "Nom complet": "hero_name",
      "Titre professionnel": "hero_title",
      "Accroche": "hero_tagline",
      "Description": "hero_description",
      "Email": "footer_email",
      "Téléphone": "footer_phone",
    };
    const firstMissing = missing[0];
    const elementId = fieldIdMap[firstMissing];
    if (elementId) {
      const element = document.getElementById(elementId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
        element.classList.add("ring-2", "ring-destructive", "ring-offset-2");
        setTimeout(() => {
          element.classList.remove("ring-2", "ring-destructive", "ring-offset-2");
        }, 2000);
      }
    }
  };

  const handleNext = () => {
    if (currentStep < 6) {
      if (!isStepComplete(currentStep)) {
        toast({ title: "Étape incomplète", description: getStepErrorMessage(currentStep), variant: "destructive" });
        scrollToFirstMissingField(currentStep);
        return;
      }
      setCompletedSteps(prev => prev.includes(currentStep) ? prev : [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => currentStep > 1 && setCurrentStep(prev => prev - 1);

  // Quitter : enregistre puis retour au dashboard
  const handleExit = async () => {
    try { await handleSave(); } catch {}
    navigate("/student/dashboard");
  };

  // ----- Sauvegarde des métadonnées (langues, expériences, compétences) -----
  const saveMetadata = async (portecvId: string, isPublished: boolean) => {
    // Langues
    if (formData.languages.length > 0) {
      await supabase.from("portecv_languages").delete().eq("portecv_id", portecvId);
      const langs = formData.languages.filter(l => l.name && l.level).map(l => ({
        portecv_id: portecvId,
        name: l.name,
        level: l.level
      }));
      if (langs.length) await supabase.from("portecv_languages").insert(langs);
    }

    // Expériences
    if (formData.experiences.length > 0) {
      await supabase.from("portecv_experience").delete().eq("portecv_id", portecvId);
      const exps = formData.experiences.filter(e => e.company && e.position).map(e => ({
        portecv_id: portecvId,
        company: e.company,
        position: e.position,
        description: e.description || e.result,
        current: false
      }));
      if (exps.length) await supabase.from("portecv_experience").insert(exps);
    }

    // Compétences
    const allSkills = [...formData.digitalSkills.officeSuite, ...formData.digitalSkills.managementTools];
    if (allSkills.length > 0) {
      await supabase.from("portecv_skills").delete().eq("portecv_id", portecvId);
      const skills = allSkills.filter(s => s.name).map(s => ({
        portecv_id: portecvId,
        name: s.name,
        level: `${s.percentage}%`
      }));
      if (skills.length) await supabase.from("portecv_skills").insert(skills);
    }

    // Mise à jour de l'en-tête (titre, résumé, progression, statut)
    const completion = Math.round((completedSteps.length / 6) * 100);
    await supabase
      .from("portecv")
      .update({
        title: formData.hero.title || "Mon PorteCV",
        summary: formData.hero.tagline,
        completion_percentage: completion,
        status: isPublished ? "published" : "draft",
        is_public: isPublished,
        updated_at: new Date().toISOString(),
      })
      .eq("id", portecvId);
  };

  const savePremiumContent = async (portecvId: string) => {
    const raw = { ...formData, portecvType: "premium" as const };
    const content = await persistMedia(raw, user!.id, mediaCache.current);
    const { error } = await db.from("portecv").update({ content, type: "premium" }).eq("id", portecvId);
    if (error) throw error;
    localStorage.setItem("portecv_form_data", JSON.stringify(content));
    localStorage.setItem("portecv_documents", JSON.stringify(content.documents));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { data: student } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (!student) throw new Error("Profil étudiant introuvable");

      let portecvId: string;
      const { data: existing } = await supabase
        .from("portecv")
        .select("id")
        .eq("student_id", student.id)
        .maybeSingle();

      if (existing) {
        const { error: updateError } = await supabase
          .from("portecv")
          .update({
            title: formData.hero.title || "Mon PorteCV",
            summary: formData.hero.tagline,
            is_public: false,
            status: "draft",
            completion_percentage: Math.round((completedSteps.length / 6) * 100),
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);
        if (updateError) throw updateError;
        portecvId = existing.id;
      } else {
        const { data: newPortecv, error: insertError } = await supabase
          .from("portecv")
          .insert({
            student_id: student.id,
            title: formData.hero.title || "Mon PorteCV",
            summary: formData.hero.tagline,
            is_public: false,
            status: "draft",
            completion_percentage: Math.round((completedSteps.length / 6) * 100),
          })
          .select()
          .single();
        if (insertError) throw insertError;
        portecvId = newPortecv.id;
      }

      await saveMetadata(portecvId, false);
      await savePremiumContent(portecvId);
      toast({ title: tx("Brouillon enregistré", "Draft saved"), description: tx("Votre PorteCV a été sauvegardé", "Your PorteCV has been saved") });
    } catch (error: any) {
      console.error("Save error:", error);
      toast({ title: "Erreur de sauvegarde", description: error.message || "Impossible de sauvegarder", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    const allStepsComplete = steps.every(step => isStepComplete(step.id));
    if (!allStepsComplete) {
      toast({ title: "PorteCV incomplet", description: "Veuillez compléter toutes les étapes avant de publier", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      const { data: student } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (!student) throw new Error("Profil étudiant introuvable");

      let portecvId: string;
      const { data: existing } = await supabase
        .from("portecv")
        .select("id")
        .eq("student_id", student.id)
        .maybeSingle();

      if (existing) {
        const { error: updateError } = await supabase
          .from("portecv")
          .update({
            title: formData.hero.title,
            summary: formData.hero.tagline,
            is_public: true,
            status: "published",
            completion_percentage: 100,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);
        if (updateError) throw updateError;
        portecvId = existing.id;
      } else {
        const { data: newPortecv, error: insertError } = await supabase
          .from("portecv")
          .insert({
            student_id: student.id,
            title: formData.hero.title,
            summary: formData.hero.tagline,
            is_public: true,
            status: "published",
            completion_percentage: 100,
          })
          .select()
          .single();
        if (insertError) throw insertError;
        portecvId = newPortecv.id;
      }

      await saveMetadata(portecvId, true);
      await savePremiumContent(portecvId);

      fireConfetti();
      setTimeout(() => fireSideConfetti(), 300);

      toast({ title: tx("PorteCV publié", "PorteCV published"), description: tx("Votre profil est maintenant visible par les recruteurs", "Recruiters can now see your profile") });
      navigate(`/student/portecv/success/${portecvId}`);
    } catch (error: any) {
      console.error("Publish error:", error);
      toast({ title: "Erreur de publication", description: error.message || "Impossible de publier", variant: "destructive" });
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

  const isNextDisabled = currentStep < 6 && !isStepComplete(currentStep);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-2 md:px-4 py-4 md:py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 md:mb-6">
            <div>
              <h1 className="font-sans text-xl font-semibold sm:text-2xl">{tx("Créer mon PorteCV Premium", "Create my Premium PorteCV")}</h1>
              <p className="text-muted-foreground text-xs sm:text-sm">{tx("6 étapes. Vous pouvez enregistrer à tout moment.", "6 steps. You can save at any time.")}</p>
            </div>
            <div className="flex gap-2 self-start sm:self-auto">
              <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving}>
                <Save className="w-4 h-4 mr-2" /> {tx("Enregistrer", "Save")}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleExit}>
                <LogOut className="w-4 h-4 mr-2" /> {tx("Quitter", "Exit")}
              </Button>
            </div>
          </div>

          {/* Mobile progress */}
          <WizardMobileProgress steps={steps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />

          {/* Main layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
            <div className="hidden lg:block lg:col-span-3">
              <WizardSidebar steps={steps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />
            </div>

            <div className="lg:col-span-5">
              <div className="bg-card rounded-lg border p-4 md:p-6">
                <AnimatePresence mode="wait">
                  <motion.div key={currentStep} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                    {renderStep()}
                  </motion.div>
                </AnimatePresence>

                {currentStep < 6 && !isStepComplete(currentStep) && (
                  <div className="mt-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{getStepErrorMessage(currentStep)}</span>
                  </div>
                )}

                <div className="flex justify-between mt-8 pt-6 border-t">
                  <Button variant="outline" onClick={handleBack} disabled={currentStep === 1} className="min-h-11 sm:min-h-0">
                    <ChevronLeft className="w-4 h-4 mr-1" /> {tx("Retour", "Back")}
                  </Button>
                  {currentStep < 6 ? (
                    <Button onClick={handleNext} disabled={isNextDisabled} className="gap-1 min-h-11 sm:min-h-0">
                      {tx("Continuer", "Continue")} <ChevronRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button onClick={handlePublish} disabled={isSaving} className="gap-2 min-h-11 sm:min-h-0">
                      <Send className="w-4 h-4" /> {tx("Publier", "Publish")}
                    </Button>
                  )}
                </div>
              </div>
            </div>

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