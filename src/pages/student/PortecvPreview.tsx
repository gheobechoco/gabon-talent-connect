import { getSchoolLogo } from "@/lib/schoolLogos";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useTx } from "@/contexts/LanguageContext";
import { SITE_URL } from "@/lib/seo";
import { 
  ArrowLeft, Edit, Share2, Download, Send, Copy,
  Loader2, Lock, Globe, ExternalLink, Linkedin, Twitter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { PreviewData } from "@/types/portfolio";
import LivePreviewPanel from "@/components/portecv/wizard/LivePreviewPanel";
import { getProfileScore } from "@/lib/profileScore";

const PortecvPreview = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const tx = useTx();

  const [loading, setLoading] = useState(true);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [portecvInfo, setPortecvInfo] = useState<any>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [publicUrl, setPublicUrl] = useState("");

  useEffect(() => {
    if (id) {
      fetchPorteCVData();
    }
  }, [id, user]);

  const fetchPorteCVData = async () => {
    try {
      setLoading(true);

      // 1. Récupérer le PorteCV avec les infos de l'étudiant et de l'école
      const { data: portecv, error: portecvError } = await supabase
        .from("portecv")
        .select(`
          *,
          students!inner (
            id,
            user_id,
            school_id,
            schools (
              id,
              name,
              logo_url
            )
          )
        `)
        .eq("id", id)
        .single();

      if (portecvError) throw portecvError;

      const student = portecv.students;
      const school = student.schools;

      // 2. Récupérer le profil pour la photo et le nom
      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url, first_name, last_name")
        .eq("id", student.user_id)
        .maybeSingle();

      // 3. Vérifier si l'utilisateur est propriétaire
      const isUserOwner = user?.id === student.user_id;
      setIsOwner(isUserOwner);
      setPortecvInfo(portecv);

      // 4. URL publique
      const url = `${SITE_URL}/portecv/${student.id}`;
      setPublicUrl(url);

      // 5. Récupérer langues, expériences, compétences
      const [languesRes, experiencesRes, skillsRes] = await Promise.all([
        supabase.from("portecv_languages").select("*").eq("portecv_id", portecv.id),
        supabase.from("portecv_experience").select("*").eq("portecv_id", portecv.id),
        supabase.from("portecv_skills").select("*").eq("portecv_id", portecv.id),
      ]);

      const languages = languesRes.data || [];
      const experiences = experiencesRes.data || [];
      const skills = skillsRes.data || [];

      // 6. Photo de profil (avatar_url du profil)
      const photoUrl = profile?.avatar_url || "";

      // 7. École
      const organizationLogo = getSchoolLogo(school?.name, school?.logo_url) || "";
      const organizationName = school?.name || "";

      // 8. Transformer les compétences en digitalSkills
      const officeSuite = skills.map(skill => ({
        name: skill.name,
        description: "",
        percentage: getPercentageFromLevel(skill.level),
      }));

      // 9. Construire previewData
      const preview: PreviewData = {
        hero: {
          name: portecv.title?.toUpperCase() || `${profile?.first_name || ""} ${profile?.last_name || ""}`.toUpperCase().trim() || "NOM PRÉNOM",
          title: portecv.title || "",
          tagline: portecv.summary || "",
          isFreelance: false,
          roles: [],
          searchTypes: [],
          projectsCount: experiences.length,
          skillsCount: skills.length,
          photoUrl,
          description: portecv.summary || "",
          organizationLogo,
          organizationName,
        },
        video: {
          url: "",
          transcript: "",
          title: "Ma Présentation en Vidéo",
          subtitle: "Découvrez mon parcours",
        },
        languages: languages.map(lang => ({
          code: lang.name.slice(0, 2).toLowerCase(),
          name: lang.name,
          flag: getFlagForLanguage(lang.name),
          level: lang.level,
          audioUrl: "",
          audioTranscript: "",
          isNative: lang.level.toLowerCase().includes("natif") || lang.level.toLowerCase().includes("native"),
        })),
        digitalSkills: {
          officeSuite,
          managementTools: [],
        },
        experiences: experiences.map(exp => ({
          company: exp.company,
          position: exp.position,
          period: formatPeriod(exp.start_date, exp.end_date),
          result: exp.description || "",
          skills: [],
          imageUrl: "",
          description: exp.description,
        })),
        documents: [],
        appointment: {
          title: "Prêt à Me Rencontrer ?",
          calendlyUrl: "",
          notificationEmail: "",
        },
        footer: {
          email: "",
          phone: "",
          location: "",
          linkedinUrl: "",
          whatsappUrl: "",
          description: "",
        },
      };

      setPreviewData(preview);
    } catch (error) {
      console.error("Error fetching PorteCV:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger le PorteCV",
        variant: "destructive",
      });
      navigate("/student/dashboard");
    } finally {
      setLoading(false);
    }
  };

  // Fonctions utilitaires
  const getFlagForLanguage = (language: string): string => {
    const flags: Record<string, string> = {
      "Français": "🇫🇷",
      "Anglais": "🇬🇧",
      "Espagnol": "🇪🇸",
      "Portugais": "🇵🇹",
      "Allemand": "🇩🇪",
      "Chinois": "🇨🇳",
      "Arabe": "🇸🇦",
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
      "beginner": 40,
      "intermediate": 60,
      "advanced": 80,
      "expert": 95,
    };
    return levels[level || "intermediate"] || 60;
  };

  const handleShare = () => setShareDialogOpen(true);
  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    toast({ title: tx("Lien copié", "Link copied"), description: tx("Le lien de votre PorteCV a été copié", "Your PorteCV link has been copied") });
  };

  // Génération PDF avec html2canvas + jspdf
  const handleDownloadPDF = async () => {
    const el = document.getElementById("portecv-preview-root");
    if (!el) {
      toast({ title: "Erreur", description: "Contenu introuvable", variant: "destructive" });
      return;
    }
    toast({ title: tx("Génération du PDF…", "Generating PDF…") });
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");
      const canvas = await html2canvas(el, { scale: 2, useCORS: true, logging: false });
      const pdf = new jsPDF("p", "mm", "a4");
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, w, h);
      pdf.save(`${previewData?.hero.name || "portecv"}.pdf`);
    } catch (e) {
      console.error(e);
      toast({ title: "Erreur PDF", description: "Impossible de générer le PDF", variant: "destructive" });
    }
  };

  // Partage social avec encodeURIComponent
  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(publicUrl);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank");
  };
  const shareOnTwitter = () => {
    const url = encodeURIComponent(publicUrl);
    const text = encodeURIComponent("Découvrez mon PorteCV certifié");
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank");
  };

  const handlePublish = async () => {
    if (!portecvInfo) return;
    try {
      await supabase
        .from("portecv")
        .update({ is_public: true, status: "published" })
        .eq("id", portecvInfo.id);
      toast({ title: tx("PorteCV publié", "PorteCV published"), description: tx("Votre PorteCV est maintenant visible publiquement", "Your PorteCV is now public") });
      fetchPorteCVData();
    } catch (error) {
      console.error("Error publishing:", error);
      toast({ title: "Erreur", description: "Impossible de publier le PorteCV", variant: "destructive" });
    }
  };

  // Score profil cohérent (utilisé dans le badge)
  const profileScore = previewData ? getProfileScore({
    completion: portecvInfo?.completion_percentage,
    certifications: 0,
    proofs: previewData.documents?.length,
    experiences: previewData.experiences?.length,
    languages: previewData.languages?.length,
  }) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3" role="status">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mx-auto" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">{tx("Chargement de votre PorteCV…", "Loading your PorteCV…")}</p>
        </div>
      </div>
    );
  }

  if (!previewData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="p-6 text-center max-w-md">
          <p className="text-muted-foreground mb-4">{tx("Ce PorteCV est introuvable.", "This PorteCV could not be found.")}</p>
          <Button onClick={() => navigate("/student/dashboard")}>{tx("Retour au tableau de bord", "Back to dashboard")}</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Barre d'actions collante */}
      <div className="sticky top-0 z-50 border-b bg-background">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/student/dashboard")}
              className="gap-2 min-h-11 min-w-11 sm:min-h-0 sm:min-w-0"
              aria-label={tx("Retour", "Back")}
            >
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">{tx("Retour", "Back")}</span>
            </Button>

            <div className="flex min-w-0 items-center gap-2">
              {portecvInfo?.is_public ? (
                <Badge variant="secondary" className="gap-1">
                  <Globe className="w-3 h-3" aria-hidden="true" /> {tx("Publié", "Published")}
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <Lock className="w-3 h-3" aria-hidden="true" /> {tx("Brouillon", "Draft")}
                </Badge>
              )}
              <Badge variant="outline" className="hidden tabular-nums sm:inline-flex">
                {tx(`Profil ${profileScore} %`, `Profile ${profileScore}%`)}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              {isOwner && (
                <>
                  {portecvInfo?.is_public && (
                    <Button
                      onClick={handleShare}
                      variant="outline"
                      size="sm"
                      className="gap-2 min-h-11 min-w-11 sm:min-h-0 sm:min-w-0"
                      aria-label={tx("Partager", "Share")}
                    >
                      <Share2 className="w-4 h-4" /> <span className="hidden sm:inline">{tx("Partager", "Share")}</span>
                    </Button>
                  )}
                  <Button
                    onClick={() => navigate(`/portecv/edit/${id}`)}
                    variant={portecvInfo?.is_public ? "default" : "outline"}
                    size="sm"
                    className="gap-2 min-h-11 min-w-11 sm:min-h-0 sm:min-w-0"
                    aria-label={tx("Modifier", "Edit")}
                  >
                    <Edit className="w-4 h-4" /> <span className="hidden sm:inline">{tx("Modifier", "Edit")}</span>
                  </Button>
                  {!portecvInfo?.is_public && (
                    <Button onClick={handlePublish} size="sm" className="gap-2 min-h-11 sm:min-h-0">
                      <Send className="w-4 h-4" /> {tx("Publier", "Publish")}
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Aperçu */}
      <div className="container mx-auto px-2 md:px-4 py-4 md:py-8">
        <div
          id="portecv-preview-root"
          className="bg-white rounded-lg overflow-hidden border"
        >
          <LivePreviewPanel data={previewData} />
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{tx("Partager votre PorteCV", "Share your PorteCV")}</DialogTitle>
            <DialogDescription>{tx("Envoyez ce lien aux recruteurs et aux entreprises", "Send this link to recruiters and companies")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-md border bg-muted/50 p-2">
              <input
                type="text"
                value={publicUrl}
                readOnly
                aria-label={tx("Lien public du PorteCV", "PorteCV public link")}
                className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none"
              />
              <Button size="sm" onClick={handleCopyLink} className="shrink-0 gap-2">
                <Copy className="w-4 h-4" /> {tx("Copier", "Copy")}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={shareOnLinkedIn} className="gap-2">
                <Linkedin className="w-4 h-4" /> LinkedIn
              </Button>
              <Button variant="outline" onClick={shareOnTwitter} className="gap-2">
                <Twitter className="w-4 h-4" /> X
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => window.open(publicUrl, "_blank")}>
                <ExternalLink className="w-4 h-4" /> {tx("Ouvrir", "Open")}
              </Button>
              <Button variant="outline" className="gap-2" onClick={handleDownloadPDF}>
                <Download className="w-4 h-4" /> {tx("Télécharger le PDF", "Download PDF")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PortecvPreview;