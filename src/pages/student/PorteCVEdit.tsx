// src/pages/PorteCVEdit.tsx
import { useState, useEffect, useRef, type ComponentProps } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Save, Send, ChevronLeft, ChevronRight, ArrowLeft, AlertTriangle, Loader2 } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";

import { PortfolioData, PreviewData, DEFAULT_PORTFOLIO } from "@/types/portfolio";
import WizardSidebar from "@/components/portecv/wizard/WizardSidebar";
import WizardMobileProgress from "@/components/portecv/wizard/WizardMobileProgress";
import LivePreviewPanel from "@/components/portecv/wizard/LivePreviewPanel";
import MediumLivePreview from "@/components/portecv/wizard/MediumLivePreview";
import Step1HeroIdentity from "@/components/portecv/wizard/steps/Step1HeroIdentity";
import Step2VideoLinguistics from "@/components/portecv/wizard/steps/Step2VideoLinguistics";
import Step3SkillsManagement from "@/components/portecv/wizard/steps/Step3SkillsManagement";
import Step4ExperiencesPro from "@/components/portecv/wizard/steps/Step4ExperiencesPro";
import Step5AcademicVault from "@/components/portecv/wizard/steps/Step5AcademicVault";
import Step6ContactFooter from "@/components/portecv/wizard/steps/Step6ContactFooter";
import { db, isMissingSchema } from "@/lib/db";
import { persistMedia, MediaUploadError } from "@/lib/portecvContent";

type SkillDomainList = NonNullable<ComponentProps<typeof Step3SkillsManagement>["data"]["professionalDomains"]>;

const steps = [
  { id: 1, title: "En-tête Premium", icon: "1", description: "Identité & Photo" },
  { id: 2, title: "Présentation & Langues", icon: "2", description: "Vidéo & CECRL" },
  { id: 3, title: "Compétences", icon: "3", description: "Skills & Outils" },
  { id: 4, title: "Expériences", icon: "4", description: "Stages & Projets" },
  { id: 5, title: "Documents", icon: "5", description: "CV & Diplômes" },
  { id: 6, title: "Contact & RDV", icon: "6", description: "Calendly & Infos" },
];

