/**
 * /bienvenue : parcours guidé après l'inscription, adapté au rôle.
 * Les étapes vérifiables sont cochées automatiquement à partir des données du compte ;
 * les autres peuvent être marquées comme faites (mémorisé sur cet appareil).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Circle, Loader2, PartyPopper, Sparkles } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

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
    const profileStep: Step = { id: "profile", title: "Complétez votre profil", text: "Nom, prénom et téléphone, pour que l'on puisse vous joindre.", to: "/settings", cta: "Mon profil", auto: f.profile };
    if (primaryRole === "recruiter") {
      return [
        profileStep,
        { id: "company", title: "Rattachez votre entreprise", text: "Votre logo et votre secteur apparaissent sur vos offres.", to: "/recruiter/dashboard", cta: "Mon entreprise", auto: f.company },
        { id: "cvtheque", title: "Explorez la CVthèque", text: "Filtrez les profils par domaine, niveau et disponibilité.", to: "/cvtheque", cta: "Ouvrir la CVthèque" },
        { id: "job", title: "Publiez votre première offre", text: "L'annonce Basic est gratuite.", to: "/recruiter/post-job", cta: "Publier une offre", auto: f.job },
        { id: "team", title: "Invitez votre équipe", text: "Partagez l'accès avec vos collègues recruteurs.", to: "/equipe", cta: "Gérer l'équipe" },
      ];
    }
    if (primaryRole === "school") {
      return [
        profileStep,
        { id: "school", title: "Associez votre établissement", text: "Votre compte doit être lié à votre école.", to: "/espace-ecole/parametres", cta: "Paramètres école", auto: f.school },
        { id: "students", title: "Importez vos étudiants", text: "Un fichier CSV suffit pour toute une promotion.", to: "/espace-ecole/etudiants/import", cta: "Importer", auto: f.students },
        { id: "certification", title: "Traitez une demande de certification", text: "Validez une compétence, preuve à l'appui.", to: "/espace-ecole/certifications", cta: "Certifications", auto: f.certification },
        { id: "team", title: "Invitez votre équipe pédagogique", text: "Donnez à chacun le bon niveau d'accès.", to: "/equipe", cta: "Gérer l'équipe" },
      ];
    }
    return [
      profileStep,
      { id: "portecv", title: "Créez votre PorteCV", text: "L'assistant en 6 étapes vous guide, avec un aperçu en direct.", to: "/student/portecv/select", cta: "Créer mon PorteCV", auto: f.portecv },
      { id: "school", title: "Rattachez-vous à votre école", text: "Indispensable pour faire certifier vos compétences.", to: "/settings", cta: "Mon école", auto: f.school },
      { id: "certification", title: "Demandez une certification", text: "Ajoutez une preuve et envoyez la demande à votre école.", to: "/certifications/request", cta: "Demander", auto: f.certification },
      { id: "share", title: "Partagez votre PorteCV", text: "Copiez votre lien ou téléchargez votre QR code depuis le tableau de bord.", to: "/student/dashboard", cta: "Tableau de bord" },
    ];
  }, [facts, primaryRole]);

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
    <PageShell
      docTitle="Bienvenue"
      narrow
      eyebrow={<span className="inline-flex items-center gap-1"><Sparkles className="h-3.5 w-3.5" />Bienvenue sur PorteCV</span>}
      title={`Bonjour${profile?.first_name ? ` ${profile.first_name}` : ""} 👋`}
      subtitle="Quelques étapes pour bien démarrer. Chacune vous emmène directement au bon endroit."
    >
      <div className="rounded-2xl border bg-card p-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{doneCount} sur {steps.length} étapes terminées</span>
          <span className="text-muted-foreground">{pct} %</span>
        </div>
        <Progress value={pct} className="mt-3 h-2" aria-label="Progression du parcours" />
        {pct === 100 && (
          <p className="mt-4 flex items-center gap-2 font-medium text-primary"><PartyPopper className="h-5 w-5" />Tout est prêt. Bravo !</p>
        )}
      </div>

      {facts === null ? (
        <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />Chargement de votre progression…</div>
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
                        {done ? <><Circle className="h-3 w-3" />Marquer comme à faire</> : <><Check className="h-3 w-3" />Marquer comme fait</>}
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
        <Link to="/aide" className="text-sm text-muted-foreground hover:text-foreground">Besoin d'aide ? Consultez les guides</Link>
        <Button asChild variant="ghost"><Link to={dashboard}>Aller au tableau de bord<ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
      </div>
    </PageShell>
  );
};

export default Onboarding;
