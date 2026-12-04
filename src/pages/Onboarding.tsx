/**
 * /bienvenue : parcours guidé après l'inscription, adapté au rôle.
 * Les étapes vérifiables sont cochées automatiquement à partir des données du compte ;
 * les autres peuvent être marquées comme faites (mémorisé sur cet appareil).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Circle, Loader2, CircleCheck } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useTx } from "@/contexts/LanguageContext";

interface Step {
  id: string;
  title: string;
  text: string;
  to: string;
  cta: string;
  /** true/false = vérifié en base ; undefined = étape manuelle */
  auto?: boolean;
}

const countRows = async (query: PromiseLike<{ count: number | null; error: unknown }>) => {
  try {
    const { count, error } = await query;
    return error ? 0 : count ?? 0;
  } catch {
    return 0;
  }
};

const Onboarding = () => {
  const { user, profile, primaryRole } = useAuth();
  const tx = useTx();
  const [facts, setFacts] = useState<Record<string, boolean> | null>(null);
  const storageKey = `portecv_onboarding_${user?.id}`;
  const [manual, setManual] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) return;
    try { setManual(JSON.parse(localStorage.getItem(storageKey) || "{}")); } catch { setManual({}); }
  }, [user, storageKey]);

  const loadFacts = useCallback(async () => {
    if (!user) return;
    const f: Record<string, boolean> = {
      profile: Boolean(profile?.first_name && profile?.last_name && profile?.phone),
    };
    if (primaryRole === "student") {
      const { data: student } = await supabase.from("students").select("id, school_id").eq("user_id", user.id).maybeSingle();
      f.school = Boolean(student?.school_id);
      f.portecv = student ? (await countRows(supabase.from("portecv").select("id", { count: "exact", head: true }).eq("student_id", student.id))) > 0 : false;
      f.certification = student ? (await countRows(supabase.from("certifications").select("id", { count: "exact", head: true }).eq("student_id", student.id))) > 0 : false;
    } else if (primaryRole === "recruiter") {
      f.company = (await countRows(supabase.from("company_recruiters").select("id", { count: "exact", head: true }).eq("user_id", user.id))) > 0;
      f.job = (await countRows(supabase.from("job_postings").select("id", { count: "exact", head: true }).eq("created_by", user.id))) > 0;
    } else if (primaryRole === "school") {
      const { data: admin } = await supabase.from("school_admins").select("school_id").eq("user_id", user.id).maybeSingle();
      f.school = Boolean(admin?.school_id);
      f.students = admin ? (await countRows(supabase.from("students").select("id", { count: "exact", head: true }).eq("school_id", admin.school_id))) > 0 : false;
      f.certification = admin ? (await countRows(supabase.from("certifications").select("id", { count: "exact", head: true }).eq("school_id", admin.school_id).neq("status", "pending"))) > 0 : false;
    }
    setFacts(f);
  }, [user, profile, primaryRole]);

  useEffect(() => { loadFacts(); }, [loadFacts]);

  const steps: Step[] = useMemo(() => {
    const f = facts || {};
    const profileStep: Step = { id: "profile", title: tx("Complétez votre profil", "Complete your profile"), text: tx("Nom, prénom et téléphone, pour que l'on puisse vous joindre.", "Last name, first name and phone number, so we can reach you."), to: "/settings", cta: tx("Mon profil", "My profile"), auto: f.profile };
    if (primaryRole === "recruiter") {
      return [
        profileStep,
        { id: "company", title: tx("Rattachez votre entreprise", "Link your company"), text: tx("Votre logo et votre secteur apparaissent sur vos offres.", "Your logo and industry appear on your job offers."), to: "/recruiter/dashboard", cta: tx("Mon entreprise", "My company"), auto: f.company },
        { id: "cvtheque", title: tx("Explorez la CVthèque", "Explore the CV library"), text: tx("Filtrez les profils par domaine, niveau et disponibilité.", "Filter profiles by field, level and availability."), to: "/cvtheque", cta: tx("Ouvrir la CVthèque", "Open the CV library") },
        { id: "job", title: tx("Publiez votre première offre", "Post your first job offer"), text: tx("L'annonce Basic est gratuite.", "The Basic listing is free."), to: "/recruiter/post-job", cta: tx("Publier une offre", "Post a job"), auto: f.job },
        { id: "team", title: tx("Invitez votre équipe", "Invite your team"), text: tx("Partagez l'accès avec vos collègues recruteurs.", "Share access with your fellow recruiters."), to: "/equipe", cta: tx("Gérer l'équipe", "Manage team") },
      ];
    }
    if (primaryRole === "school") {
      return [
        profileStep,
        { id: "school", title: tx("Associez votre établissement", "Link your institution"), text: tx("Votre compte doit être lié à votre école.", "Your account must be linked to your school."), to: "/espace-ecole/parametres", cta: tx("Paramètres école", "School settings"), auto: f.school },
        { id: "students", title: tx("Importez vos étudiants", "Import your students"), text: tx("Un fichier CSV suffit pour toute une promotion.", "A single CSV file is enough for an entire class."), to: "/espace-ecole/etudiants/import", cta: tx("Importer", "Import"), auto: f.students },
        { id: "certification", title: tx("Traitez une demande de certification", "Process a certification request"), text: tx("Validez une compétence, preuve à l'appui.", "Validate a skill, backed by proof."), to: "/espace-ecole/certifications", cta: tx("Certifications", "Certifications"), auto: f.certification },
        { id: "team", title: tx("Invitez votre équipe pédagogique", "Invite your teaching team"), text: tx("Donnez à chacun le bon niveau d'accès.", "Give everyone the right level of access."), to: "/equipe", cta: tx("Gérer l'équipe", "Manage team") },
      ];
    }
    return [
      profileStep,
      { id: "portecv", title: tx("Créez votre PorteCV", "Create your PorteCV"), text: tx("L'assistant en 6 étapes vous guide, avec un aperçu en direct.", "The 6-step wizard guides you, with a live preview."), to: "/student/portecv/select", cta: tx("Créer mon PorteCV", "Create my PorteCV"), auto: f.portecv },
      { id: "school", title: tx("Rattachez-vous à votre école", "Link to your school"), text: tx("Indispensable pour faire certifier vos compétences.", "Essential to get your skills certified."), to: "/settings", cta: tx("Mon école", "My school"), auto: f.school },
      { id: "certification", title: tx("Demandez une certification", "Request a certification"), text: tx("Ajoutez une preuve et envoyez la demande à votre école.", "Add proof and send the request to your school."), to: "/certifications/request", cta: tx("Demander", "Request"), auto: f.certification },
      { id: "share", title: tx("Partagez votre PorteCV", "Share your PorteCV"), text: tx("Copiez votre lien ou téléchargez votre QR code depuis le tableau de bord.", "Copy your link or download your QR code from the dashboard."), to: "/student/dashboard", cta: tx("Tableau de bord", "Dashboard") },
    ];
  }, [facts, primaryRole, tx]);

  const isDone = (s: Step) => s.auto === true || (s.auto === undefined && manual[s.id]);
  const doneCount = steps.filter(isDone).length;
  const pct = Math.round((doneCount / steps.length) * 100);
  const next = steps.find((s) => !isDone(s));

  const toggleManual = (id: string) => {
    const nextManual = { ...manual, [id]: !manual[id] };
    setManual(nextManual);
    localStorage.setItem(storageKey, JSON.stringify(nextManual));
  };

  const dashboard = primaryRole === "recruiter" ? "/recruiter/dashboard" : primaryRole === "school" ? "/espace-ecole" : "/student/dashboard";

  return (
    <PageShell app noindex
      docTitle={tx("Bienvenue", "Welcome")}
      narrow
      eyebrow={<span className="inline-flex items-center gap-1">{tx("Bienvenue sur PorteCV", "Welcome to PorteCV")}</span>}
      title={`${tx("Bonjour", "Hello")}${profile?.first_name ? ` ${profile.first_name}` : ""}`}
      subtitle={tx("Quelques étapes pour bien démarrer. Chacune vous emmène directement au bon endroit.", "A few steps to get you started. Each one takes you straight to the right place.")}
    >
      <div className="rounded-2xl border bg-card p-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{tx(`${doneCount} sur ${steps.length} étapes terminées`, `${doneCount} of ${steps.length} steps completed`)}</span>
          <span className="text-muted-foreground">{pct} %</span>
        </div>
        <Progress value={pct} className="mt-3 h-2" aria-label={tx("Progression du parcours", "Progress")} />
        {pct === 100 && (
          <p className="mt-4 flex items-center gap-2 font-medium text-primary"><CircleCheck className="h-5 w-5" />{tx("Tout est prêt. Bravo !", "All set. Well done!")}</p>
        )}
      </div>

      {facts === null ? (
        <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />{tx("Chargement de votre progression…", "Loading your progress…")}</div>
      ) : (
        <ol className="mt-6 space-y-3">
          {steps.map((s, i) => {
            const done = isDone(s);
            const current = next?.id === s.id;
            return (
              <li key={s.id} className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${current ? "border-primary shadow-md" : ""} ${done ? "bg-muted/40" : "bg-card"}`}>
                <div className="flex flex-1 items-start gap-4">
                  <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-full border-2 ${done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 text-muted-foreground"}`}>
                    {done ? <Check className="h-5 w-5" /> : <span className="text-sm font-bold">{i + 1}</span>}
                  </span>
                  <div>
                    <p className={`font-semibold ${done ? "text-muted-foreground line-through" : ""}`}>{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.text}</p>
                    {s.auto === undefined && (
                      <button type="button" onClick={() => toggleManual(s.id)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                        {done ? <><Circle className="h-3 w-3" />{tx("Marquer comme à faire", "Mark as to do")}</> : <><Check className="h-3 w-3" />{tx("Marquer comme fait", "Mark as done")}</>}
                      </button>
                    )}
                  </div>
                </div>
                {!done && (
                  <Button asChild variant={current ? "default" : "outline"} size="sm" className="sm:w-auto">
                    <Link to={s.to}>{s.cta}<ArrowRight className="ml-1 h-4 w-4" /></Link>
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
        <Link to="/aide" className="text-sm text-muted-foreground hover:text-foreground">{tx("Besoin d'aide ? Consultez les guides", "Need help? Browse the guides")}</Link>
        <Button asChild variant="ghost"><Link to={dashboard}>{tx("Aller au tableau de bord", "Go to dashboard")}<ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
      </div>
    </PageShell>
  );
};

export default Onboarding;