const PorteCVEdit = () => {
  const { id } = useParams();
  const { user, profile, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const tx = useTx();
  const reduceMotion = useReducedMotion();

  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [portecvId, setPortecvId] = useState<string | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [portecvType, setPortecvType] = useState<"medium" | "premium">("medium");
  const [formData, setFormData] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [professionalDomains, setProfessionalDomains] = useState<SkillDomainList>([]);
  const mediaCache = useRef(new Map<unknown, string>());

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setFormData((prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          name: `${profile.first_name || ""} ${profile.last_name || ""}`.trim().toUpperCase(),
        },
        footer: {
          ...prev.footer,
          email: profile.email || "",
          fullName: `${profile.first_name || ""} ${profile.last_name || ""}`.trim(),
        },
      }));
    }
  }, [profile]);

  useEffect(() => {
    if (user && id) {
      fetchPorteCV();
    } else if (user && !id) {
      navigate("/student/portecv/select");
    }
  }, [user, id]);

  const fetchPorteCV = async () => {
    try {
      setLoading(true);

      const { data: portecv, error: portecvError } = await supabase
        .from("portecv")
        .select(
          `
          *,
          students!inner(user_id)
        `
        )
        .eq("id", id)
        .single();

      if (portecvError) throw portecvError;

      if (portecv.students.user_id !== user!.id) {
        toast({ title: "Accès non autorisé", description: "Vous ne pouvez pas modifier ce PorteCV", variant: "destructive" });
        navigate("/student/dashboard");
        return;
      }

      setPortecvId(portecv.id);
      setStudentId(portecv.student_id);
      // Contenu complet enregistré en base (colonne content) ; à défaut, ancienne copie locale
      const saved = (portecv as { content?: (Partial<PortfolioData> & { portecvType?: string; professionalDomains?: SkillDomainList }) | null }).content;
      let storedType: "medium" | "premium" =
        saved?.portecvType === "premium" || (portecv as { type?: string }).type === "premium" ? "premium" : "medium";
      if (!saved) {
        try {
          const raw = localStorage.getItem("portecv_form_data");
          const parsed = raw ? JSON.parse(raw) : null;
          if (parsed?.portecvType === "premium" || parsed?.portecvType === "medium") storedType = parsed.portecvType;
        } catch {
          /* copie locale illisible : on garde le type par défaut */
        }
      }
      // Un PorteCV Medium se modifie dans son propre assistant, qui recharge tout son contenu
      if (saved?.portecvType === "medium") {
        navigate("/student/portecv/create-medium", { replace: true });
        return;
      }
      setPortecvType(storedType);
      if (saved) {
        const { portecvType: _t, professionalDomains: domains, ...rest } = saved;
        setFormData((prev) => ({ ...prev, ...rest }));
        if (Array.isArray(domains)) setProfessionalDomains(domains);
        setCompletedSteps([1, 2, 3, 4, 5, 6].filter((s) => s !== 6 || !!rest.appointment));
        return;
      }

      setFormData((prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          name: portecv.title || prev.hero.name,
          title: portecv.title || prev.hero.title,
          tagline: portecv.summary || prev.hero.tagline,
        },
      }));

      if (portecv.title || portecv.summary) {
        setCompletedSteps((prev) => [...prev, 1]);
      }

      const [languagesRes, experiencesRes, skillsRes] = await Promise.all([
        supabase.from("portecv_languages").select("*").eq("portecv_id", portecv.id),
        supabase.from("portecv_experience").select("*").eq("portecv_id", portecv.id),
        supabase.from("portecv_skills").select("*").eq("portecv_id", portecv.id),
      ]);

      if (languagesRes.data && languagesRes.data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          languages: languagesRes.data.map((l: any) => ({
            code: l.name.slice(0, 2).toLowerCase(),
            name: l.name,
            flag: getFlagForLanguage(l.name),
            level: l.level,
            audioUrl: "",
            audioTranscript: "",
            isNative: l.level === "native",
          })),
        }));
        setCompletedSteps((prev) => [...prev, 2]);
      }

      if (experiencesRes.data && experiencesRes.data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          experiences: experiencesRes.data.map((exp: any) => ({
            company: exp.company,
            position: exp.position,
            period: formatPeriod(exp.start_date, exp.end_date),
            location: exp.location || "",
            description: exp.description || "",
            skills: [],
            result: "",
          })),
        }));
        setCompletedSteps((prev) => [...prev, 4]);
      }

      if (skillsRes.data && skillsRes.data.length > 0) {
        const officeSuite = skillsRes.data.slice(0, Math.floor(skillsRes.data.length / 2)).map((s: any) => ({
          name: s.name,
          description: "",
          percentage: getPercentageFromLevel(s.level),
        }));
        const managementTools = skillsRes.data.slice(Math.floor(skillsRes.data.length / 2)).map((s: any) => ({
          name: s.name,
          description: "",
          percentage: getPercentageFromLevel(s.level),
        }));
        setFormData((prev) => ({
          ...prev,
          digitalSkills: { officeSuite, managementTools },
        }));
        setCompletedSteps((prev) => [...prev, 3]);
      }
    } catch (error) {
      console.error("Error fetching PorteCV:", error);
      toast({ title: "Erreur", description: "Impossible de charger le PorteCV", variant: "destructive" });
      navigate("/student/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const getFlagForLanguage = (language: string): string => {
    const flags: Record<string, string> = {
      Français: "🇫🇷",
      Anglais: "🇬🇧",
      Espagnol: "🇪🇸",
      Portugais: "🇵🇹",
      Allemand: "🇩🇪",
      Chinois: "🇨🇳",
      Arabe: "🇸🇦",
    };
    return flags[language] || "🌐";
  };

  const formatPeriod = (start?: string, end?: string): string => {
    if (!start) return "";
    const startYear = new Date(start).getFullYear();
    if (!end) return `${startYear} - présent`;
    const endYear = new Date(end).getFullYear();
    return `${startYear} - ${endYear}`;
  };

  const getPercentageFromLevel = (level?: string): number => {
    const levels: Record<string, number> = {
      beginner: 40,
      intermediate: 60,
      advanced: 80,
      expert: 95,
    };
    return levels[level || "intermediate"] || 60;
  };

  const updateField = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 6) {
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps((prev) => [...prev, currentStep]);
      }
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const calculateCompletion = () => {
    let score = 0;
    if (formData.hero.name) score += 10;
    if (formData.hero.tagline) score += 10;
    if (formData.hero.description) score += 10;
    if (formData.hero.photoUrl) score += 5;
    // Vidéo facultative : elle ne compte pas dans le taux de complétion (les coordonnées la remplacent)
    if (formData.footer?.email || formData.footer?.phone) score += 10;
    if (formData.languages.length > 0) score += 10;
    if (formData.digitalSkills.officeSuite.length > 0) score += 10;
    if (formData.digitalSkills.managementTools.length > 0) score += 10;
    if (formData.experiences.length > 0) score += 10;
    if (formData.documents.length > 0) score += 10;
    if (formData.appointment.calendlyUrl) score += 5;
    return Math.min(score, 100);
  };

  const handleSave = async () => {
    if (!portecvId) {
      toast({ title: "Erreur", description: "PorteCV non trouvé", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      await supabase
        .from("portecv")
        .update({
          title: formData.hero.title || formData.hero.name,
          summary: formData.hero.tagline || null,
          completion_percentage: calculateCompletion(),
        })
        .eq("id", portecvId);

      // Contenu complet (domaines, médias, rendez-vous…) : les médias locaux sont téléversés dans Storage
      try {
        const content = await persistMedia({ ...formData, professionalDomains, portecvType }, user!.id, mediaCache.current);
        const { error: contentError } = await db.from("portecv").update({ content, type: portecvType }).eq("id", portecvId);
        if (contentError && !isMissingSchema(contentError)) throw contentError;
      } catch (e) {
        if (e instanceof MediaUploadError) toast({ title: "Média non enregistré", description: e.message, variant: "destructive" });
        else throw e;
      }

      await supabase.from("portecv_languages").delete().eq("portecv_id", portecvId);
      if (formData.languages.length > 0) {
        await supabase.from("portecv_languages").insert(
          formData.languages.map((lang) => ({
            portecv_id: portecvId,
            name: lang.name,
            level: lang.level,
          }))
        );
      }

      await supabase.from("portecv_experience").delete().eq("portecv_id", portecvId);
      if (formData.experiences.length > 0) {
        await supabase.from("portecv_experience").insert(
          formData.experiences.map((exp) => ({
            portecv_id: portecvId,
            company: exp.company,
            position: exp.position,
            location: exp.location,
            description: exp.description,
          }))
        );
      }

      await supabase.from("portecv_skills").delete().eq("portecv_id", portecvId);
      const allSkills = [
        ...formData.digitalSkills.officeSuite,
        ...formData.digitalSkills.managementTools,
      ];
      if (allSkills.length > 0) {
        await supabase.from("portecv_skills").insert(
          allSkills.map((skill) => ({
            portecv_id: portecvId,
            name: skill.name,
            level: getLevelFromPercentage(skill.percentage),
          }))
        );
      }

      toast({ title: tx("Modifications enregistrées", "Changes saved"), description: tx("Votre PorteCV a été mis à jour", "Your PorteCV has been updated") });
    } catch (error) {
      console.error("Error saving:", error);
      toast({ title: "Erreur", description: "Impossible d'enregistrer", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const getLevelFromPercentage = (percentage: number): string => {
    if (percentage >= 80) return "expert";
    if (percentage >= 60) return "advanced";
    if (percentage >= 40) return "intermediate";
    return "beginner";
  };

  const handlePublish = async () => {
    if (!formData.hero.name || !formData.hero.title) {
      toast({
        title: tx("Informations manquantes", "Missing information"),
        description: "Veuillez renseigner votre nom et votre titre avant de publier",
        variant: "destructive",
      });
      return;
    }
    setIsPublishing(true);
    try {
      await handleSave();
      if (portecvId) {
        await supabase
          .from("portecv")
          .update({
            status: "published",
            is_public: true,
            completion_percentage: 100,
          })
          .eq("id", portecvId);
      }
      toast({ title: tx("PorteCV publié", "PorteCV published"), description: tx("Votre profil est maintenant visible publiquement", "Your profile is now public") });
      navigate(`/portecv/${studentId}`);
    } catch (error) {
      console.error("Error publishing:", error);
      toast({ title: "Erreur", description: "Impossible de publier", variant: "destructive" });
    } finally {
      setIsPublishing(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1HeroIdentity
            data={{ ...formData.hero, photoUrl: formData.hero.photoUrl || "" }}
            onChange={(field, value) => setFormData((prev) => ({ ...prev, hero: { ...prev.hero, [field]: value } }))}
          />
        );
      case 2:
        return (
          <Step2VideoLinguistics
            data={{ video: formData.video, languages: formData.languages }}
            onChange={updateField}
          />
        );
      case 3:
        return (
          <Step3SkillsManagement
            data={{ digitalSkills: formData.digitalSkills, professionalDomains: professionalDomains.length ? professionalDomains : undefined }}
            onChange={(field, value) => (field === "professionalDomains" ? setProfessionalDomains(value as SkillDomainList) : updateField(field, value))}
          />
        );
      case 4:
        return (
          <Step4ExperiencesPro
            data={{ experiences: formData.experiences }}
            onChange={updateField}
          />
        );
      case 5:
        return (
          <Step5AcademicVault
            data={{ documents: formData.documents }}
            onChange={updateField}
          />
        );
      case 6:
        return (
          <Step6ContactFooter
            data={{
              appointment: formData.appointment,
              footer: {
                ...formData.footer,
                linkedinUrl: formData.footer.linkedinUrl || "",
                whatsappUrl: formData.footer.whatsappUrl || "",
              },
            }}
            onChange={updateField}
          />
        );
      default:
        return null;
    }
  };

  const previewData: PreviewData = {
    hero: {
      name: formData.hero.name,
      title: formData.hero.title,
      tagline: formData.hero.tagline,
      isFreelance: formData.hero.isFreelance,
      roles: formData.hero.roles,
      searchTypes: formData.hero.searchTypes,
      projectsCount: formData.hero.projectsCount,
      skillsCount: formData.hero.skillsCount,
      photoUrl: formData.hero.photoUrl || "",
      description: formData.hero.description,
    },
    video: formData.video,
    languages: formData.languages,
    digitalSkills: formData.digitalSkills,
    experiences: formData.experiences.map((exp) => ({
      company: exp.company,
      position: exp.position,
      period: exp.period,
      result: exp.result || "En cours",
      skills: exp.skills,
      imageUrl: exp.imageUrl,
      description: exp.description,
    })),
    documents: formData.documents.map((doc) => ({
      title: doc.title,
      type: doc.type,
      badge: doc.badge,
      color: doc.color,
      description: doc.description,
      size: doc.size,
    })),
    appointment: {
      title: formData.appointment.title,
      calendlyUrl: formData.appointment.calendlyUrl,
      notificationEmail: formData.appointment.notificationEmail,
    },
    footer: {
      email: formData.footer.email,
      phone: formData.footer.phone,
      location: formData.footer.location,
      linkedinUrl: formData.footer.linkedinUrl || "",
      whatsappUrl: formData.footer.whatsappUrl || "",
      description: formData.footer.description,
    },
  };

  const completionPercentage = calculateCompletion();

  // Liste les champs / étapes manquants pour guider l'étudiant
  const getMissingFields = (): { label: string; step: number }[] => {
    const m: { label: string; step: number }[] = [];
    if (!formData.hero.name) m.push({ label: "Nom complet", step: 1 });
    if (!formData.hero.title) m.push({ label: "Titre professionnel", step: 1 });
    if (!formData.hero.tagline) m.push({ label: "Accroche", step: 1 });
    if (!formData.hero.photoUrl) m.push({ label: "Photo de profil", step: 1 });
    // La vidéo est facultative (coût de la data) : elle n'apparaît pas dans les éléments manquants
    if (!formData.languages?.length) m.push({ label: "Au moins une langue", step: 2 });
    if (!formData.digitalSkills?.officeSuite?.length && !formData.digitalSkills?.managementTools?.length)
      m.push({ label: "Au moins une compétence", step: 3 });
    if (!formData.experiences?.length) m.push({ label: "Au moins une expérience", step: 4 });
    if (!formData.documents?.length) m.push({ label: "Au moins un document", step: 5 });
    if (!formData.footer?.email) m.push({ label: "Email de contact", step: 6 });
    if (!formData.footer?.phone) m.push({ label: "Téléphone de contact", step: 6 });
    return m;
  };
  const missingFields = getMissingFields();

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> {tx("Retour", "Back")}
          </Button>
        </div>

        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-sans text-2xl font-semibold md:text-3xl">
                {portecvType === "premium"
                  ? tx("Modifier mon PorteCV Premium", "Edit my Premium PorteCV")
                  : tx("Modifier mon PorteCV Medium", "Edit my Medium PorteCV")}
              </h1>
              <p className="text-muted-foreground">{tx("Mettez à jour votre profil en 6 étapes", "Update your profile in 6 steps")}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="tabular-nums">
                {tx(`${completionPercentage} % complété`, `${completionPercentage}% complete`)}
              </Badge>
              <Button variant="outline" onClick={handleSave} disabled={isSaving} className="gap-2">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSaving ? tx("Enregistrement…", "Saving…") : tx("Enregistrer", "Save")}
              </Button>
            </div>
          </div>

          <div className="mb-6">
            <Progress value={completionPercentage} className="h-2" />
          </div>

          <WizardMobileProgress
            steps={steps}
            currentStep={currentStep}
            completedSteps={completedSteps}
            onStepClick={setCurrentStep}
          />

          {/* Alerte des champs manquants */}
          {missingFields.length > 0 && (
            <Alert className="mb-4 border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-amber-900 dark:text-amber-200">
                {tx(`${missingFields.length} élément(s) à compléter`, `${missingFields.length} item(s) to complete`)}
              </AlertTitle>
              <AlertDescription>
                <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm">
                  {missingFields.map((f) => (
                    <li key={f.label}>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(f.step)}
                        className="text-left underline hover:text-primary"
                      >
                        {f.label} <span className="text-muted-foreground">({tx("étape", "step")} {f.step})</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
            <div className="hidden lg:block lg:col-span-3">
              <WizardSidebar
                steps={steps}
                currentStep={currentStep}
                completedSteps={completedSteps}
                onStepClick={setCurrentStep}
              />
            </div>

            <div className="lg:col-span-5">
              <Card className="p-4 md:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={reduceMotion ? false : { opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderStep()}
                  </motion.div>
                </AnimatePresence>

                <div className="flex justify-between gap-2 mt-8 pt-6 border-t">
                  <Button variant="outline" onClick={handleBack} disabled={currentStep === 1} className="gap-2 min-h-11 sm:min-h-0">
                    <ChevronLeft className="w-4 h-4" />
                    {tx("Retour", "Back")}
                  </Button>
                  {currentStep === steps.length ? (
                    <Button
                      onClick={handlePublish}
                      disabled={isPublishing}
                      className="gap-2 min-h-11 sm:min-h-0"
                    >
                      {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      {isPublishing ? tx("Publication…", "Publishing…") : tx("Publier", "Publish")}
                    </Button>
                  ) : (
                    <Button onClick={handleNext} className="gap-2 min-h-11 sm:min-h-0">
                      {tx("Continuer", "Continue")}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </Card>
            </div>

            {/* Live Preview - conditionnel selon le type */}
            <div className="hidden lg:block lg:col-span-4">
              {portecvType === "premium" ? (
                <LivePreviewPanel data={previewData} />
              ) : (
                <MediumLivePreview data={previewData} />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PorteCVEdit;