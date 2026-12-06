/**
 * /recruiter/applications : candidatures reçues par offre, avec étapes claires
 * (reçue → vue → présélectionnée → entretien → proposition → recruté / non retenue).
 * Chaque changement est journalisé et notifié au candidat (dans l'app et par e-mail).
 * Onglet « Meilleurs profils » : PorteCV publics classés par compétences correspondantes.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, CheckCircle2, ExternalLink, FileSignature, ListOrdered, Loader2, Users } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { db, isMissingSchema } from "@/lib/db";
import { APPLICATION_STEPS, applicationStepLabel } from "@/lib/applications";
import { useCvAccess } from "@/hooks/useCvAccess";
import { Spoiler } from "@/components/ui/spoiler";

interface Job { id: string; title: string; status: string | null; created_at: string | null }
interface Application {
  id: string; status: string | null; created_at: string | null; cover_letter: string | null; portecv_id: string | null;
  students: { id: string; field_of_study: string | null; level: string | null } | null;
  portecv: { id: string; title: string | null } | null;
}
interface Match { portecv_id: string; student_id: string; title: string | null; score: number; matched_skills: string[]; certified: boolean }

const NEXT_ACTIONS = ["shortlisted", "interview", "offer", "hired", "rejected"] as const;
/** Étapes à partir desquelles on peut préparer la convention de stage */
const AGREEMENT_READY = ["shortlisted", "interview", "offer", "hired"];

