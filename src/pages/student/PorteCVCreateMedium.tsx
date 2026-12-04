import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { persistMedia, MediaUploadError } from "@/lib/portecvContent";
import { db, isMissingSchema } from "@/lib/db";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Save, Send, AlertCircle, User, Video, Languages, Briefcase, FileText, Phone } from "lucide-react";
import { useConfetti } from "@/hooks/useConfetti";
import { useTx } from "@/contexts/LanguageContext";
import WizardSidebar from "@/components/portecv/wizard/WizardSidebar";
import WizardMobileProgress from "@/components/portecv/wizard/WizardMobileProgress";
import MediumLivePreview from "@/components/portecv/wizard/MediumLivePreview";
import Step1HeroIdentity from "@/components/portecv/wizard/steps/Step1HeroIdentity";
import Step2VideoLinguistics from "@/components/portecv/wizard/steps/Step2VideoLinguistics";
import Step3SkillsManagement from "@/components/portecv/wizard/steps/Step3SkillsManagement";
import Step4ExperiencesPro from "@/components/portecv/wizard/steps/Step4ExperiencesPro";
import Step5AcademicVault from "@/components/portecv/wizard/steps/Step5AcademicVault";
import Step6ContactFooter from "@/components/portecv/wizard/steps/Step6ContactFooter";

const steps = [
  { id: 1, title: "Identité & Photo", icon: "user", description: "Profil & présentation" },
  { id: 2, title: "Vidéo & Langues", icon: "video", description: "Présentation & CECRL" },
  { id: 3, title: "Compétences", icon: "sparkles", description: "Domaines pro" },
  { id: 4, title: "Expériences", icon: "briefcase", description: "Stages & Projets" },
  { id: 5, title: "Documents", icon: "file", description: "CV & Diplômes" },
  { id: 6, title: "Contact & RDV", icon: "phone", description: "Infos & Calendly" },
];

interface ProfessionalDomain {
  id: string;
  name: string;
  icon?: unknown;
  skills: Array<{ name: string; description: string; percentage: number; evidence: string[]; certification?: boolean }>;
  testimonies: Array<{ author: string; role: string; company: string; text: string }>;
}

/** Retire les icônes React (non sérialisables) avant l'enregistrement. */
const serializableDomains = (domains?: ProfessionalDomain[]) =>
  (domains || []).map(({ icon: _icon, ...rest }) => rest);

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

