import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";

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
  Users
} from "lucide-react";

// Données mockées de l'offre
const mockJob = {
  id: "job-123",
  title: "Développeur Fullstack Junior",
  company: "Agence Digitale Leader au Gabon",
  location: "Libreville, Gabon",
  contractType: "CDI",
  salary: "400-600k FCFA",
  status: "ACTIVE",
  score: 92,
  stats: { talents: 142, candidatures: 15, vues: "2.4k" },
  missions: [
    "Conception et développement de nouvelles fonctionnalités",
    "Optimisation des performances front-end et back-end",
    "Collaboration avec l'équipe UI/UX Design",
    "Maintenance corrective et évolutive des applications",
  ],
  profilRecherche: "Nous recherchons un passionné (H/F) avec une première expérience (stage significatif ou alternance) sur des technos modernes. Vous êtes curieux...",
  skills: ["React.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Git & GitHub"],
  avantages: [
    { label: "Gratification", desc: "Selon profil" },
    { label: "Transport", desc: "Navette interne" },
  ],
  postedBy: "recruiter-789",
};

const JobDetail = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { toast } = useToast();
  const { user, primaryRole } = useAuth();
  const { isSaved, toggleSave } = useFavorites();
  const [isApplying, setIsApplying] = useState(false);

  // Vérifier si l'utilisateur est le recruteur qui a posté cette offre
  const isRecruiterOwner = primaryRole === "recruiter" && user?.id === mockJob.postedBy;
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

    // Rediriger vers la page de candidature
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
        // Simuler la suppression
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        toast({
          title: "Offre supprimée",
          description: "L'offre a été supprimée avec succès",
        });
        
        navigate("/jobs");
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer l'offre",
          variant: "destructive",
        });
      }
    }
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

    // Sauvegarder les détails de l'offre en plus de l'ID
    toggleSave(jobId!, {
      title: mockJob.title,
      company: mockJob.company,
      location: mockJob.location,
      contractType: mockJob.contractType,
      salary: mockJob.salary
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Lien copié !",
      description: "Le lien de l'offre a été copié dans le presse-papier",
    });
  };

  const handleViewApplications = () => {
    navigate(`/recruiter/applications?job=${jobId}`);
  };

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
              <Briefcase className="w-8 h-8 text-accent" />
            </div>
          </div>

          {/* Status */}
          <div className="text-center mb-1">
            <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">
              {mockJob.status}
            </Badge>
          </div>

          <h1 className="text-2xl font-bold text-center text-foreground mb-1">
            {mockJob.title}
          </h1>

          {/* Tags */}
          <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
            <Badge variant="outline" className="gap-1 text-xs">
              <Briefcase className="w-3 h-3" /> {mockJob.contractType}
            </Badge>
            <Badge variant="outline" className="gap-1 text-xs">
              <MapPin className="w-3 h-3" /> {mockJob.location}
            </Badge>
            <Badge className="bg-accent/10 text-accent border-accent/30 gap-1 text-xs">
              <DollarSign className="w-3 h-3" /> {mockJob.salary}
            </Badge>
          </div>

          {/* Stats bar */}
          <Card className="mt-6 bg-primary text-primary-foreground rounded-xl p-4 shadow-md">
            <div className="grid grid-cols-3 divide-x divide-primary-foreground/30 text-center">
              <div>
                <p className="text-xl font-bold">{mockJob.stats.talents}</p>
                <p className="text-[10px] uppercase tracking-wider opacity-80">Talents notifiés</p>
              </div>
              <div>
                <p className="text-xl font-bold">{mockJob.stats.candidatures}</p>
                <p className="text-[10px] uppercase tracking-wider opacity-80">Candidatures</p>
              </div>
              <div>
                <p className="text-xl font-bold">{mockJob.stats.vues}</p>
                <p className="text-[10px] uppercase tracking-wider opacity-80">Vues</p>
              </div>
            </div>
          </Card>

          {/* Score (visible seulement pour les étudiants) */}
          {isStudent && (
            <Card className="mt-4 p-4 rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-foreground">Score de Compatibilité</span>
                <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">
                  {mockJob.score}% • Excellent Match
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
                      strokeDasharray={`${mockJob.score}, 100`} 
                      strokeDashoffset="25"
                      strokeLinecap="round" 
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-amber-600">
                    {mockJob.score}%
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
            <p className="text-sm text-muted-foreground mb-3">
              En tant que {mockJob.title}, vous intégrerez notre équipe technique pour participer 
              à l'évolution de nos plateformes numériques.
            </p>
            <ul className="space-y-2">
              {mockJob.missions.map((m, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground mt-1.5 shrink-0" />
                  {m}
                </li>
              ))}
            </ul>
          </div>

          {/* Profil */}
          <div className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent mb-3 flex items-center gap-1">
              <span className="w-1 h-4 bg-accent rounded-full" /> Profil recherché
            </h2>
            <p className="text-sm text-muted-foreground">{mockJob.profilRecherche}</p>
          </div>

          {/* Skills */}
          <div className="mt-4">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
              Compétences requises
            </p>
            <div className="flex flex-wrap gap-2">
              {mockJob.skills.map((s) => (
                <Badge key={s} variant="outline" className="text-sm">{s}</Badge>
              ))}
            </div>
          </div>

          {/* Avantages */}
          <Card className="mt-6 p-4 rounded-xl bg-muted/30">
            <h3 className="font-semibold text-foreground mb-3">Avantages</h3>
            <div className="grid grid-cols-2 gap-3">
              {mockJob.avantages.map((a) => (
                <div key={a.label} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{a.label}</p>
                    <p className="text-xs text-muted-foreground">{a.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Company */}
          <Card className="mt-4 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground font-semibold">Entreprise</p>
                <p className="font-semibold text-foreground">{mockJob.company}</p>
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
              className="flex-1 rounded-xl font-semibold gap-2"
              onClick={handleEdit}
            >
              <Edit className="w-4 h-4" />
              Modifier
            </Button>
            <Button 
              variant="destructive" 
              className="flex-1 rounded-xl font-semibold gap-2"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4" />
              Supprimer
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 rounded-xl font-semibold gap-2"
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
              className="flex-1 rounded-xl font-semibold" 
              onClick={() => navigate(-1)}
            >
              Retour
            </Button>
            
            {isStudent ? (
              <Button 
                className="flex-[2] bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold gap-2"
                onClick={handleApply}
                disabled={isApplying}
              >
                <Send className="w-4 h-4" />
                {isApplying ? "Envoi en cours..." : "Postuler 🚀"}
              </Button>
            ) : (
              <Button 
                className="flex-[2] bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold"
                onClick={() => navigate(`/auth?redirect=/jobs/${jobId}/apply`)}
              >
                Se connecter pour postuler
              </Button>
            )}
            
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-xl shrink-0"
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