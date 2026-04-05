import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Briefcase, 
  MapPin, 
  Calendar, 
  Eye, 
  CheckCircle2, 
  Clock, 
  XCircle,
  AlertCircle,
  FileText,
  Download,
  MessageSquare,
  Send
} from "lucide-react";

// Données mockées des candidatures
const mockApplications = [
  {
    id: "app-1",
    jobId: "job-123",
    jobTitle: "Développeur Fullstack Junior",
    company: "Agence Digitale Leader",
    location: "Libreville",
    appliedDate: "2026-02-25",
    status: "pending",
    statusLabel: "En attente",
    statusColor: "bg-yellow-100 text-yellow-700",
    score: 92,
    viewed: true,
    coverLetter: true,
    nextStep: null,
  },
  {
    id: "app-2",
    jobId: "job-456",
    jobTitle: "Assistant Marketing Digital",
    company: "SUP DE COM",
    location: "Port-Gentil",
    appliedDate: "2026-02-23",
    status: "reviewed",
    statusLabel: "Examinée",
    statusColor: "bg-blue-100 text-blue-700",
    score: 88,
    viewed: true,
    coverLetter: true,
    nextStep: "Entretien à prévoir",
  },
  {
    id: "app-3",
    jobId: "job-789",
    jobTitle: "Stagiaire Développeur Web",
    company: "TechInnov Gabon",
    location: "Libreville",
    appliedDate: "2026-02-20",
    status: "interview",
    statusLabel: "Entretien",
    statusColor: "bg-purple-100 text-purple-700",
    score: 95,
    viewed: true,
    coverLetter: true,
    nextStep: "Entretien le 05/03/2026 à 14h30",
    interviewDate: "2026-03-05T14:30:00",
  },
  {
    id: "app-4",
    jobId: "job-101",
    jobTitle: "Commercial B2B",
    company: "OGLOW Petroleum",
    location: "Port-Gentil",
    appliedDate: "2026-02-15",
    status: "rejected",
    statusLabel: "Refusée",
    statusColor: "bg-red-100 text-red-700",
    score: 65,
    viewed: true,
    coverLetter: false,
    nextStep: null,
  },
  {
    id: "app-5",
    jobId: "job-112",
    jobTitle: "Chargé de Recrutement",
    company: "Cabinet RH Conseil",
    location: "Libreville",
    appliedDate: "2026-02-10",
    status: "accepted",
    statusLabel: "Acceptée",
    statusColor: "bg-green-100 text-green-700",
    score: 90,
    viewed: true,
    coverLetter: true,
    nextStep: "Offre d'emploi reçue",
  },
];

const statusIcons = {
  pending: Clock,
  reviewed: Eye,
  interview: MessageSquare,
  accepted: CheckCircle2,
  rejected: XCircle,
};

