import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Briefcase, MapPin, Calendar, Eye, CheckCircle2, Clock, XCircle,
  AlertCircle, FileText, Download, MessageSquare, Send, Loader2,
} from "lucide-react";

type AppRow = {
  id: string;
  job_id: string;
  status: string;
  cover_letter: string | null;
  created_at: string;
  job_postings: {
    title: string;
    location: string | null;
    companies?: { name: string } | null;
  } | null;
};

const statusMap: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  reviewed: { label: "Examinée", color: "bg-blue-100 text-blue-700", icon: Eye },
  interview: { label: "Entretien", color: "bg-purple-100 text-purple-700", icon: MessageSquare },
  accepted: { label: "Acceptée", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  rejected: { label: "Refusée", color: "bg-red-100 text-red-700", icon: XCircle },
};

const Applications = () => {
  const [applications, setApplications] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [coverLetterOpen, setCoverLetterOpen] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<{ title: string; content: string } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const { data: student } = await supabase
        .from("students").select("id").eq("user_id", user.id).maybeSingle();
      if (!student) { setLoading(false); return; }

      const { data, error } = await supabase
        .from("job_applications")
        .select("id, job_id, status, cover_letter, created_at, job_postings(title, location, companies(name))")
        .eq("student_id", student.id)
        .order("created_at", { ascending: false });

      if (error) {
        toast({ title: "Erreur", description: "Impossible de charger vos candidatures.", variant: "destructive" });
      } else {
        setApplications((data as any) || []);
      }
      setLoading(false);
    };
    load();
  }, [toast]);

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === "pending").length,
    interview: applications.filter(a => a.status === "interview").length,
    accepted: applications.filter(a => a.status === "accepted").length,
  };

  const handleConfirmInterview = async (appId: string) => {
    const { error } = await supabase
      .from("job_applications")
      .update({ status: "interview_confirmed" })
      .eq("id", appId);
    if (error) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Entretien confirmé", description: "Votre participation est confirmée." });
  };

  const handleViewCoverLetter = (app: AppRow) => {
    setSelectedLetter({
      title: app.job_postings?.title ?? "Candidature",
      content: app.cover_letter || "Aucune lettre de motivation jointe.",
    });
    setCoverLetterOpen(true);
  };

  const renderList = (filter?: string) => {
    const list = filter ? applications.filter(a => a.status === filter) : applications;
    if (list.length === 0) {
      return (
        <Card className="p-8 text-center text-muted-foreground">
          Aucune candidature {filter ? `« ${statusMap[filter]?.label} »` : ""} pour le moment.
        </Card>
      );
    }
    return list.map((app, i) => (
      <ApplicationCard
        key={app.id} application={app} index={i}
        onConfirm={handleConfirmInterview}
        onViewCoverLetter={() => handleViewCoverLetter(app)}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      <section className="gradient-hero py-12">
        <div className="container mx-auto px-4 text-center">
          <Badge className="bg-accent/20 text-accent-foreground border-0 mb-4">Tableau de bord</Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
            Mes candidatures
          </h1>
          <p className="text-primary-foreground/90">Suivez l'évolution de vos candidatures en temps réel</p>
        </div>
      </section>

      <section className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center"><p className="text-2xl font-bold text-primary">{stats.total}</p><p className="text-xs text-muted-foreground">Total</p></Card>
          <Card className="p-4 text-center"><p className="text-2xl font-bold text-yellow-600">{stats.pending}</p><p className="text-xs text-muted-foreground">En attente</p></Card>
          <Card className="p-4 text-center"><p className="text-2xl font-bold text-purple-600">{stats.interview}</p><p className="text-xs text-muted-foreground">Entretiens</p></Card>
          <Card className="p-4 text-center"><p className="text-2xl font-bold text-green-600">{stats.accepted}</p><p className="text-xs text-muted-foreground">Acceptées</p></Card>
        </div>
      </section>

      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            <Tabs defaultValue="all" className="mb-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all">Toutes</TabsTrigger>
                <TabsTrigger value="pending">En attente</TabsTrigger>
                <TabsTrigger value="interview">Entretien</TabsTrigger>
                <TabsTrigger value="accepted">Acceptées</TabsTrigger>
                <TabsTrigger value="rejected">Refusées</TabsTrigger>
              </TabsList>
              <TabsContent value="all" className="mt-6 space-y-4">{renderList()}</TabsContent>
              <TabsContent value="pending" className="mt-6 space-y-4">{renderList("pending")}</TabsContent>
              <TabsContent value="interview" className="mt-6 space-y-4">{renderList("interview")}</TabsContent>
              <TabsContent value="accepted" className="mt-6 space-y-4">{renderList("accepted")}</TabsContent>
              <TabsContent value="rejected" className="mt-6 space-y-4">{renderList("rejected")}</TabsContent>
            </Tabs>
          )}
        </div>
      </section>

      <Dialog open={coverLetterOpen} onOpenChange={setCoverLetterOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" />
              Lettre de motivation
            </DialogTitle>
            <DialogDescription>{selectedLetter?.title}</DialogDescription>
          </DialogHeader>
          <div className="whitespace-pre-wrap text-sm text-foreground bg-muted/30 rounded-lg p-4 max-h-[60vh] overflow-y-auto">
            {selectedLetter?.content}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

const ApplicationCard = ({
  application, index, onConfirm, onViewCoverLetter,
}: {
  application: AppRow; index: number;
  onConfirm: (appId: string) => void;
  onViewCoverLetter: () => void;
}) => {
  const meta = statusMap[application.status] ?? statusMap.pending;
  const StatusIcon = meta.icon;
  const company = application.job_postings?.companies?.name ?? "Entreprise";
  const title = application.job_postings?.title ?? "Offre";
  const location = application.job_postings?.location ?? "—";

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <Card className="p-5 hover:shadow-lg transition-all">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6 text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground">{company}</p>
              </div>
              <Badge className={meta.color}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {meta.label}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {location}</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Postulée le {new Date(application.created_at).toLocaleDateString('fr-FR')}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <Link to={`/jobs/${application.job_id}`}>
                <Button size="sm" variant="outline" className="gap-1">
                  <Eye className="w-3 h-3" /> Voir l'offre
                </Button>
              </Link>
              {application.cover_letter && (
                <Button size="sm" variant="ghost" className="gap-1" onClick={onViewCoverLetter}>
                  <FileText className="w-3 h-3" /> Lettre
                </Button>
              )}
              {application.status === "interview" && (
                <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground gap-1" onClick={() => onConfirm(application.id)}>
                  <Send className="w-3 h-3" /> Confirmer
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
