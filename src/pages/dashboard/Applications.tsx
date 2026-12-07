/**
 * Espace candidat : suivi de chaque candidature, étape par étape.
 * Les changements faits par le recruteur sont journalisés (application_events)
 * et affichés sous forme de frise, avec le message éventuel du recruteur.
 */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/lib/db";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { APPLICATION_TIMELINE, applicationStepLabel, timelineIndex } from "@/lib/applications";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Briefcase, MapPin, Calendar, Eye, FileText, Send, Loader2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

type AppRow = {
  id: string;
  job_id: string;
  status: string;
  cover_letter: string | null;
  created_at: string;
  job_postings: { title: string; location: string | null; companies?: { name: string } | null } | null;
};
type AppEvent = { id: string; application_id: string; status: string; message: string | null; created_at: string };

const CLOSED = ["hired", "rejected", "withdrawn"];
const IN_PROGRESS = ["viewed", "shortlisted", "interview", "interview_confirmed", "offer"];

const Applications = () => {
  const [applications, setApplications] = useState<AppRow[]>([]);
  const [events, setEvents] = useState<Record<string, AppEvent[]>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<{ title: string; content: string } | null>(null);
  const { toast } = useToast();
  const tx = useTx();
  const { language } = useLanguage();
  const locale = language === "en" ? "en-GB" : "fr-FR";

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data: student } = await supabase.from("students").select("id").eq("user_id", user.id).maybeSingle();
    if (!student) { setLoading(false); return; }

    const { data, error } = await supabase
      .from("job_applications")
      .select("id, job_id, status, cover_letter, created_at, job_postings(title, location, companies(name))")
      .eq("student_id", student.id)
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger vos candidatures.", "Could not load your applications."), variant: "destructive" });
      setLoading(false);
      return;
    }
    const rows = (data as unknown as AppRow[]) || [];
    setApplications(rows);
    if (rows.length) {
      const { data: ev, error: evErr } = await db.from("application_events")
        .select("id, application_id, status, message, created_at")
        .in("application_id", rows.map((r) => r.id))
        .order("created_at", { ascending: true });
      if (!evErr) {
        const grouped: Record<string, AppEvent[]> = {};
        ((ev as AppEvent[]) ?? []).forEach((e) => { (grouped[e.application_id] ||= []).push(e); });
        setEvents(grouped);
      }
    }
    setLoading(false);
  }, [toast, tx]);

  useEffect(() => { load(); }, [load]);

  const act = async (appId: string, status: "interview_confirmed" | "withdrawn") => {
    if (status === "withdrawn" && !window.confirm(tx("Retirer cette candidature ? Le recruteur ne la verra plus comme active.", "Withdraw this application? The recruiter will no longer see it as active."))) return;
    setBusy(appId);
    const { error } = await db.rpc("update_my_application", { _application_id: appId, _status: status });
    setBusy(null);
    if (error) return toast({ title: tx("Erreur", "Error"), description: error.message, variant: "destructive" });
    toast({ title: status === "withdrawn" ? tx("Candidature retirée", "Application withdrawn") : tx("Entretien confirmé", "Interview confirmed") });
    load();
  };

  const stats = {
    total: applications.length,
    progress: applications.filter((a) => IN_PROGRESS.includes(a.status)).length,
    interview: applications.filter((a) => a.status === "interview" || a.status === "interview_confirmed").length,
    hired: applications.filter((a) => a.status === "hired" || a.status === "accepted").length,
  };

  const filters: Record<string, (a: AppRow) => boolean> = {
    all: () => true,
    pending: (a) => a.status === "pending",
    progress: (a) => IN_PROGRESS.includes(a.status),
    closed: (a) => CLOSED.includes(a.status) || a.status === "accepted",
  };

  const renderList = (key: string) => {
    const list = applications.filter(filters[key]);
    if (list.length === 0) {
      return (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          {applications.length === 0
            ? <>{tx("Vous n'avez pas encore postulé.", "You haven't applied yet.")} <Link to="/jobs" className="font-medium text-primary hover:underline">{tx("Voir les offres", "Browse jobs")}</Link></>
            : tx("Aucune candidature dans cette catégorie.", "No application in this category.")}
        </Card>
      );
    }
    return list.map((app) => (
      <ApplicationCard
        key={app.id} application={app} events={events[app.id] ?? []} locale={locale} busy={busy === app.id}
        onAct={act}
        onViewCoverLetter={() => setSelectedLetter({ title: app.job_postings?.title ?? "", content: app.cover_letter || "" })}
      />
    ));
  };

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <Header />

      <main className="container mx-auto max-w-3xl flex-1 px-4 py-10">
        <h1 className="font-sans text-2xl font-semibold md:text-3xl">{tx("Mes candidatures", "My applications")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{tx("Vous êtes prévenu(e) à chaque étape : vue, présélection, entretien, réponse.", "You are notified at every step: viewed, shortlisted, interview, answer.")}</p>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            [stats.total, tx("Envoyées", "Sent")],
            [stats.progress, tx("En cours", "In progress")],
            [stats.interview, tx("Entretiens", "Interviews")],
            [stats.hired, tx("Recrutements", "Hired")],
          ].map(([n, l]) => (
            <Card key={l as string} className="p-4">
              <p className="text-2xl font-semibold tabular-nums">{n}</p>
              <p className="text-xs text-muted-foreground">{l}</p>
            </Card>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12" role="status"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} /></div>
        ) : (
          <Tabs defaultValue="all" className="mt-8">
            <TabsList>
              <TabsTrigger value="all">{tx("Toutes", "All")}</TabsTrigger>
              <TabsTrigger value="pending">{tx("Reçues", "Received")}</TabsTrigger>
              <TabsTrigger value="progress">{tx("En cours", "In progress")}</TabsTrigger>
              <TabsTrigger value="closed">{tx("Terminées", "Closed")}</TabsTrigger>
            </TabsList>
            {Object.keys(filters).map((k) => (
              <TabsContent key={k} value={k} className="mt-4 space-y-3">{renderList(k)}</TabsContent>
            ))}
          </Tabs>
        )}
      </main>

      <Dialog open={!!selectedLetter} onOpenChange={(o) => !o && setSelectedLetter(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{tx("Lettre de motivation", "Cover letter")}</DialogTitle>
            <DialogDescription>{selectedLetter?.title}</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap rounded-lg bg-muted/40 p-4 text-sm">{selectedLetter?.content}</div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

const ApplicationCard = ({
  application, events, locale, busy, onAct, onViewCoverLetter,
}: {
  application: AppRow; events: AppEvent[]; locale: string; busy: boolean;
  onAct: (id: string, status: "interview_confirmed" | "withdrawn") => void;
  onViewCoverLetter: () => void;
}) => {
  const tx = useTx();
  const status = application.status;
  const company = application.job_postings?.companies?.name ?? tx("Entreprise", "Company");
  const title = application.job_postings?.title ?? tx("Offre", "Job");
  const current = timelineIndex(status);
  const closed = status === "rejected" || status === "withdrawn";
  const lastMessage = [...events].reverse().find((e) => e.message);

  return (
    <Card className="p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Briefcase className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-medium">{title}</h3>
              <p className="text-sm text-muted-foreground">{company}</p>
            </div>
            <Badge variant={closed ? "outline" : status === "hired" ? "default" : "secondary"}>{applicationStepLabel(status, tx)}</Badge>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {application.job_postings?.location ?? "—"}</span>
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{tx("Envoyée le", "Sent on")} {new Date(application.created_at).toLocaleDateString(locale)}</span>
          </div>

          {/* Frise des étapes */}
          {!closed && current >= 0 && (
            <ol className="mt-4 flex gap-1" aria-label={tx("Progression de la candidature", "Application progress")}>
              {APPLICATION_TIMELINE.map((s, i) => (
                <li key={s} className="flex-1">
                  <div className={cn("h-1.5 rounded-full", i <= current ? "bg-primary" : "bg-muted")} />
                  <span className={cn("mt-1 hidden text-[11px] sm:block", i === current ? "font-medium text-foreground" : "text-muted-foreground")}>{applicationStepLabel(s, tx)}</span>
                </li>
              ))}
            </ol>
          )}

          {lastMessage && (
            <p className="mt-3 rounded-md border-l-2 border-primary bg-muted/50 px-3 py-2 text-sm">
              <span className="block text-xs text-muted-foreground">{tx("Message du recruteur", "Message from the recruiter")} · {new Date(lastMessage.created_at).toLocaleDateString(locale)}</span>
              {lastMessage.message}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button asChild size="sm" variant="outline"><Link to={`/jobs/${application.job_id}`}><Eye className="mr-1 h-3.5 w-3.5" />{tx("Voir l'offre", "View job")}</Link></Button>
            {application.cover_letter && (
              <Button size="sm" variant="ghost" onClick={onViewCoverLetter}><FileText className="mr-1 h-3.5 w-3.5" />{tx("Lettre", "Letter")}</Button>
            )}
            {status === "interview" && (
              <Button size="sm" disabled={busy} onClick={() => onAct(application.id, "interview_confirmed")}>
                {busy ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1 h-3.5 w-3.5" />}{tx("Confirmer l'entretien", "Confirm interview")}
              </Button>
            )}
            {!CLOSED.includes(status) && (
              <Button size="sm" variant="ghost" className="text-muted-foreground" disabled={busy} onClick={() => onAct(application.id, "withdrawn")}>
                <Undo2 className="mr-1 h-3.5 w-3.5" />{tx("Retirer", "Withdraw")}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default Applications;
