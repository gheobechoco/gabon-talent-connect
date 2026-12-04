import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { supabase } from "@/integrations/supabase/client";
import { mockJobs, type MockJob } from "@/data/mockJobs";
import { db } from "@/lib/db";
import { useTx } from "@/contexts/LanguageContext";
import { formatSalary, timeAgo, whatsappShareUrl } from "@/lib/jobs";
import { SITE_URL } from "@/lib/seo";
import { BadgeCheck, MessageCircle } from "lucide-react";

import { 
  ArrowLeft, 
  Share2, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  CheckCircle2,
  Edit,
  Trash2,
  Send,
  Heart,
  Users,
  Loader2,
  Clock,
  CircleDollarSign
} from "lucide-react";

// Type pour les offres de la base de données
interface DbJob {
  id: string;
  title: string;
  description: string;
  location: string;
  contract_type: string;
  salary_min: number | null;
  salary_max: number | null;
  experience_required: string;
  skills_required: string[];
  created_at: string;
  company_id: string;
  companies?: {
    name: string;
    logo_url: string | null;
  };
}

type JobData = MockJob | DbJob;

const JobDetail = () => {
  const navigate = useNavigate();
  const { jobId } = useParams<{ jobId: string }>();
  const { toast } = useToast();
  const { user, primaryRole } = useAuth();
  const { isSaved, toggleSave } = useFavorites();
  const [isApplying, setIsApplying] = useState(false);
  const [job, setJob] = useState<JobData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRecruiterOwner, setIsRecruiterOwner] = useState(false);
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [pubStats, setPubStats] = useState<{ applicants: number; last_activity_at: string | null; company_verified: boolean } | null>(null);
  const tx = useTx();

  // Charger l'offre
  useEffect(() => {
    if (!jobId) return;

    const loadJob = async () => {
      setLoading(true);
      // 1. Chercher dans les mockJobs
      const mockJob = mockJobs.find(j => j.id === jobId);
      if (mockJob) {
        setJob(mockJob);
        setMatchScore(mockJob.score);
        setLoading(false);
        return;
      }

      // 2. Chercher dans Supabase
      try {
        const { data, error } = await supabase
          .from("job_postings")
          .select(`
            *,
            companies (name, logo_url)
          `)
          .eq("id", jobId)
          .single();

        if (error) throw error;
        setJob(data);
        // Statistiques publiques réelles (pas de score inventé)
        const { data: st } = await db.rpc("job_public_stats", { _job_ids: [jobId] });
        setPubStats((st as { applicants: number; last_activity_at: string | null; company_verified: boolean }[] | null)?.[0] ?? null);
      } catch (error) {
        console.error("Erreur chargement offre:", error);
        toast({
          title: "Offre introuvable",
          description: "Cette annonce n'existe pas ou a été supprimée",
          variant: "destructive",
        });
        navigate("/jobs");
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [jobId, navigate, toast]);

  // Vérifier si l'utilisateur est le propriétaire de l'offre
  useEffect(() => {
    if (!user || !job || !("company_id" in job)) {
      setIsRecruiterOwner(false);
      return;
    }
    const checkOwnership = async () => {
      const { data: recruiter } = await supabase
        .from("company_recruiters")
        .select("company_id")
        .eq("user_id", user.id)
        .eq("company_id", (job as DbJob).company_id)
        .maybeSingle();
      setIsRecruiterOwner(!!recruiter);
    };
    checkOwnership();
  }, [user, job]);

  const isStudent = primaryRole === "student";

  const handleApply = () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour postuler à cette offre",
        variant: "destructive",
      });
      navigate(`/auth?redirect=/jobs/${jobId}/apply`);
      return;
    }

    if (!isStudent) {
      toast({
        title: "Action non autorisée",
        description: "Seuls les étudiants peuvent postuler aux offres",
        variant: "destructive",
      });
      return;
    }

    navigate(`/jobs/${jobId}/apply`);
  };

  const handleEdit = () => {
    if (!isRecruiterOwner) {
      toast({
        title: "Action non autorisée",
        description: "Vous n'êtes pas autorisé à modifier cette offre",
        variant: "destructive",
      });
      return;
    }
    navigate(`/recruiter/edit-job/${jobId}`);
  };

  const handleDelete = async () => {
    if (!isRecruiterOwner) {
      toast({
        title: "Action non autorisée",
        description: "Vous n'êtes pas autorisé à supprimer cette offre",
        variant: "destructive",
      });
      return;
    }

    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette offre ?")) {
      try {
        const { error } = await supabase
          .from("job_postings")
          .delete()
          .eq("id", jobId);
        if (error) throw error;
        toast({ title: "Offre supprimée", description: "L'offre a été supprimée avec succès" });
        navigate("/jobs");
      } catch (error) {
        console.error(error);
        toast({
          title: "Erreur",
          description: "Impossible de supprimer l'offre",
          variant: "destructive",
        });
      }
    }
  };

  const handleViewApplications = () => {
    navigate(`/recruiter/applications?job=${jobId}`);
  };

  const handleSave = () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour sauvegarder cette offre",
        variant: "destructive",
      });
      navigate(`/auth?redirect=/jobs/${jobId}`);
      return;
    }

    const jobTitle = job ? (job as MockJob).title || (job as DbJob).title : "";
    const companyName = job ? (job as MockJob).company || (job as DbJob).companies?.name || "" : "";
    const location = job ? (job as MockJob).location || (job as DbJob).location || "" : "";
    const contractType = job ? (job as MockJob).contract_type || (job as DbJob).contract_type || "" : "";
    const salary = job ? (job as MockJob).salary || 
      ((job as DbJob).salary_min && (job as DbJob).salary_max 
        ? `${(job as DbJob).salary_min} - ${(job as DbJob).salary_max} FCFA` 
        : "") : "";

    toggleSave(jobId!, { title: jobTitle, company: companyName, location, contractType, salary });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Lien copié !", description: "Le lien de l'offre a été copié dans le presse-papier" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!job) return null;

  // Helper pour extraire les infos communes
  const isMock = "company" in job;
  const title = isMock ? job.title : (job as DbJob).title;
  const companyName = isMock ? (job as MockJob).company : (job as DbJob).companies?.name || "Entreprise";
  const location = isMock ? (job as MockJob).location : (job as DbJob).location || "Non spécifiée";
  const contractType = isMock ? (job as MockJob).contract_type : (job as DbJob).contract_type || "Non spécifié";
  const salary = isMock 
    ? (job as MockJob).salary 
    : formatSalary((job as DbJob).salary_min, (job as DbJob).salary_max, (job as DbJob & { salary_period?: string }).salary_period, tx) ?? tx("Salaire non communiqué", "Salary not disclosed");
  const skills = isMock ? (job as MockJob).skills : (job as DbJob).skills_required || [];
  const description = isMock ? (job as MockJob).description : (job as DbJob).description || "";
  const missions = isMock ? (job as MockJob).missions : [];
  const profile = isMock ? (job as MockJob).profile : [];
  const benefits = isMock ? (job as MockJob).benefits : [];


  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
          
          <span className="text-xs font-bold uppercase tracking-wider text-accent">
            Détails de l'offre
          </span>
          
          <button 
            onClick={handleShare}
            className="p-2 hover:bg-muted rounded-full transition-colors"
            title="Partager"
          >
            <Share2 className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Company icon */}
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center">
              {isMock && (job as MockJob).logo ? (
                <img src={(job as MockJob).logo} alt={companyName} className="w-12 h-12 object-contain" />
              ) : (
                <Briefcase className="w-8 h-8 text-accent" />
              )}
            </div>
          </div>

          {/* Status */}
          <div className="text-center mb-1">
            <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">
              ACTIVE
            </Badge>
          </div>

          <h1 className="text-2xl font-bold text-center text-foreground mb-1">
            {title}
          </h1>

          {/* Tags */}
          <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
            <Badge variant="outline" className="gap-1 text-xs">
              <Briefcase className="w-3 h-3" /> {contractType}
            </Badge>
            <Badge variant="outline" className="gap-1 text-xs">
              <MapPin className="w-3 h-3" /> {location}
            </Badge>
            {salary && (
              <Badge className="bg-accent/10 text-accent border-accent/30 gap-1 text-xs">
                <DollarSign className="w-3 h-3" /> {salary}
              </Badge>
            )}
          </div>

          {/* Stats bar */}
          {!isMock && pubStats && (
            <Card className="mt-6 rounded-xl p-4">
              <div className="grid grid-cols-3 divide-x text-center">
                <div>
                  <p className="text-lg font-semibold tabular-nums">{pubStats.applicants}</p>
                  <p className="text-xs text-muted-foreground">{tx("Candidatures", "Applications")}</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">{pubStats.last_activity_at ? timeAgo(pubStats.last_activity_at, tx) : "—"}</p>
                  <p className="text-xs text-muted-foreground">{tx("Activité du recruteur", "Recruiter activity")}</p>
                </div>
                <div>
                  <p className={`flex items-center justify-center gap-1 text-lg font-semibold ${pubStats.company_verified ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>
                    <BadgeCheck className="h-5 w-5" />{pubStats.company_verified ? tx("Oui", "Yes") : tx("Non", "No")}
                  </p>
                  <p className="text-xs text-muted-foreground">{tx("Entreprise vérifiée", "Verified company")}</p>
                </div>
              </div>
            </Card>
          )}
          {!isMock && (
            <div className="mt-3 flex justify-center">
              <Button asChild size="sm" variant="outline">
                <a href={whatsappShareUrl(`${title} — ${companyName}`, `${SITE_URL}/jobs/${jobId}`)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-1.5 h-4 w-4" />{tx("Partager sur WhatsApp", "Share on WhatsApp")}
                </a>
              </Button>
            </div>
          )}

          {/* Score (visible seulement pour les étudiants) */}
          {isStudent && matchScore && (
            <Card className="mt-4 p-4 rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-foreground">Score de Compatibilité</span>
                <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">
                  {matchScore}% • Excellent Match
                </Badge>
              </div>
              <div className="flex items-start gap-4">
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                    <path 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                      fill="none" 
                      stroke="#e2e8f0" 
                      strokeWidth="3" 
                    />
                    <path 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                      fill="none" 
                      stroke="#f59e0b" 
                      strokeWidth="3" 
                      strokeDasharray={`${matchScore}, 100`} 
                      strokeDashoffset="25"
                      strokeLinecap="round" 
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-amber-600">
                    {matchScore}%
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    Vos compétences correspondent presque parfaitement aux exigences de l'offre.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <p className="text-xs font-medium text-emerald-600">
                      PROFIL CERTIFIÉ PORTECV
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Missions */}
          <div className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent mb-3 flex items-center gap-1">
              <span className="w-1 h-4 bg-accent rounded-full" /> Missions
            </h2>
            {missions.length > 0 ? (
              <ul className="space-y-2">
                {missions.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground mt-1.5 shrink-0" />
                    {m}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>

          {/* Profil recherché */}
          <div className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent mb-3 flex items-center gap-1">
              <span className="w-1 h-4 bg-accent rounded-full" /> Profil recherché
            </h2>
            {profile.length > 0 ? (
              <ul className="space-y-2">
                {profile.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground mt-1.5 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                {(job as DbJob).experience_required || "Non spécifié"}
              </p>
            )}
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                Compétences requises
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <Badge key={s} variant="outline" className="text-sm">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Avantages */}
          {benefits.length > 0 && (
            <Card className="mt-6 p-4 rounded-xl bg-muted/30">
              <h3 className="font-semibold text-foreground mb-3">Avantages</h3>
              <div className="grid grid-cols-1 gap-3">
                {benefits.map((b, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-accent" />
                    </div>
                    <p className="text-sm text-foreground">{b}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Company */}
          <Card className="mt-4 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground font-semibold">Entreprise</p>
                <p className="font-semibold text-foreground">{companyName}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </main>

      {/* Sticky CTA - Version Recruteur */}
      {isRecruiterOwner ? (
        <div className="sticky bottom-0 bg-card border-t border-border p-4">
          <div className="container mx-auto max-w-2xl flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1 gap-2"
              onClick={handleEdit}
            >
              <Edit className="w-4 h-4" />
              Modifier
            </Button>
            <Button 
              variant="destructive" 
              className="flex-1 gap-2"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4" />
              Supprimer
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 gap-2"
              onClick={handleViewApplications}
            >
              <Users className="w-4 h-4" />
              Candidatures
            </Button>
          </div>
        </div>
      ) : (
        /* Sticky CTA - Version Étudiant/Visiteur */
        <div className="sticky bottom-0 bg-card border-t border-border p-4">
          <div className="container mx-auto max-w-2xl flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={() => navigate(-1)}
            >
              Retour
            </Button>
            
            {isStudent ? (
              <Button 
                className="flex-[2] bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                onClick={handleApply}
                disabled={isApplying}
              >
                <Send className="w-4 h-4" />
                {isApplying ? "Envoi en cours..." : "Postuler 🚀"}
              </Button>
            ) : (
              <Button 
                className="flex-[2] bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={() => navigate(`/auth?redirect=/jobs/${jobId}/apply`)}
              >
                Se connecter pour postuler
              </Button>
            )}
            
            <Button 
              variant="outline" 
              size="icon" 
              className="shrink-0"
              onClick={handleSave}
              title={isSaved(jobId!) ? "Retirer des favoris" : "Sauvegarder"}
            >
              <Heart className={`w-5 h-5 ${isSaved(jobId!) ? "fill-accent text-accent" : ""}`} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;