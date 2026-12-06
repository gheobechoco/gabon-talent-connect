import { Link, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { supabase } from "@/integrations/supabase/client";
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
  Banknote,
  Edit,
  Trash2,
  Send,
  Heart,
  Users,
  Loader2,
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
  status?: string | null;
  created_at: string;
  company_id: string;
  companies?: {
    name: string;
    logo_url: string | null;
  };
}

type JobData = DbJob;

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
  const [pubStats, setPubStats] = useState<{ applicants: number; last_activity_at: string | null; company_verified: boolean } | null>(null);
  const tx = useTx();

  // Charger l'offre
  useEffect(() => {
    if (!jobId) return;

    const loadJob = async () => {
      setLoading(true);
      // Seules les offres réelles de la base sont affichées (pas d'offre de démonstration)
      try {
        const { data, error } = await supabase
          .from("job_postings")
          .select(`
            *,
            companies (name, logo_url)
          `)
          .eq("id", jobId)
          .maybeSingle();

        if (error) throw error;
        setJob((data as DbJob | null) ?? null);
        if (data) {
          // Statistiques publiques réelles (pas de score inventé)
          const { data: st } = await db.rpc("job_public_stats", { _job_ids: [jobId] });
          setPubStats((st as { applicants: number; last_activity_at: string | null; company_verified: boolean }[] | null)?.[0] ?? null);
        }
      } catch (error) {
        console.error("Erreur chargement offre:", error);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [jobId]);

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

    const jobTitle = job?.title ?? "";
    const companyName = job?.companies?.name ?? "";
    const location = job?.location ?? "";
    const contractType = job?.contract_type ?? "";
    const salary = job?.salary_min && job?.salary_max ? `${job.salary_min} - ${job.salary_max} FCFA` : "";

    toggleSave(jobId!, { title: jobTitle, company: companyName, location, contractType, salary });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: tx("Lien copié", "Link copied"), description: tx("Le lien de l'offre est dans le presse-papier.", "The job link is in your clipboard.") });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} />
        </main>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 max-w-2xl text-center">
          <Briefcase className="mx-auto mb-3 h-5 w-5 text-muted-foreground" />
          <h1 className="font-sans text-2xl font-semibold text-foreground">{tx("Offre introuvable", "Job not found")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {tx("Cette annonce n'existe pas, a expiré ou a été supprimée.", "This listing does not exist, has expired or was removed.")}
          </p>
          <Button asChild size="sm" className="mt-6">
            <Link to="/jobs">{tx("Voir les offres", "See all jobs")}</Link>
          </Button>
        </main>
      </div>
    );
  }

  const title = job.title;
  const companyName = job.companies?.name || tx("Entreprise", "Company");
  const location = job.location || tx("Non spécifiée", "Not specified");
  const contractType = job.contract_type || tx("Non spécifié", "Not specified");
  const salary = formatSalary(job.salary_min, job.salary_max, (job as DbJob & { salary_period?: string }).salary_period, tx) ?? tx("Salaire non communiqué", "Salary not disclosed");
  const skills = job.skills_required || [];
  const description = job.description || "";
  const status = job.status ?? "active";


  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="-ml-2 flex min-h-11 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {tx("Retour", "Back")}
          </button>

          <button
            onClick={handleShare}
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-muted transition-colors"
            aria-label={tx("Copier le lien de l'offre", "Copy job link")}
          >
            <Share2 className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div>
          {/* Company icon */}
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-lg border bg-muted/40 flex items-center justify-center">
              {job.companies?.logo_url ? (
                <img src={job.companies.logo_url} alt={companyName} className="w-12 h-12 object-contain" />
              ) : (
                <Briefcase className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Status */}
          {status === "active" && (
            <div className="text-center mb-1">
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border-0 text-xs font-medium">
                {tx("Offre active", "Open")}
              </Badge>
            </div>
          )}

          <h1 className="font-sans text-2xl font-semibold text-center text-foreground mb-1">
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
              <Badge variant="outline" className="gap-1 text-xs tabular-nums">
                <Banknote className="w-3 h-3" /> {salary}
              </Badge>
            )}
          </div>

          {/* Stats bar */}
          {pubStats && (
            <Card className="mt-6 p-4">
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
            <div className="mt-3 flex justify-center">
              <Button asChild size="sm" variant="outline">
                <a href={whatsappShareUrl(`${title} — ${companyName}`, `${SITE_URL}/jobs/${jobId}`)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-1.5 h-4 w-4" />{tx("Partager sur WhatsApp", "Share on WhatsApp")}
                </a>
              </Button>
            </div>

          {/* Missions */}
          <div className="mt-6">
            <h2 className="text-base font-semibold text-foreground mb-3">
              {tx("Missions", "Duties")}
            </h2>
            <p className="text-sm text-muted-foreground whitespace-pre-line">{description}</p>
          </div>

          {/* Profil recherché */}
          <div className="mt-6">
            <h2 className="text-base font-semibold text-foreground mb-3">
              {tx("Profil recherché", "Profile wanted")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {job.experience_required || tx("Non spécifié", "Not specified")}
            </p>
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-foreground mb-2">
                {tx("Compétences requises", "Required skills")}
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <Badge key={s} variant="outline" className="text-sm">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Company */}
          <Card className="mt-4 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{tx("Entreprise", "Company")}</p>
                <p className="font-semibold text-foreground">{companyName}</p>
              </div>
            </div>
          </Card>
        </div>
      </main>

      {/* Barre d'actions collante, au-dessus de la barre d'onglets mobile */}
      {isRecruiterOwner ? (
        <div className="sticky bottom-[var(--tabbar-h,0px)] z-30 bg-card border-t border-border p-3 sm:p-4">
          <div className="container mx-auto max-w-2xl flex gap-2 sm:gap-3 px-0">
            <Button variant="outline" className="flex-1 min-h-11 sm:min-h-0" onClick={handleEdit}>
              <Edit className="mr-1.5 h-4 w-4" />
              {tx("Modifier", "Edit")}
            </Button>
            <Button variant="outline" className="flex-1 min-h-11 sm:min-h-0" onClick={handleViewApplications}>
              <Users className="mr-1.5 h-4 w-4" />
              {tx("Candidatures", "Applications")}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0 text-destructive hover:text-destructive sm:h-9 sm:w-9"
              onClick={handleDelete}
              aria-label={tx("Supprimer l'offre", "Delete job")}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="sticky bottom-[var(--tabbar-h,0px)] z-30 bg-card border-t border-border p-3 sm:p-4">
          <div className="container mx-auto max-w-2xl flex gap-2 sm:gap-3 px-0">
            {isStudent ? (
              <Button className="flex-1 min-h-11 sm:min-h-0" size="lg" onClick={handleApply} disabled={isApplying}>
                {isApplying ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
                {tx("Postuler", "Apply")}
              </Button>
            ) : (
              <Button className="flex-1 min-h-11 sm:min-h-0" size="lg" onClick={() => navigate(`/auth?redirect=/jobs/${jobId}/apply`)}>
                {tx("Se connecter pour postuler", "Sign in to apply")}
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0 sm:h-10 sm:w-10"
              onClick={handleSave}
              aria-label={isSaved(jobId!) ? tx("Retirer des favoris", "Remove from saved") : tx("Sauvegarder l'offre", "Save job")}
              aria-pressed={isSaved(jobId!)}
            >
              <Heart className={`h-4 w-4 ${isSaved(jobId!) ? "fill-current text-primary" : ""}`} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
