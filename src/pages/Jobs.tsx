/**
 * /jobs : offres réelles uniquement (pas d'exemples inventés).
 * Chaque carte affiche ce qui manque chez les concurrents : rémunération obligatoire,
 * badge « Entreprise vérifiée » (RCCM/NIF), nombre de candidats, dernière activité du recruteur,
 * partage WhatsApp. Filtres lisibles dans l'URL (?q=, ?city=, ?type=, ?sector=) et alerte e-mail/WhatsApp.
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BadgeCheck, Building2, Clock, MapPin, MessageCircle, Search, Users, Wallet, BarChart3, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JobAlertForm from "@/components/jobs/JobAlertForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/db";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { useSeo, SITE_URL } from "@/lib/seo";
import { CONTRACT_TYPES, contractLabel, formatSalary, norm, timeAgo, whatsappShareUrl } from "@/lib/jobs";
import { cn } from "@/lib/utils";

interface JobRow {
  id: string; title: string; description: string | null; location: string | null; contract_type: string | null;
  salary_min: number | null; salary_max: number | null; salary_period?: string | null; benefits?: string[] | null;
  sector?: string | null; skills_required: string[] | null; created_at: string | null; plan?: string | null;
  companies: { name: string; logo_url: string | null } | null;
}
interface Stats { job_id: string; applicants: number; last_activity_at: string | null; company_verified: boolean }

const Jobs = () => {
  const tx = useTx();
  const { toast } = useToast();
  const { language } = useLanguage();
  const locale = language === "en" ? "en-GB" : "fr-FR";
  const [params, setParams] = useSearchParams();
  const [jobs, setJobs] = useState<JobRow[] | null>(null);
  const [stats, setStats] = useState<Record<string, Stats>>({});
  const [q, setQ] = useState(params.get("q") ?? "");
  const [city, setCity] = useState(params.get("city") ?? "");
  const type = params.get("type") ?? "";
  const sector = params.get("sector") ?? "";

  useSeo({
    title: tx("Offres d'emploi et de stage au Gabon", "Jobs and internships in Gabon"),
    description: tx("Offres vérifiées avec salaire affiché, à Libreville, Port-Gentil et partout au Gabon. Postulez avec votre PorteCV.", "Verified jobs with salaries shown, in Libreville, Port-Gentil and across Gabon. Apply with your PorteCV."),
    path: "/jobs",
  });

  useEffect(() => {
    (async () => {
      const { data } = await db.from("job_postings")
        .select("id, title, description, location, contract_type, salary_min, salary_max, salary_period, benefits, sector, skills_required, created_at, plan, companies(name, logo_url)")
        .eq("status", "active").order("created_at", { ascending: false }).limit(200);
      let rows = (data as JobRow[] | null);
      if (!rows) {
        // Base pas encore migrée : colonnes de base seulement
        const { data: basic, error: basicError } = await db.from("job_postings")
          .select("id, title, description, location, contract_type, salary_min, salary_max, skills_required, created_at, companies(name, logo_url)")
          .eq("status", "active").order("created_at", { ascending: false }).limit(200);
        rows = (basic as JobRow[] | null) ?? [];
        if (basicError) toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger les offres. Réessayez dans un instant.", "Could not load jobs. Please try again shortly."), variant: "destructive" });
      }
      // Annonces payantes (Premium, Illimité) remontées en tête ; ordre chronologique conservé à l'intérieur
      const paid = (j: JobRow) => (j.plan && j.plan !== "basic" ? 1 : 0);
      setJobs([...rows].sort((a, b) => paid(b) - paid(a)));
      if (rows.length) {
        const { data: s } = await db.rpc("job_public_stats", { _job_ids: rows.map((r) => r.id) });
        const map: Record<string, Stats> = {};
        ((s as Stats[]) ?? []).forEach((x) => { map[x.job_id] = x; });
        setStats(map);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (q) next.set("q", q); else next.delete("q");
    if (city) next.set("city", city); else next.delete("city");
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const fq = norm(params.get("q")), fc = norm(params.get("city")), ft = norm(type), fs = norm(sector);
    return (jobs ?? []).filter((j) =>
      (!fq || [j.title, j.description, j.companies?.name, ...(j.skills_required ?? [])].some((v) => norm(v).includes(fq))) &&
      (!fc || norm(j.location).includes(fc)) &&
      (!ft || norm(j.contract_type) === ft) &&
      (!fs || norm(j.sector).includes(fs)));
  }, [jobs, params, type, sector]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <section className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-10 md:py-14">
          <h1 className="max-w-2xl font-display text-3xl font-semibold tracking-tight md:text-4xl">
            {tx("Offres d'emploi et de stage au Gabon", "Jobs and internships in Gabon")}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            {tx("Salaire toujours affiché, entreprises vérifiées, et vous savez où en est votre candidature.", "Salary always shown, verified companies, and you always know where your application stands.")}
          </p>

          <form onSubmit={applySearch} className="mt-6 grid max-w-3xl gap-2 sm:grid-cols-[1fr_220px_auto]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Poste, compétence, entreprise", "Job title, skill, company")} className="pl-9" aria-label={tx("Recherche", "Search")} />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder={tx("Ville", "City")} className="pl-9" aria-label={tx("Ville", "City")} />
            </div>
            <Button type="submit">{tx("Rechercher", "Search")}</Button>
          </form>

          <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label={tx("Type de contrat", "Contract type")}>
            {["", ...CONTRACT_TYPES].map((c) => (
              <button key={c || "all"} type="button" onClick={() => setFilter("type", c)} aria-pressed={type === c}
                className={cn("rounded-full border px-3 py-1 text-sm transition-colors",
                  type === c ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground")}>
                {c ? contractLabel(c, tx) : tx("Tous", "All")}
              </button>
            ))}
            {sector && (
              <button type="button" onClick={() => setFilter("sector", "")} aria-label={tx(`Retirer le filtre secteur : ${sector}`, `Remove sector filter: ${sector}`)} className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-sm">
                {tx("Secteur", "Sector")} : {sector} <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      <main className="container mx-auto flex-1 px-4 py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {jobs === null ? tx("Chargement…", "Loading…") : tx(`${filtered.length} offre${filtered.length > 1 ? "s" : ""}`, `${filtered.length} job${filtered.length > 1 ? "s" : ""}`)}
          </p>
          <Link to="/barometre" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <BarChart3 className="h-4 w-4" />{tx("Baromètre des salaires", "Salary barometer")}
          </Link>
        </div>

        <div className="mb-6 rounded-lg border bg-card p-3">
          <JobAlertForm keywords={params.get("q") ?? ""} location={params.get("city") ?? ""} contractType={type} sector={sector} />
        </div>

        <div className="space-y-3">
          {jobs === null && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-xl" />)}

          {filtered.map((job) => {
            const s = stats[job.id];
            const salary = formatSalary(job.salary_min, job.salary_max, job.salary_period, tx, locale);
            const url = `${SITE_URL}/jobs/${job.id}`;
            return (
              <Card key={job.id} className="p-5 transition-colors hover:border-primary/40">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white">
                    {job.companies?.logo_url
                      ? <img src={job.companies.logo_url} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
                      : <Building2 className="h-5 w-5 text-muted-foreground" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link to={`/jobs/${job.id}`} className="font-medium hover:text-primary hover:underline">{job.title}</Link>
                        <p className="flex items-center gap-1 text-sm text-muted-foreground">
                          {job.companies?.name ?? tx("Entreprise", "Company")}
                          {s?.company_verified && (
                            <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400" title={tx("RCCM et NIF vérifiés par PorteCV", "RCCM and NIF checked by PorteCV")}>
                              <BadgeCheck className="h-4 w-4" /><span className="text-xs">{tx("Vérifiée", "Verified")}</span>
                            </span>
                          )}
                        </p>
                      </div>
                      {job.contract_type && <Badge variant="secondary">{contractLabel(job.contract_type, tx)}</Badge>}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      {job.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>}
                      <span className={cn("flex items-center gap-1", salary && "font-medium text-foreground")}>
                        <Wallet className="h-3.5 w-3.5" />{salary ?? tx("Salaire non communiqué", "Salary not disclosed")}
                      </span>
                      {s && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{tx(`${s.applicants} candidat${s.applicants > 1 ? "s" : ""}`, `${s.applicants} applicant${s.applicants > 1 ? "s" : ""}`)}</span>}
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{tx("Publiée", "Posted")} {timeAgo(job.created_at, tx)}</span>
                    </div>

                    {job.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{job.description}</p>}

                    {(job.benefits?.length || job.skills_required?.length) ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.benefits?.slice(0, 3).map((b) => <Badge key={b} variant="outline" className="border-emerald-200 font-normal text-emerald-800 dark:text-emerald-300">{b}</Badge>)}
                        {job.skills_required?.slice(0, 4).map((k) => <Badge key={k} variant="outline" className="font-normal">{k}</Badge>)}
                      </div>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        {s?.last_activity_at ? tx(`Recruteur actif ${timeAgo(s.last_activity_at, tx)}`, `Recruiter active ${timeAgo(s.last_activity_at, tx)}`) : ""}
                      </span>
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="ghost">
                          <a href={whatsappShareUrl(`${job.title} — ${job.companies?.name ?? ""}`, url)} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="mr-1 h-3.5 w-3.5" />{tx("Partager", "Share")}
                          </a>
                        </Button>
                        <Button asChild size="sm"><Link to={`/jobs/${job.id}`}>{tx("Voir et postuler", "View and apply")}</Link></Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}

          {jobs !== null && filtered.length === 0 && (
            <Card className="p-10 text-center">
              <p className="font-medium">{jobs.length === 0 ? tx("Aucune offre publiée pour le moment.", "No job posted yet.") : tx("Aucune offre ne correspond à ces critères.", "No job matches these filters.")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{tx("Créez une alerte ci-dessus : vous serez prévenu(e) dès qu'une offre arrive.", "Create an alert above: you'll be told as soon as a job comes in.")}</p>
              {jobs.length > 0 && <Button variant="outline" size="sm" className="mt-4" onClick={() => { setQ(""); setCity(""); setParams({}, { replace: true }); }}>{tx("Effacer les filtres", "Clear filters")}</Button>}
            </Card>
          )}
        </div>

        <section className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border bg-muted/30 p-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold">{tx("Vous recrutez ?", "Hiring?")}</h2>
            <p className="text-sm text-muted-foreground">{tx("Publiez une offre et recevez les 10 profils les plus proches de votre besoin, certifiés par leur école.", "Post a job and get the 10 closest profiles, certified by their school.")}</p>
          </div>
          <Button asChild variant="outline"><Link to="/espace-recruteur">{tx("Espace recruteur", "Recruiter area")}</Link></Button>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Jobs;