const Candidatures = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [jobId, setJobId] = useState<string>("");
  const [apps, setApps] = useState<Application[] | null>(null);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<Record<string, string>>({});
  const { remaining: cvCredits } = useCvAccess();
  const navigate = useNavigate();
  /** Sans crédit CV : les 3 premiers profils sont visibles, les suivants sont masqués (effet Spoiler) */
  const FREE_MATCHES = 3;
  const matchLocked = (i: number) => cvCredits === 0 && i >= FREE_MATCHES;

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: rec, error: recError } = await supabase.from("company_recruiters").select("company_id").eq("user_id", user.id);
      if (recError) toast({ title: tx("Chargement impossible", "Could not load"), description: recError.message, variant: "destructive" });
      const ids = (rec ?? []).map((r) => r.company_id);
      if (!ids.length) return setJobs([]);
      const { data, error } = await supabase.from("job_postings").select("id, title, status, created_at").in("company_id", ids).order("created_at", { ascending: false });
      if (error) toast({ title: tx("Chargement impossible", "Could not load"), description: error.message, variant: "destructive" });
      setJobs(data ?? []);
      if (data?.[0]) setJobId(data[0].id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un seul chargement par utilisateur
  }, [user]);

  const loadApps = useCallback(async () => {
    if (!jobId) return;
    setApps(null);
    const { data, error } = await db.from("job_applications")
      .select("id, status, created_at, cover_letter, portecv_id, students(id, field_of_study, level), portecv(id, title)")
      .eq("job_id", jobId).order("created_at", { ascending: false });
    if (error) toast({ title: tx("Chargement impossible", "Could not load"), description: error.message, variant: "destructive" });
    setApps((data as Application[]) ?? []);
  }, [jobId, toast, tx]);

  useEffect(() => { loadApps(); }, [loadApps]);

  const loadMatches = useCallback(async () => {
    if (!jobId) return;
    setMatches(null);
    const { data, error } = await db.rpc("match_profiles_for_job", { _job_id: jobId, _limit: 10 });
    if (error && !isMissingSchema(error)) toast({ title: tx("Profils indisponibles", "Profiles unavailable"), description: error.message, variant: "destructive" });
    setMatches((data as Match[]) ?? []);
  }, [jobId, toast, tx]);

  const setStatus = async (app: Application, status: string) => {
    setBusy(app.id + status);
    const { error } = await db.rpc("set_application_status", { _application_id: app.id, _status: status, _message: message[app.id] || null });
    setBusy(null);
    if (error) return toast({ title: tx("Action impossible", "Action failed"), description: error.message, variant: "destructive" });
    supabase.functions.invoke("notify", { body: { type: "application_status", application_id: app.id } }).catch(() => {});
    toast({ title: tx("Candidat informé", "Candidate notified"), description: applicationStepLabel(status, tx) });
    setMessage((m) => ({ ...m, [app.id]: "" }));
    loadApps();
  };

  // Ouvrir le PorteCV marque la candidature comme « vue » (fin du silence radio)
  const openProfile = (app: Application) => {
    if (app.status === "pending") setStatus(app, "viewed");
    const target = app.portecv_id || app.students?.id;
    if (target) window.open(`/portecv/${target}`, "_blank", "noopener");
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    (apps ?? []).forEach((a) => { c[a.status || "pending"] = (c[a.status || "pending"] || 0) + 1; });
    return c;
  }, [apps]);

  return (
    <PageShell app noindex docTitle={tx("Candidatures", "Applications")} title={tx("Candidatures reçues", "Applications received")}
      subtitle={tx("Faites avancer chaque candidat : il est prévenu à chaque étape.", "Move each candidate forward: they are notified at every step.")}
      actions={<Button asChild size="sm"><Link to="/recruiter/post-job"><Briefcase className="mr-1.5 h-4 w-4" />{tx("Publier une offre", "Post a job")}</Link></Button>}>
      {jobs === null ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : jobs.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <Users className="mx-auto h-9 w-9 text-muted-foreground" />
          <p className="mt-3 font-medium">{tx("Aucune offre publiée", "No job posted yet")}</p>
          <p className="text-sm text-muted-foreground">{tx("Publiez une offre pour recevoir des candidatures.", "Post a job to start receiving applications.")}</p>
          <Button asChild size="sm" className="mt-4"><Link to="/recruiter/post-job">{tx("Publier une offre", "Post a job")}</Link></Button>
        </CardContent></Card>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Select value={jobId} onValueChange={(v) => { setJobId(v); setMatches(null); }}>
              <SelectTrigger className="w-full sm:w-96"><SelectValue /></SelectTrigger>
              <SelectContent>{jobs.map((j) => <SelectItem key={j.id} value={j.id}>{j.title}{j.status && j.status !== "active" ? ` · ${j.status}` : ""}</SelectItem>)}</SelectContent>
            </Select>
            <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
              {APPLICATION_STEPS.filter((s) => counts[s]).map((s) => <span key={s} className="rounded-full border px-2 py-0.5">{applicationStepLabel(s, tx)} · {counts[s]}</span>)}
            </div>
          </div>

          <Tabs defaultValue="apps" onValueChange={(v) => v === "match" && matches === null && loadMatches()}>
            <TabsList>
              <TabsTrigger value="apps">{tx("Candidatures", "Applications")}{apps ? ` (${apps.length})` : ""}</TabsTrigger>
              <TabsTrigger value="match"><ListOrdered className="mr-1 h-3.5 w-3.5" />{tx("Profils proches", "Related profiles")}</TabsTrigger>
            </TabsList>

            <TabsContent value="apps" className="mt-4 space-y-3">
              {apps === null ? <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" /> :
               apps.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{tx("Pas encore de candidature pour cette offre. Essayez l'onglet « Profils proches ».", "No applications yet. Try the “Related profiles” tab.")}</p> :
               apps.map((a) => (
                <Card key={a.id}><CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{a.portecv?.title || tx("Candidat", "Candidate")}</p>
                      <p className="text-xs text-muted-foreground">{[a.students?.field_of_study, a.students?.level].filter(Boolean).join(" · ")}{a.created_at ? ` · ${new Date(a.created_at).toLocaleDateString()}` : ""}</p>
                    </div>
                    <Badge variant={a.status === "rejected" || a.status === "withdrawn" ? "outline" : a.status === "hired" ? "default" : "secondary"}>{applicationStepLabel(a.status, tx)}</Badge>
                  </div>
                  {a.cover_letter && <p className="line-clamp-3 whitespace-pre-line text-sm text-muted-foreground">{a.cover_letter}</p>}
                  {AGREEMENT_READY.includes(a.status || "") && a.students?.id && (
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/conventions/nouvelle?${new URLSearchParams({ student: a.students.id, job: jobId, title: jobs.find((j) => j.id === jobId)?.title ?? "" }).toString()}`}>
                        <FileSignature className="mr-1 h-3.5 w-3.5" aria-hidden />{tx("Préparer la convention", "Prepare agreement")}
                      </Link>
                    </Button>
                  )}
                  {!["hired", "withdrawn"].includes(a.status || "") && (
                    <>
                      <Textarea rows={2} value={message[a.id] || ""} onChange={(e) => setMessage((m) => ({ ...m, [a.id]: e.target.value }))}
                        placeholder={tx("Message au candidat (facultatif) : date d'entretien, raison du refus…", "Message to the candidate (optional): interview date, reason…")} className="text-sm" />
                      <div className="flex flex-wrap gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openProfile(a)}><ExternalLink className="mr-1 h-3.5 w-3.5" />{tx("Voir le PorteCV", "View PorteCV")}</Button>
                        {NEXT_ACTIONS.filter((s) => s !== a.status).map((s) => (
                          <Button key={s} size="sm" variant={s === "rejected" ? "ghost" : "secondary"} disabled={!!busy} onClick={() => setStatus(a, s)}>
                            {busy === a.id + s && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}{applicationStepLabel(s, tx)}
                          </Button>
                        ))}
                      </div>
                    </>
                  )}
                </CardContent></Card>
              ))}
            </TabsContent>

            <TabsContent value="match" className="mt-4">
              {matches === null ? <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" /> :
               matches.length === 0 ? <div className="py-8 text-center"><p className="text-sm text-muted-foreground">{tx("Aucun profil public ne correspond encore. Ajoutez des compétences clés à l'offre.", "No public profile matches yet. Add key skills to the job.")}</p><Button asChild size="sm" variant="outline" className="mt-3"><Link to={`/recruiter/edit-job/${jobId}`}>{tx("Modifier l'offre", "Edit the job")}</Link></Button></div> : (
                <div className="divide-y rounded-xl border">
                  {matches.map((m, i) => (
                    <div key={m.portecv_id} className="flex flex-wrap items-center gap-3 p-3">
                      <span className="w-6 text-sm tabular-nums text-muted-foreground">{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 font-medium">{matchLocked(i) ? <Spoiler locked onLockedClick={() => navigate("/tarifs?pour=recruteurs")} label={tx("Prenez un pack de profils certifiés pour voir tous les profils", "Get a certified profiles pack to see every profile")} placeholder={tx("Titre du profil masqué", "Hidden profile title")} /> : (m.title || "PorteCV")}{m.certified && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label={tx("Certifié par l'école", "School-certified")} />}</p>
                        <p className="truncate text-xs text-muted-foreground">{matchLocked(i) ? <Spoiler locked onLockedClick={() => navigate("/tarifs?pour=recruteurs")} placeholder="compétence, compétence, compétence" /> : m.matched_skills?.length ? m.matched_skills.join(", ") : tx("Aucune compétence en commun", "No skill in common")}</p>
                      </div>
                      <span className="text-xs tabular-nums text-muted-foreground">{tx(`${m.matched_skills?.length ?? 0} compétence(s) en commun`, `${m.matched_skills?.length ?? 0} skill(s) in common`)}</span>
                      <Button size="sm" variant="outline" asChild><Link to="/cvtheque">{tx("Voir dans la CVthèque", "Open in CV library")}</Link></Button>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-muted-foreground">{tx("Classement : compétences de l'offre présentes dans le PorteCV, puis certification par l'école et complétude du profil. Consulter un profil complet utilise un crédit CVthèque.", "Order: job skills found in the PorteCV, then school certification and profile completeness. Opening a full profile uses one CV library credit.")}</p>
            </TabsContent>
          </Tabs>
        </>
      )}
    </PageShell>
  );
};

export default Candidatures;