const PorteCVCreateMedium = () => {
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
    // Domaines professionnels (Commerce & Vente, Logistique…) affichés dans « Mes Domaines de Compétences »
    professionalDomains: undefined as ProfessionalDomain[] | undefined,
    experiences: [] as Array<{ company: string; position: string; period: string; imageUrl: string; skills: Array<{ name: string; percentage: number }>; result: string; description: string }>,
    documents: [] as AcademicDocument[],
    appointment: { title: "Prêt à Me Rencontrer ?", subtitle: "", notificationEmail: "", calendlyUrl: "", showNotifications: true },
    footer: { description: "", email: "", phone: "", location: "", linkedinUrl: "", whatsappUrl: "", developerCredit: "" },
  });

  useEffect(() => { if (!isLoading && !user) navigate("/auth"); }, [user, isLoading, navigate]);

  // Médias déjà téléversés pendant cette session (évite de les renvoyer à chaque enregistrement)
  const mediaCache = useRef(new Map<unknown, string>());

  // Reprise : recharge le contenu enregistré en base, pour continuer à modifier depuis n'importe quel appareil
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user.id).maybeSingle();
      if (!student) return;
      const { data, error } = await db.from("portecv").select("content").eq("student_id", student.id).maybeSingle();
      const content = !error && data?.content;
      if (content?.portecvType === "medium") {
        const { portecvType: _t, ...saved } = content;
        setFormData((prev) => ({ ...prev, ...saved }));
      }
    })();
  }, [user]);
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
        if (
          formData.digitalSkills.officeSuite.length === 0 &&
          formData.digitalSkills.managementTools.length === 0 &&
          !(formData.professionalDomains || []).some((d) => d.skills.length > 0)
        )
          missing.push("Au moins une compétence");
        break;
      case 4:
        if (formData.experiences.length === 0) missing.push("Au moins une expérience");
        break;
      case 5:
        if (formData.documents.length === 0) missing.push("Au moins un document");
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
    return missing.length === 0 ? "" : `Veuillez remplir : ${missing.join(", ")}.`;
  };

  const handleNext = () => {
    if (currentStep < 6) {
      if (!isStepComplete(currentStep)) {
        toast({ title: "Étape incomplète", description: getStepErrorMessage(currentStep), variant: "destructive" });
        return;
      }
      setCompletedSteps(prev => prev.includes(currentStep) ? prev : [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  };
  const handleBack = () => currentStep > 1 && setCurrentStep(prev => prev - 1);

  const saveToDatabase = async (isPublished: boolean) => {
    setIsSaving(true);
    try {
      const { data: student } = await supabase.from("students").select("id").eq("user_id", user!.id).maybeSingle();
      if (!student) throw new Error("Profil étudiant introuvable");

      let portecvId: string;
      const { data: existing } = await supabase.from("portecv").select("id").eq("student_id", student.id).maybeSingle();

      const portecvPayload = {
        title: formData.hero.title || "Mon PorteCV Medium",
        summary: formData.hero.tagline,
        is_public: isPublished,
        status: isPublished ? "published" : "draft",
        completion_percentage: isPublished ? 100 : Math.round((completedSteps.length / 6) * 100),
        updated_at: new Date().toISOString(),
      };

      if (existing) {
        await supabase.from("portecv").update(portecvPayload).eq("id", existing.id);
        portecvId = existing.id;
      } else {
        const { data: newP, error } = await supabase.from("portecv").insert({ ...portecvPayload, student_id: student.id }).select().single();
        if (error) throw error;
        portecvId = newP.id;
      }

      // Save languages
      await supabase.from("portecv_languages").delete().eq("portecv_id", portecvId);
      const langs = formData.languages.filter(l => l.name && l.level).map(l => ({ portecv_id: portecvId, name: l.name, level: l.level }));
      if (langs.length) await supabase.from("portecv_languages").insert(langs);

      // Save experiences
      await supabase.from("portecv_experience").delete().eq("portecv_id", portecvId);
      const exps = formData.experiences.filter(e => e.company && e.position).map(e => ({ portecv_id: portecvId, company: e.company, position: e.position, description: e.description || e.result, current: false }));
      if (exps.length) await supabase.from("portecv_experience").insert(exps);

      // Save skills
      const allSkills = [
        ...formData.digitalSkills.officeSuite,
        ...formData.digitalSkills.managementTools,
        ...(formData.professionalDomains || []).flatMap((d) => d.skills),
      ];
      await supabase.from("portecv_skills").delete().eq("portecv_id", portecvId);
      const skills = allSkills.filter(s => s.name).map(s => ({ portecv_id: portecvId, name: s.name, level: `${s.percentage}%` }));
      if (skills.length) await supabase.from("portecv_skills").insert(skills);

      // Contenu complet (vidéo, langues, domaines, preuves, documents…) : médias téléversés puis JSON en base,
      // pour que le PorteCV publié soit identique pour tous les visiteurs.
      const raw = { ...formData, professionalDomains: serializableDomains(formData.professionalDomains), portecvType: "medium" as const };
      let content: typeof raw | null = null;
      try {
        content = await persistMedia(raw, user!.id, mediaCache.current);
      } catch (e) {
        if (!(e instanceof MediaUploadError) || !/bucket not found/i.test(e.message)) throw e;
        toast({ title: "Médias non publiés", description: "Le stockage des fichiers n'est pas encore activé : seul vous verrez vos photos et documents.", variant: "destructive" });
      }
      if (content) {
        const { error: contentError } = await db.from("portecv").update({ content, type: "medium" }).eq("id", portecvId);
        if (contentError && !isMissingSchema(contentError)) throw contentError;
      }
      localStorage.setItem("portecv_form_data", JSON.stringify(content ?? raw));
      localStorage.setItem("portecv_documents", JSON.stringify((content ?? raw).documents));

      return portecvId;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => {
    try {
      await saveToDatabase(false);
      toast({ title: tx("Brouillon enregistré", "Draft saved"), description: tx("Votre PorteCV Medium a été sauvegardé", "Your Medium PorteCV has been saved") });
    } catch (error: any) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    }
  };

  const handlePublish = async () => {
    const allComplete = steps.every(s => isStepComplete(s.id));
    if (!allComplete) {
      toast({ title: "PorteCV incomplet", description: "Complétez toutes les étapes", variant: "destructive" });
      return;
    }
    try {
      const portecvId = await saveToDatabase(true);
      fireConfetti();
      setTimeout(() => fireSideConfetti(), 300);
      toast({ title: tx("PorteCV publié", "PorteCV published"), description: tx("Votre profil Medium est maintenant visible", "Your Medium profile is now visible") });
      navigate(`/student/portecv/success/${portecvId}`);
    } catch (error: any) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1: return <Step1HeroIdentity data={formData.hero} onChange={(field, value) => updateField("hero", { ...formData.hero, [field]: value })} />;
      case 2: return <Step2VideoLinguistics data={{ video: formData.video, languages: formData.languages }} onChange={updateField} />;
      case 3: return <Step3SkillsManagement data={{ digitalSkills: formData.digitalSkills, professionalDomains: formData.professionalDomains as any }} onChange={updateField} />;
      case 4: return <Step4ExperiencesPro data={{ experiences: formData.experiences }} onChange={updateField} />;
      case 5: return <Step5AcademicVault data={{ documents: formData.documents }} onChange={updateField} />;
      case 6: return <Step6ContactFooter data={{ appointment: formData.appointment, footer: formData.footer }} onChange={updateField} />;
      default: return null;
    }
  };

  const isNextDisabled = currentStep < 6 && !isStepComplete(currentStep);

  // Le composant de progression attend une chaîne : on affiche le numéro de l'étape
  const sidebarSteps = steps.map(s => ({ ...s, icon: String(s.id) }));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
            <div>
              <h1 className="font-sans text-xl font-semibold sm:text-2xl flex items-center gap-2">
                <span aria-hidden="true" className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">M</span>
                <span className="truncate">{tx("Créer mon PorteCV Medium", "Create my Medium PorteCV")}</span>
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm">{tx("6 étapes. Vous pouvez enregistrer à tout moment.", "6 steps. You can save at any time.")}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving} className="self-start sm:self-auto">
              <Save className="w-4 h-4 mr-2" /> {tx("Enregistrer", "Save")}
            </Button>
          </div>

          <WizardMobileProgress steps={sidebarSteps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
            <div className="hidden lg:block lg:col-span-3">
              <WizardSidebar steps={sidebarSteps} currentStep={currentStep} completedSteps={completedSteps} onStepClick={setCurrentStep} />
            </div>

            <div className="lg:col-span-5">
              <div className="bg-card rounded-lg border p-4 sm:p-6">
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

                <div className="flex justify-between gap-2 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t">
                  <Button variant="outline" size="sm" onClick={handleBack} disabled={currentStep === 1} aria-label={tx("Retour", "Back")} className="min-h-11 min-w-11 sm:min-h-0 sm:min-w-0">
                    <ChevronLeft className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">{tx("Retour", "Back")}</span>
                  </Button>
                  {currentStep < 6 ? (
                    <Button onClick={handleNext} disabled={isNextDisabled} size="sm" className="gap-1 min-h-11 sm:min-h-0">
                      {tx("Continuer", "Continue")} <ChevronRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button onClick={handlePublish} disabled={isSaving} size="sm" className="gap-2 min-h-11 sm:min-h-0">
                      <Send className="w-4 h-4" /> <span className="hidden sm:inline">{tx("Publier mon PorteCV", "Publish my PorteCV")}</span><span className="sm:hidden">{tx("Publier", "Publish")}</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 hidden lg:block">
              <MediumLivePreview data={formData} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PorteCVCreateMedium;
