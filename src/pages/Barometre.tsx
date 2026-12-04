/**
 * /barometre : baromètre public du marché de l'emploi des jeunes diplômés au Gabon,
 * calculé à partir des offres publiées sur PorteCV (fonction job_market_barometer).
 * Les groupes de moins de 3 offres sont masqués côté base pour éviter d'identifier un employeur.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { contractLabel } from "@/lib/jobs";
import { cn } from "@/lib/utils";

interface Barometer {
  period_months: number; total_jobs: number; active_jobs: number; generated_at: string;
  by_sector: { sector: string; jobs: number; median_salary: number | null }[];
  by_contract: { contract: string; jobs: number }[];
  by_city: { city: string; jobs: number }[];
  top_skills: { skill: string; jobs: number }[];
}

const PERIODS = [3, 6, 12];

const Bars = ({ rows, format }: { rows: { label: string; value: number; extra?: string }[]; format?: (n: number) => string }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate" title={r.label}>{r.label}</span>
          <span className="h-2 rounded-full bg-muted" aria-hidden>
            <span className="block h-2 rounded-full bg-primary" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className="tabular-nums text-muted-foreground">{format ? format(r.value) : r.value}{r.extra ? ` · ${r.extra}` : ""}</span>
        </li>
      ))}
    </ul>
  );
};

const Barometre = () => {
  const tx = useTx();
  const { language } = useLanguage();
  const locale = language === "en" ? "en-GB" : "fr-FR";
  const [months, setMonths] = useState(6);
  const [data, setData] = useState<Barometer | null | undefined>(undefined);

  useEffect(() => {
    setData(undefined);
    db.rpc("job_market_barometer", { _months: months }).then(({ data: d, error }: { data: Barometer | null; error: unknown }) => setData(error ? null : d));
  }, [months]);

  const fcfa = (n: number) => `${new Intl.NumberFormat(locale).format(Math.round(n))} FCFA`;
  const empty = (msg: string) => <p className="text-sm text-muted-foreground">{msg}</p>;
  const notEnough = tx("Pas encore assez d'offres (3 minimum par groupe).", "Not enough jobs yet (at least 3 per group).");

  return (
    <PageShell
      docTitle={tx("Baromètre de l'emploi", "Job market barometer")}
      title={tx("Baromètre de l'emploi des jeunes au Gabon", "Youth job market barometer, Gabon")}
      subtitle={tx("Secteurs qui recrutent, salaires médians et compétences demandées, d'après les offres publiées sur PorteCV.", "Sectors hiring, median salaries and skills in demand, based on jobs posted on PorteCV.")}
      description={tx("Salaires médians, secteurs qui recrutent et compétences demandées au Gabon, mis à jour en continu.", "Median salaries, sectors hiring and skills in demand in Gabon, updated continuously.")}
      actions={
        <div className="inline-flex rounded-md border bg-background p-0.5" role="radiogroup" aria-label={tx("Période", "Period")}>
          {PERIODS.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={months === m} onClick={() => setMonths(m)}
              className={cn("rounded px-3 py-1 text-sm", months === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
              {m} {tx("mois", "months")}
            </button>
          ))}
        </div>
      }>
      {data === undefined ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : data === null ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">{tx("Le baromètre sera publié dès que la base de données sera à jour.", "The barometer will be published once the database is up to date.")}</CardContent></Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4"><p className="text-2xl font-semibold tabular-nums">{data.total_jobs}</p><p className="text-xs text-muted-foreground">{tx(`offres publiées sur ${data.period_months} mois`, `jobs posted over ${data.period_months} months`)}</p></Card>
            <Card className="p-4"><p className="text-2xl font-semibold tabular-nums">{data.active_jobs}</p><p className="text-xs text-muted-foreground">{tx("offres encore ouvertes", "jobs still open")}</p></Card>
            <Card className="p-4"><p className="text-2xl font-semibold tabular-nums">{data.by_sector.length}</p><p className="text-xs text-muted-foreground">{tx("secteurs représentés", "sectors represented")}</p></Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">{tx("Salaire médian mensuel par secteur", "Median monthly salary by sector")}</CardTitle></CardHeader>
              <CardContent>
                {data.by_sector.some((s) => s.median_salary)
                  ? <Bars rows={data.by_sector.filter((s) => s.median_salary).map((s) => ({ label: s.sector, value: s.median_salary! }))} format={fcfa} />
                  : empty(notEnough)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">{tx("Secteurs qui recrutent", "Sectors hiring")}</CardTitle></CardHeader>
              <CardContent>{data.by_sector.length ? <Bars rows={data.by_sector.map((s) => ({ label: s.sector, value: s.jobs }))} /> : empty(notEnough)}</CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">{tx("Compétences les plus demandées", "Most requested skills")}</CardTitle></CardHeader>
              <CardContent>{data.top_skills.length ? <Bars rows={data.top_skills.map((s) => ({ label: s.skill, value: s.jobs }))} /> : empty(notEnough)}</CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">{tx("Contrats et villes", "Contracts and cities")}</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {data.by_contract.length ? <Bars rows={data.by_contract.map((c) => ({ label: contractLabel(c.contract, tx), value: c.jobs }))} /> : empty(notEnough)}
                {data.by_city.length > 0 && <Bars rows={data.by_city.map((c) => ({ label: c.city, value: c.jobs }))} />}
              </CardContent>
            </Card>
          </div>

          <p className="text-xs text-muted-foreground">
            {tx("Méthode : offres publiées sur PorteCV pendant la période choisie. Le salaire médian utilise la rémunération minimale des offres mensuelles. Les groupes de moins de 3 offres ne sont pas affichés. Mis à jour le ", "Method: jobs posted on PorteCV during the chosen period. Median salary uses the minimum pay of monthly offers. Groups with fewer than 3 jobs are hidden. Updated on ")}
            {new Date(data.generated_at).toLocaleDateString(locale)}.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm"><Link to="/jobs">{tx("Voir les offres", "Browse jobs")}</Link></Button>
            <Button asChild size="sm" variant="outline"><Link to="/espace-recruteur">{tx("Publier une offre", "Post a job")}</Link></Button>
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default Barometre;
