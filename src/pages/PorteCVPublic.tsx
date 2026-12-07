import PorteCVMediumView from "@/components/portecv/public/PorteCVMediumView";
import MediumPorteCV from "@/components/portecv/medium/MediumPorteCV";
import { wizardToMedium } from "@/components/portecv/medium/mappers";
// src/pages/PorteCVPublic.tsx
import { getSchoolLogo } from "@/lib/schoolLogos";
import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProfileFavorites } from "@/hooks/useProfileFavorites";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Share2, Printer, MoreVertical, Star, Flag, Download, Edit, BadgeCheck, ShieldCheck } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import { publicVerification } from "@/lib/agreements";
import { SITE_URL } from "@/lib/seo";
import LoadingScreen from "@/components/portecv/public/LoadingScreen";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { getDemoProfileById, isUUID, DemoProfile } from "@/data/demoProfiles";

import HeroSection from "@/components/portecv/public/HeroSection";
import VideoLanguagesSection from "@/components/portecv/public/VideoLanguagesSection";
import SkillsSection from "@/components/portecv/public/SkillsSection";
import ExperiencesSection from "@/components/portecv/public/ExperiencesSection";
import DocumentsSection from "@/components/portecv/public/DocumentsSection";
import ContactCTASection from "@/components/portecv/public/ContactCTASection";
import PorteCVFooter from "@/components/portecv/public/PorteCVFooter";
import PremiumHero from "@/components/portecv/premium/Hero";
import PremiumVideo from "@/components/portecv/premium/VideoAndLanguage";
import PremiumSkills from "@/components/portecv/premium/Skills";
import PremiumDocuments from "@/components/portecv/premium/Documents";
import PremiumCTA from "@/components/portecv/premium/AppointmentCTA";
import PremiumFooter from "@/components/portecv/premium/Footer";
import PremiumLoading from "@/components/portecv/premium/LoadingScreen";

interface PorteCVData {
  hero: {
    name: string;
    tagline: string;
    title: string;
    status: string;
    description: string;
    photoUrl?: string;
    stats: {
      skills: number;
      projects: number;
      experience: string;
    };
    schoolLogoUrl?: string;
    schoolName?: string;
    roles?: string[];
    searchTypes?: string[];
  };
  video: {
    videoUrl?: string;
    videoTitle?: string;
    videoSubtitle?: string;
    transcript?: string;
    languages: Array<{
      code: string;
      name: string;
      flag: string;
      level: string;
      audioUrl?: string;
    }>;
  };
  skills: {
    profile: {
      type: string;
      field: string;
      availability: string;
      level: number;
      experience: string;
    };
    domains: Array<{
      id: string;
      name: string;
      percentage: number;
      count: number;
      color: string;
      icon: React.ReactNode;
    }>;
  };
  experiences: {
    experiences: Array<{
      id: string;
      company: string;
      role: string;
      period: string;
      location: string;
      category: string;
      categoryColor: string;
      testimonialCount: number;
      highlight: string;
      achievements: Array<{ icon: string; text: string }>;
      imageUrl?: string;
    }>;
  };
  documents: {
    documents: Array<{
      id: string;
      title: string;
      type: string;
      description: string;
      size: string;
      badge: string;
      badgeColor: string;
      icon: React.ReactNode;
      iconBg: string;
      downloadUrl?: string;
    }>;
  };
  contact: {
    title?: string;
    subtitle?: string;
    notificationEmail?: string;
    calendlyUrl?: string;
    whatsappNumber?: string;
    whatsappMessage?: string;
  };
  footer: {
    name: string;
    initials?: string;
    description?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    whatsappUrl?: string;
    developerCredit?: string;
  };
  schoolCertification?: {
    schoolName: string;
    verified: boolean;
  };
  portecvType?: "premium" | "medium";
}

