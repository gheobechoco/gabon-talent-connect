/**
 * /espace-ecole/insertion : rapport d'insertion de l'école (profils publiés, certifiés, vus par
 * les recruteurs, candidatures retenues, conventions signées). Chiffres réels uniquement.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTx } from "@/contexts/LanguageContext";
import { useSchool } from "@/contexts/SchoolContext";
import { useToast } from "@/hooks/use-toast";
import { schoolInsertionReport, type InsertionReport } from "@/lib/agreements";
import { formatDate, isoDay, isSchemaError } from "@/lib/agreementsUi";
import { PrintStyles, SchemaNotice } from "@/components/conventions/AgreementBits";

type Period = "year" | "12m" | "all";

const EcoleInsertion = () => {
  const tx = useTx();
  const { toast } = useToast();
  const { schoolName } = useSchool();
  const locale = tx("fr-FR", "en-GB");
  const [period, setPeriod] = useState<Period>("year");
  const [report, setReport] = useState<InsertionReport | null | undefined>(undefined);
  const [missing, setMissing] = useState(false);

  const range = useMemo(() => {
    const today = new Date();
    if (period === "year") return { from: `${today.getFullYear()}-01-01`, to: isoDay(today) };
    if (period === "12m") {
      const from = new Date(today);
      from.setFullYear(from.getFullYear() - 1);
      return { from: isoDay(from), to: isoDay(today) };
    }
    return { from: undefined, to: undefined };
  }, [period]);

  const load = useCallback(async () => {
    setReport(undefined);
    try {
      setReport(await schoolInsertionReport(range.from, range.to));
    } catch (e) {
      if (isSchemaError(e)) setMissing(true);
      else toast({ title: tx("Chargement impossible", "Could not load"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      setReport(null);
    }
  }, [range, toast, tx]);

  useEffect(() => { load(); }, [load]);

  const periods: { key: Period; label: string }[] = [
    { key: "year", label: tx("Année en cours", "This year") },
    { key: "12m", label: tx("12 derniers mois", "Last 12 months") },
    { key: "all", label: tx("Tout", "All time") },
  ];

  const r = report;
  const periodText = r
    ? period === "all" ? tx(`jusqu'au ${formatDate(r.to, locale)}`, `up to ${formatDate(r.to, locale)}`) : tx(`du ${formatDate(r.from, locale)} au ${formatDate(r.to, locale)}`, `from ${formatDate(r.from, locale)} to ${formatDate(r.to, locale)}`)
    : "";

  const metrics = r ? [
    { group: "base", value: r.students, label: tx("Étudiants rattachés à l'école", "Students linked to the school"), def: tx("Comptes étudiants reliés à votre école sur PorteCV, à ce jour.", "Student accounts linked to your school on PorteCV, as of today.") },
    { group: "base", value: r.portecv_published, label: tx("PorteCV publiés", "Published PorteCVs"), def: tx("Étudiants dont le PorteCV est publié ou certifié, donc visible par les recruteurs. Total à ce jour.", "Students whose PorteCV is published or certified, so visible to recruiters. Total as of today.") },
    { group: "base", value: r.students_certified, label: tx("Étudiants avec au moins une certification", "Students with at least one certification"), def: tx("Étudiants dont l'école a validé au moins un diplôme, une note ou un stage. Total à ce jour.", "Students for whom the school approved at least one degree, grade or internship. Total as of today.") },
    { group: "period", value: r.profiles_viewed_by_recruiters, label: tx("Profils consultés par des recruteurs", "Profiles opened by recruiters"), def: tx("Nombre d'étudiants différents dont un recruteur a ouvert le profil complet sur la période.", "Number of distinct students whose full profile a recruiter opened during the period.") },
    { group: "period", value: r.recruiter_views, label: tx("Consultations de profils", "Profile openings"), def: tx("Nombre total d'ouvertures de profils complets par des recruteurs. Un même profil peut être compté plusieurs fois.", "Total number of full profile openings by recruiters. The same profile may count several times.") },
    { group: "period", value: r.applications, label: tx("Candidatures envoyées", "Applications sent"), def: tx("Candidatures de vos étudiants à des offres publiées sur PorteCV, envoyées sur la période.", "Applications by your students to jobs posted on PorteCV, sent during the period.") },
    { group: "period", value: r.applications_shortlisted, label: tx("Candidatures retenues", "Applications shortlisted"), def: tx("Parmi ces candidatures, celles qu'un recruteur a présélectionnées, passées en entretien, en proposition ou en recrutement.", "Among these applications, those a recruiter shortlisted, interviewed, made an offer on or hired.") },
    { group: "period", value: r.hired, label: tx("Recrutements", "Hires"), def: tx("Candidatures marquées « recruté » par l'entreprise.", "Applications marked “hired” by the company.") },
    { group: "period", value: r.agreements_signed, label: tx("Conventions signées", "Agreements signed"), def: tx("Conventions de stage ou contrats signés par les trois parties et commençant sur la période.", "Internship agreements or contracts signed by all three parties and starting during the period.") },
    { group: "period", value: r.companies_hosting, label: tx("Entreprises d'accueil", "Host companies"), def: tx("Entreprises différentes ayant signé au moins une de ces conventions.", "Distinct companies that signed at least one of these agreements.") },
  ] : [];

  const MetricList = ({ group }: { group: string }) => (
    <ul className="divide-y rounded-lg border bg-card">
      {metrics.filter((m) => m.group === group).map((m) => (
        <li key={m.label} className="flex items-start justify-between gap-4 p-4 break-inside-avoid">
          <div className="min-w-0">
            <p className="text-sm font-medium">{m.label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{m.def}</p>
          </div>
          <p className="text-2xl font-semibold tabular-nums">{m.value ?? 0}</p>
        </li>
      ))}
    </ul>
  );

  const body = () => {
    if (missing) return <SchemaNotice />;
    if (r === undefined) return <div className="flex justify-center py-16" role="status" aria-label={tx("Chargement", "Loading")}><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
    if (r === null) {
      return (
        <div className="rounded-lg border bg-card p-6 text-center">
          <p className="font-medium">{tx("Aucune école reliée à votre compte", "No school linked to your account")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tx("Le rapport s'appuie sur les étudiants de votre école.", "The report is based on your school's students.")}</p>
          <Button asChild size="sm" variant="outline" className="mt-4"><Link to="/contact">{tx("Nous contacter", "Contact us")}</Link></Button>
        </div>
      );
    }
    if (!r.students) {
      return (
        <div className="rounded-lg border bg-card p-6 text-center">
          <p className="font-medium">{tx("Pas encore d'étudiants rattachés", "No linked students yet")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tx("Importez la liste de vos étudiants : le rapport se remplit à mesure qu'ils publient leur PorteCV et postulent.", "Import your student list: the report fills up as they publish their PorteCV and apply.")}</p>
          <Button asChild size="sm" className="mt-4"><Link to="/espace-ecole/etudiants/import">{tx("Importer la liste", "Import the list")}</Link></Button>
        </div>
      );
    }
    const periodEmpty = metrics.filter((m) => m.group === "period").every((m) => !m.value);
    return (
      <>
        <PrintStyles />
        <div id="print-area" className="space-y-6">
          <div className="hidden print:block">
            <h1 className="text-xl font-semibold">{tx("Rapport d'insertion", "Placement report")} · {schoolName}</h1>
            <p className="text-sm">{periodText} · {tx("Source : PorteCV", "Source: PorteCV")}</p>
          </div>

          <section aria-labelledby="ins-base" className="space-y-2">
            <h2 id="ins-base" className="text-base font-semibold">{tx("Vos étudiants sur PorteCV", "Your students on PorteCV")}</h2>
            <MetricList group="base" />
          </section>

          <section aria-labelledby="ins-period" className="space-y-2">
            <h2 id="ins-period" className="text-base font-semibold">{tx("Contacts avec les entreprises", "Contacts with companies")} <span className="text-sm font-normal text-muted-foreground">({periodText})</span></h2>
            {periodEmpty && (
              <p className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">{tx("Aucune activité de recruteur sur cette période. Encouragez vos étudiants à publier leur PorteCV et à demander la certification de leurs diplômes.", "No recruiter activity in this period. Encourage your students to publish their PorteCV and request certification of their degrees.")}</p>
            )}
            <MetricList group="period" />
          </section>

          <p className="text-xs text-muted-foreground">{tx("Chiffres calculés à partir des données enregistrées sur PorteCV uniquement. Les stages et embauches obtenus hors de la plateforme ne sont pas comptés.", "Figures computed only from data recorded on PorteCV. Internships and hires obtained outside the platform are not counted.")}</p>
        </div>

        <section aria-labelledby="ins-howto" className="rounded-lg border bg-card p-4 sm:p-5 print:hidden">
          <h2 id="ins-howto" className="text-base font-semibold">{tx("Comment utiliser ce rapport", "How to use this report")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>{tx("Montrez-le aux futurs étudiants et à leurs parents lors des portes ouvertes : ce sont des chiffres vérifiables, pas des promesses.", "Show it to future students and their parents at open days: these figures can be checked, they are not promises.")}</li>
            <li>{tx("Présentez-le au conseil d'administration ou à la tutelle pour suivre l'insertion d'une promotion à l'autre.", "Present it to the board or supervising ministry to track placement from one class to the next.")}</li>
            <li>{tx("Comparez les périodes : plus de profils certifiés, c'est en général plus de profils consultés.", "Compare periods: more certified profiles usually means more profiles opened.")}</li>
          </ul>
        </section>
      </>
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-foreground md:text-3xl">{tx("Rapport d'insertion", "Placement report")}</h1>
          <p className="text-sm text-muted-foreground">{tx("Ce que deviennent vos étudiants sur PorteCV : profils vus, candidatures retenues, conventions signées.", "What happens to your students on PorteCV: profiles viewed, applications shortlisted, agreements signed.")}</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => window.print()} disabled={!r || !r.students} className="min-h-11 sm:min-h-8">
          <Printer className="mr-1.5 h-4 w-4" aria-hidden />{tx("Imprimer / PDF", "Print / PDF")}
        </Button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 print:hidden" role="group" aria-label={tx("Période", "Period")}>
        {periods.map((p) => (
          <Button key={p.key} size="sm" variant={period === p.key ? "default" : "outline"} aria-pressed={period === p.key} onClick={() => setPeriod(p.key)} className="flex-none">
            {p.label}
          </Button>
        ))}
      </div>

      {body()}
    </div>
  );
};

export default EcoleInsertion;