const Applications = () => {
  const [applications, setApplications] = useState(mockApplications);
  const { toast } = useToast();

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === "pending").length,
    interview: applications.filter(a => a.status === "interview").length,
    accepted: applications.filter(a => a.status === "accepted").length,
  };

  const handleConfirmInterview = (appId: string) => {
    toast({
      title: "Entretien confirmé",
      description: "Vous avez confirmé votre participation à l'entretien.",
    });
    // Ici vous pouvez appeler une API pour mettre à jour le statut
  };

  const handleDownloadContract = (appId: string) => {
    toast({
      title: "Téléchargement du contrat",
      description: "Le contrat est en cours de téléchargement.",
    });
    // Simuler un téléchargement de fichier
    const link = document.createElement('a');
    link.href = '#'; // À remplacer par l'URL réelle du contrat
    link.download = 'contrat.pdf';
    link.click();
  };

  const handleViewCoverLetter = (appId: string) => {
    toast({
      title: "Lettre de motivation",
      description: "Affichage de la lettre de motivation (fonctionnalité à venir).",
    });
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      <section className="gradient-hero py-12">
        <div className="container mx-auto px-4 text-center">
          <Badge className="bg-accent/20 text-accent-foreground border-0 mb-4">
            Tableau de bord
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
            Mes candidatures
          </h1>
          <p className="text-primary-foreground/90">
            Suivez l'évolution de vos candidatures en temps réel
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">En attente</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.interview}</p>
            <p className="text-xs text-muted-foreground">Entretiens</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
            <p className="text-xs text-muted-foreground">Acceptées</p>
          </Card>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <Tabs defaultValue="all" className="mb-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">Toutes</TabsTrigger>
              <TabsTrigger value="pending">En attente</TabsTrigger>
              <TabsTrigger value="interview">Entretien</TabsTrigger>
              <TabsTrigger value="accepted">Acceptées</TabsTrigger>
              <TabsTrigger value="rejected">Refusées</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6 space-y-4">
              {applications.map((app, index) => (
                <ApplicationCard 
                  key={app.id} 
                  application={app} 
                  index={index}
                  onConfirm={handleConfirmInterview}
                  onDownloadContract={handleDownloadContract}
                  onViewCoverLetter={handleViewCoverLetter}
                />
              ))}
            </TabsContent>

            <TabsContent value="pending" className="mt-6 space-y-4">
              {applications.filter(a => a.status === "pending").map((app, index) => (
                <ApplicationCard 
                  key={app.id} 
                  application={app} 
                  index={index}
                  onConfirm={handleConfirmInterview}
                  onDownloadContract={handleDownloadContract}
                  onViewCoverLetter={handleViewCoverLetter}
                />
              ))}
            </TabsContent>

            <TabsContent value="interview" className="mt-6 space-y-4">
              {applications.filter(a => a.status === "interview").map((app, index) => (
                <ApplicationCard 
                  key={app.id} 
                  application={app} 
                  index={index}
                  onConfirm={handleConfirmInterview}
                  onDownloadContract={handleDownloadContract}
                  onViewCoverLetter={handleViewCoverLetter}
                />
              ))}
            </TabsContent>

            <TabsContent value="accepted" className="mt-6 space-y-4">
              {applications.filter(a => a.status === "accepted").map((app, index) => (
                <ApplicationCard 
                  key={app.id} 
                  application={app} 
                  index={index}
                  onConfirm={handleConfirmInterview}
                  onDownloadContract={handleDownloadContract}
                  onViewCoverLetter={handleViewCoverLetter}
                />
              ))}
            </TabsContent>

            <TabsContent value="rejected" className="mt-6 space-y-4">
              {applications.filter(a => a.status === "rejected").map((app, index) => (
                <ApplicationCard 
                  key={app.id} 
                  application={app} 
                  index={index}
                  onConfirm={handleConfirmInterview}
                  onDownloadContract={handleDownloadContract}
                  onViewCoverLetter={handleViewCoverLetter}
                />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
};

const ApplicationCard = ({ 
  application, 
  index,
  onConfirm,
  onDownloadContract,
  onViewCoverLetter
}: { 
  application: any; 
  index: number;
  onConfirm: (appId: string) => void;
  onDownloadContract: (appId: string) => void;
  onViewCoverLetter: (appId: string) => void;
}) => {
  const StatusIcon = statusIcons[application.status as keyof typeof statusIcons];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="p-5 hover:shadow-lg transition-all">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6 text-accent" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-foreground">{application.jobTitle}</h3>
                <p className="text-sm text-muted-foreground">{application.company}</p>
              </div>
              <Badge className={application.statusColor}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {application.statusLabel}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {application.location}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> 
                Postulée le {new Date(application.appliedDate).toLocaleDateString('fr-FR')}
              </span>
              <Badge variant="outline" className="text-xs">
                Score {application.score}%
              </Badge>
            </div>

            {application.nextStep && (
              <div className="mt-3 p-2 bg-accent/5 rounded-lg border border-accent/20">
                <p className="text-xs font-medium text-accent flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Prochaine étape
                </p>
                <p className="text-sm text-foreground mt-1">{application.nextStep}</p>
              </div>
            )}

            <div className="flex items-center gap-2 mt-4">
              <Link to={`/jobs/${application.jobId}`}>
                <Button size="sm" variant="outline" className="gap-1">
                  <Eye className="w-3 h-3" />
                  Voir l'offre
                </Button>
              </Link>
              
              {application.coverLetter && (
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="gap-1"
                  onClick={() => onViewCoverLetter(application.id)}
                >
                  <FileText className="w-3 h-3" />
                  Lettre
                </Button>
              )}
              
              {application.status === "interview" && (
                <Button 
                  size="sm" 
                  className="bg-accent hover:bg-accent/90 text-accent-foreground gap-1"
                  onClick={() => onConfirm(application.id)}
                >
                  <Send className="w-3 h-3" />
                  Confirmer
                </Button>
              )}
              
              {application.status === "accepted" && (
                <Button 
                  size="sm" 
                  className="bg-success hover:bg-success/90 text-success-foreground gap-1"
                  onClick={() => onDownloadContract(application.id)}
                >
                  <Download className="w-3 h-3" />
                  Contrat
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default Applications;