const PorteCVPublic = () => {
  const { studentId } = useParams();
  const favorites = useProfileFavorites();
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<PorteCVData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLoading, setShowLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  // Données complètes du wizard Medium (photo, vidéo, domaines, documents…) disponibles chez le propriétaire
  const [ownerMediumForm, setOwnerMediumForm] = useState<any>(null);
  const [portecvId, setPortecvId] = useState<string | null>(null);
  const [portecvType, setPortecvType] = useState<"premium" | "medium">("medium");
  const tx = useTx();
  // Profil réel : ID étudiant (l'URL peut contenir l'ID du PorteCV) et inscription PNPE (booléen seulement)
  const [realStudentId, setRealStudentId] = useState<string | null>(null);
  const [pnpeRegistered, setPnpeRegistered] = useState(false);
  const isDemo = !!studentId && !isUUID(studentId);

  useEffect(() => {
    if (!realStudentId) return;
    let cancelled = false;
    // RPC publique : jamais le numéro PNPE, seulement pnpe_registered. Base non migrée : on n'affiche rien.
    publicVerification(realStudentId)
      .then((v) => { if (!cancelled) setPnpeRegistered(!!v?.pnpe_registered); })
      .catch(() => { /* badge facultatif */ });
    return () => { cancelled = true; };
  }, [realStudentId]);

  useEffect(() => {
    const fetchPorteCV = async () => {
      if (!studentId) {
        setLoading(false);
        return;
      }

      // Cas démo (non-UUID)
      if (!isUUID(studentId)) {
        const demoProfile = getDemoProfileById(studentId);
        if (demoProfile) {
          const flagMap: Record<string, string> = {
            FR: "🇫🇷", GB: "🇬🇧", ES: "🇪🇸", DE: "🇩🇪", PT: "🇵🇹", CN: "🇨🇳", SA: "🇸🇦",
          };
          const demoData: PorteCVData = {
            hero: {
              name: demoProfile.name.toUpperCase(),
              tagline: demoProfile.description || "De l'idée au projet, du potentiel à l'opportunité",
              title: demoProfile.diplome,
              status: demoProfile.level,
              description: demoProfile.description || "",
              photoUrl: demoProfile.photo,
              stats: {
                skills: demoProfile.skills?.length || demoProfile.domaines.length,
                projects: demoProfile.experiences.length + 1,
                experience: `${demoProfile.experiences.length * 6}+ mois`,
              },
              schoolLogoUrl: getSchoolLogo(demoProfile.schoolName, demoProfile.schoolLogoUrl),
              schoolName: demoProfile.schoolName || (demoProfile.certifie ? "Université Omar Bongo" : undefined),
            },
            video: {
              videoTitle: "Ma présentation en vidéo",
              videoSubtitle: "Découvrez mon parcours et mes ambitions",
              languages: demoProfile.languages.map((l) => ({
                code: l.code.toLowerCase(),
                name: l.name,
                flag: flagMap[l.code] || "🌐",
                level: l.level,
              })),
            },
            skills: {
              profile: {
                type: "Étudiant",
                field: demoProfile.filiere,
                availability: demoProfile.disponibilite,
                level: demoProfile.score,
                experience: `${demoProfile.experiences.length * 6}+ mois cumulés`,
              },
              domains: (demoProfile.skills || []).map((s, i) => ({
                id: `skill-${i}`,
                name: s.name,
                percentage: s.percentage,
                count: 1,
                color: ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500", "bg-pink-500"][i % 5],
                icon: null,
              })),
            },
            experiences: {
              experiences: demoProfile.experiences.map((exp, i) => ({
                id: `exp-${i}`,
                company: exp.company,
                role: exp.role,
                period: exp.period,
                location: demoProfile.localisation,
                category: "Professionnel",
                categoryColor: "bg-blue-100 text-blue-800",
                testimonialCount: 0,
                highlight: exp.result,
                achievements: [{ icon: "🏆", text: exp.result }],
              })),
            },
            documents: {
              documents: (demoProfile.documents || []).map((doc, i) => ({
                id: `doc-${i}`,
                title: doc.title,
                type: doc.type,
                description: doc.description,
                size: "1.2 MB",
                badge: doc.badge,
                badgeColor: doc.badge === "Certifié" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800",
                icon: null,
                iconBg: "bg-primary/10",
              })),
            },
            contact: {
              title: "Prêt à Me Rencontrer ?",
              subtitle: "Planifiez un entretien directement depuis mon portfolio",
              notificationEmail: demoProfile.email || "",
            },
            footer: {
              name: demoProfile.name,
              initials: demoProfile.name.split(" ").map((n) => n[0]).join("").toUpperCase(),
              description: demoProfile.description || "Étudiant passionné transformant ses compétences en opportunités.",
              email: demoProfile.email || "",
              phone: demoProfile.phone || "",
              location: demoProfile.localisation + ", Gabon",
              developerCredit: "Gabon Talent Connect",
            },
            schoolCertification: demoProfile.certifie
              ? {
                  schoolName: demoProfile.schoolName || "Université Omar Bongo",
                  verified: true,
                }
              : undefined,
            portecvType: demoProfile.portecvType,
          };
          setData(demoData);
          setPortecvType(demoProfile.portecvType || "medium");
          setLoading(false);
          return;
        }
        setLoading(false);
        return;
      }

      // Cas réel (UUID)
      try {
        const { data: portecvData, error } = await supabase
          .from("portecv")
          .select(
            `
            *,
            students!inner(id, user_id, field_of_study, level, school_id)
          `
          )
          .eq("id", studentId)
          .eq("is_public", true)
          .single();

        if (error || !portecvData) {
          const { data: byStudent, error: err2 } = await supabase
            .from("portecv")
            .select(
              `
              *,
              students!inner(id, user_id, field_of_study, level, school_id)
            `
            )
            .eq("student_id", studentId)
            .eq("is_public", true)
            .single();

          if (err2 || !byStudent) {
            setLoading(false);
            return;
          }
          await buildData(byStudent);
          return;
        }

        await buildData(portecvData);
      } catch (error) {
        console.error("Error:", error);
        setLoading(false);
      }
    };

    const buildData = async (portecvData: any) => {
      setPortecvId(portecvData.id);
      setRealStudentId(portecvData.students?.id || portecvData.student_id || null);
      setPortecvType(portecvData.type || "medium");

      // Contenu complet de l'assistant enregistré en base (colonne portecv.content) : visible par tous
      if (portecvData.content?.portecvType === "medium") {
        setOwnerMediumForm(portecvData.content);
      }
      if (user && portecvData.students?.user_id === user.id) {
        setIsOwner(true);
        // Ancien fonctionnement (avant la colonne content) : brouillon local du propriétaire
        if (!portecvData.content) {
          try {
            const raw = localStorage.getItem("portecv_form_data");
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed?.portecvType === "medium") setOwnerMediumForm(parsed);
          } catch { /* stockage indisponible */ }
        }
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", portecvData.students.user_id)
        .single();

      const [languagesRes, experiencesRes, skillsRes] = await Promise.all([
        supabase.from("portecv_languages").select("*").eq("portecv_id", portecvData.id),
        supabase.from("portecv_experience").select("*").eq("portecv_id", portecvData.id),
        supabase.from("portecv_skills").select("*").eq("portecv_id", portecvData.id),
      ]);

      const { data: certData } = await supabase
        .from("certifications")
        .select("*, schools(name, logo_url)")
        .eq("portecv_id", portecvData.id)
        .eq("status", "certified")
        .limit(1);

      let schoolLogoUrl: string | undefined;
      let schoolName: string | undefined;
      if (portecvData.students?.school_id) {
        const { data: schoolData } = await supabase
          .from("schools")
          .select("name, logo_url")
          .eq("id", portecvData.students.school_id)
          .single();
        schoolLogoUrl = getSchoolLogo(schoolData?.name, schoolData?.logo_url);
        schoolName = schoolData?.name || undefined;
      }

      const fullName = `${profileData?.first_name || ""} ${profileData?.last_name || ""}`.trim();
      const initials = `${(profileData?.first_name || "")[0] || ""}${(profileData?.last_name || "")[0] || ""}`.toUpperCase();

      const languages = (languagesRes.data || []).map((l: any) => ({
        code: l.name.slice(0, 2).toLowerCase(),
        name: l.name,
        flag: getFlagForLanguage(l.name),
        level: l.level,
      }));

      const experiences = (experiencesRes.data || []).map((exp: any, i: number) => ({
        id: exp.id,
        company: exp.company,
        role: exp.position,
        period: formatPeriod(exp.start_date, exp.end_date, exp.current),
        location: exp.location || "",
        category: "Professionnel",
        categoryColor: "bg-blue-100 text-blue-800",
        testimonialCount: 0,
        highlight: exp.description?.slice(0, 50) || "",
        achievements: exp.description ? [{ icon: "✅", text: exp.description }] : [],
      }));

      const skills = skillsRes.data || [];
      const skillCount = skills.length;

      const portecvResult: PorteCVData = {
        hero: {
          name: fullName.toUpperCase() || portecvData.title || "Étudiant",
          tagline: portecvData.summary || "De l'idée au projet, du potentiel à l'opportunité",
          title: portecvData.students?.field_of_study || portecvData.title || "",
          status: portecvData.students?.level || "Étudiant",
          description: portecvData.summary || "",
          photoUrl: profileData?.avatar_url || undefined,
          stats: {
            skills: skillCount,
            projects: Math.max(skillCount, 1),
            experience: `${experiences.length}+ mois`,
          },
          schoolLogoUrl,
          schoolName,
        },
        video: {
          videoTitle: "Ma présentation en vidéo",
          videoSubtitle: "Découvrez mon parcours et mes ambitions",
          languages: languages.length > 0 ? languages : [{ code: "fr", name: "Français", flag: "🇫🇷", level: "C2 - Natif" }],
        },
        skills: {
          profile: {
            type: "Étudiant",
            field: portecvData.students?.field_of_study || "Général",
            availability: "Stage / Alternance",
            level: portecvData.completion_percentage || 60,
            experience: `${experiences.length}+ mois cumulés`,
          },
          domains: [],
        },
        experiences: { experiences },
        documents: { documents: [] },
        contact: {
          title: "Prêt à Me Rencontrer ?",
          subtitle: "Planifiez un entretien directement depuis mon portfolio",
          notificationEmail: profileData?.email || "",
        },
        footer: {
          name: fullName,
          initials,
          description: portecvData.summary || "Étudiant passionné transformant mes compétences en opportunités.",
          email: profileData?.email || "",
          phone: profileData?.phone || "",
          location: "Gabon",
          developerCredit: "Gabon Talent Connect",
        },
        portecvType: portecvData.type || "medium",
      };

      if (certData && certData.length > 0) {
        portecvResult.schoolCertification = {
          schoolName: (certData[0] as any).schools?.name || "École",
          verified: true,
        };
      }

      // Le contenu Premium enregistré par l'assistant est la source de vérité :
      // photo, vidéo, rôles, documents et coordonnées doivent être identiques à l'aperçu.
      const savedPremium = portecvData.content?.portecvType === "premium" ? portecvData.content : null;
      if (savedPremium) {
        const premiumSkills = [
          ...(savedPremium.digitalSkills?.officeSuite || []),
          ...(savedPremium.digitalSkills?.managementTools || []),
        ].filter((skill: any) => skill.name);
        portecvResult.hero = {
          ...portecvResult.hero,
          name: savedPremium.hero?.name || portecvResult.hero.name,
          title: savedPremium.hero?.title || portecvResult.hero.title,
          tagline: savedPremium.hero?.tagline || portecvResult.hero.tagline,
          description: savedPremium.hero?.description || portecvResult.hero.description,
          photoUrl: savedPremium.hero?.photoUrl || undefined,
          roles: savedPremium.hero?.roles || [],
          searchTypes: savedPremium.hero?.searchTypes || [],
          stats: {
            skills: savedPremium.hero?.skillsCount || premiumSkills.length,
            projects: savedPremium.hero?.projectsCount || 0,
            experience: `${savedPremium.experiences?.length || 0} expérience(s)`,
          },
        };
        portecvResult.video = {
          videoUrl: savedPremium.video?.url || undefined,
          videoTitle: savedPremium.video?.title,
          videoSubtitle: savedPremium.video?.subtitle,
          transcript: savedPremium.video?.transcript,
          languages: savedPremium.languages || [],
        };
        portecvResult.skills = {
          profile: {
            ...portecvResult.skills.profile,
            field: savedPremium.hero?.title || portecvResult.skills.profile.field,
            availability: savedPremium.hero?.searchTypes?.join(" / ") || portecvResult.skills.profile.availability,
          },
          domains: premiumSkills.map((skill: any, index: number) => ({
            id: `premium-skill-${index}`,
            name: skill.name,
            percentage: skill.percentage || 0,
            count: 1,
            color: "bg-primary",
            icon: null,
          })),
        };
        portecvResult.experiences.experiences = (savedPremium.experiences || []).map((exp: any, index: number) => ({
          id: `premium-exp-${index}`,
          company: exp.company,
          role: exp.position,
          period: exp.period || "",
          location: exp.location || "",
          category: "Professionnel",
          categoryColor: "bg-primary/10 text-primary",
          testimonialCount: 0,
          highlight: exp.result || exp.description || "",
          achievements: exp.description ? [{ icon: "✓", text: exp.description }] : [],
          imageUrl: exp.imageUrl || undefined,
        }));
        portecvResult.documents.documents = (savedPremium.documents || []).map((doc: any, index: number) => ({
          id: `premium-doc-${index}`,
          title: doc.title,
          type: doc.type,
          description: doc.description || "",
          size: doc.size || "",
          badge: doc.badge || "Document",
          badgeColor: "bg-primary/10 text-primary",
          icon: null,
          iconBg: "bg-primary/10",
          downloadUrl: doc.fileUrl || undefined,
        }));
        portecvResult.contact = {
          ...portecvResult.contact,
          ...savedPremium.appointment,
          notificationEmail: savedPremium.appointment?.notificationEmail || savedPremium.footer?.email || portecvResult.contact.notificationEmail,
        };
        portecvResult.footer = {
          ...portecvResult.footer,
          ...savedPremium.footer,
          name: savedPremium.hero?.name || portecvResult.footer.name,
          initials: (savedPremium.hero?.name || portecvResult.footer.name).split(" ").map((part: string) => part[0]).join("").slice(0, 3).toUpperCase(),
        };
      }

      setData(portecvResult);
      setLoading(false);
    };

    fetchPorteCV();
  }, [studentId, user]);

  const getFlagForLanguage = (name: string) => {
    const flags: Record<string, string> = {
      Français: "🇫🇷",
      Anglais: "🇬🇧",
      Espagnol: "🇪🇸",
      Portugais: "🇵🇹",
      Allemand: "🇩🇪",
      Chinois: "🇨🇳",
      Arabe: "🇸🇦",
    };
    return flags[name] || "🌐";
  };

  const formatPeriod = (start?: string | null, end?: string | null, current?: boolean | null) => {
    if (!start) return "";
    const s = new Date(start).getFullYear();
    if (current || !end) return `${s} - présent`;
    return `${s} - ${new Date(end).getFullYear()}`;
  };

  const handleShare = () => {
    const shareUrl = `${SITE_URL}/portecv/${realStudentId ?? studentId}`;
    if (navigator.share) {
      navigator.share({ title: `PorteCV de ${data?.hero.name}`, url: shareUrl }).catch(() => { /* partage annulé */ });
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast({ title: "Lien copié !", description: "Le lien a été copié dans le presse-papier." });
    }
  };

  const handleLoadingComplete = useCallback(() => {
    setShowLoading(false);
  }, []);

  if (loading && !data) {
    return null;
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">PorteCV introuvable</h1>
          <p className="text-muted-foreground">Ce profil n'existe pas ou n'est pas public.</p>
          <Link to="/">
            <Button>Retour à l'accueil</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-background ${portecvType === "premium" ? "premium-theme" : ""}`}>
      <AnimatePresence>
        {showLoading && (
          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {portecvType === "premium" ? (
              <PremiumLoading onLoadingComplete={handleLoadingComplete} />
            ) : (
              <LoadingScreen onLoadingComplete={handleLoadingComplete} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-50 bg-[hsl(215,28%,17%)]/95 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2 text-white/90 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Retour</span>
            </Link>
            <Badge
              variant="outline"
              className={`border-white/30 text-white font-semibold ${
                portecvType === "premium" ? "bg-accent/20" : "bg-primary/20"
              }`}
            >
              {portecvType === "premium" ? "PorteCV Premium" : "PorteCV Medium"}
            </Badge>
            <div className="flex items-center gap-2">
              {isOwner && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/portecv/edit/${portecvId}`)}
                  className="gap-2 border-white/30 text-white hover:bg-white/20"
                >
                  <Edit className="w-4 h-4" /> Modifier
                </Button>
              )}
              <Button variant="ghost" size="icon" onClick={handleShare} className="text-white hover:bg-white/20">
                <Share2 className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => window.print()} className="text-white hover:bg-white/20">
                <Printer className="w-5 h-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-popover border-border">
                  <DropdownMenuItem>
                    <Flag className="w-4 h-4 mr-2" />Signaler
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => { if (studentId) favorites.toggle(studentId); }}>
                    <Star className="w-4 h-4 mr-2" />{studentId && favorites.isFavorite(studentId) ? "Retirer des favoris" : "Ajouter aux favoris"}
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Download className="w-4 h-4 mr-2" />Exporter PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Bandeau de vérification : profils réels -> page /verifier ; profils de démonstration signalés comme tels */}
      {realStudentId ? (
        <div className="border-b bg-muted/40 font-sans print:hidden">
          <div className="container mx-auto flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm">
            <Link
              to={`/verifier/${realStudentId}`}
              className="inline-flex min-h-8 items-center gap-2 font-medium text-primary hover:underline"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {tx("Vérifier ce profil", "Verify this profile")}
            </Link>
            <span className="text-muted-foreground">
              {tx("Ce que l'école a certifié, quand et par qui", "What the school certified, when and by whom")}
            </span>
            {pnpeRegistered && (
              <Badge variant="outline" className="ml-auto">{tx("Inscrit au PNPE", "Registered with the PNPE")}</Badge>
            )}
          </div>
        </div>
      ) : isDemo ? (
        <div className="border-b bg-muted/40 font-sans print:hidden">
          <p className="container mx-auto px-4 py-2 text-sm text-muted-foreground">
            {tx("Profil d'exemple : ces informations ne sont pas celles d'un vrai étudiant.", "Sample profile: this is not a real student's information.")}
          </p>
        </div>
      ) : null}

      {portecvType === "premium" ? (
        <>
          <main>
            <PremiumHero
              name={data.hero.name}
              roles={data.hero.roles?.length ? data.hero.roles : [data.skills.profile.field || data.hero.title].filter(Boolean)}
              searchTypes={data.hero.searchTypes?.length ? data.hero.searchTypes : data.skills.profile.availability ? data.skills.profile.availability.split(/[\/,]/).map((x) => x.trim()).filter(Boolean) : undefined}
              description={data.hero.description}
              photoUrl={data.hero.photoUrl}
              projects={data.hero.stats.projects}
              skills={data.hero.stats.skills}
              schoolName={data.hero.schoolName}
              schoolLogoUrl={data.hero.schoolLogoUrl}
            />
            <section id="video">
              <PremiumVideo languages={data.video.languages} videoUrl={data.video.videoUrl} studentName={data.footer.name} />
            </section>
            <section id="skills">
              <PremiumSkills
                domains={data.skills.domains.length ? data.skills.domains.map((d) => ({ name: d.name, subdomains: [{ name: d.name, skills: [{ name: d.name, level: d.percentage, certification: !!data.schoolCertification?.verified, evidence: ["Formation"] }] }] })) : undefined}
                experiences={data.experiences.experiences.map((e) => ({ title: e.company, role: e.role, period: e.period, result: e.highlight, image: e.imageUrl }))}
              />
            </section>
            <section id="documents">
              <PremiumDocuments documents={data.documents.documents.map((d) => ({ title: d.title, type: d.type, description: d.description, size: d.size, badge: d.badge, downloadUrl: d.downloadUrl }))} />
            </section>
            <PremiumCTA email={data.contact.notificationEmail} whatsapp={data.contact.whatsappNumber || data.footer.phone} calendlyUrl={data.contact.calendlyUrl} />
          </main>
          <PremiumFooter name={data.footer.name} initials={data.footer.initials} description={data.footer.description} email={data.footer.email} phone={data.footer.phone} location={data.footer.location} linkedinUrl={data.footer.linkedinUrl} />
        </>
      ) : ownerMediumForm ? (
        <MediumPorteCV
          data={wizardToMedium(ownerMediumForm, { name: data.hero.schoolName, logo: data.hero.schoolLogoUrl })}
        />
      ) : (
        <PorteCVMediumView
          data={{
            ...data,
            contact: { ...data.contact, email: data.contact.notificationEmail || data.footer.email },
          } as any}
        />
      )}

      {data.schoolCertification?.verified && (
        <div className="fixed bottom-4 left-4 z-50">
          <Badge className="gap-1.5 bg-green-600 text-white px-4 py-2">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            {tx(`Certifié par ${data.schoolCertification.schoolName}`, `Certified by ${data.schoolCertification.schoolName}`)}
          </Badge>
        </div>
      )}
    </div>
  );
};

export default PorteCVPublic;