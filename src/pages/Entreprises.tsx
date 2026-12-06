/**
 * /entreprises : les entreprises réellement inscrites sur PorteCV (table companies, lecture publique),
 * avec leur nombre d'offres actives. Aucune entreprise ni chiffre de démonstration.
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Building2, MapPin, Briefcase, Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTx } from "@/contexts/LanguageContext";
import { useSeo } from "@/lib/seo";

interface CompanyRow {
  id: string;
  name: string;
  sector: string | null;
  city: string | null;
  logo_url: string | null;
  description: string | null;
}

const Entreprises = () => {
  const tx = useTx();
  const [companies, setCompanies] = useState<CompanyRow[] | null>(null);
  const [jobCounts, setJobCounts] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState<string>("");
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useSeo({
    title: tx("Entreprises qui recrutent sur PorteCV", "Companies hiring on PorteCV"),
    description: tx("Les entreprises inscrites sur PorteCV et leurs offres de stage et d'emploi au Gabon.", "Companies registered on PorteCV and their internship and job offers in Gabon."),
  });

  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    setCompanies(null);
    (async () => {
      const [{ data, error }, { data: jobs }] = await Promise.all([
        supabase.from("companies").select("id, name, sector, city, logo_url, description").order("name"),
        supabase.from("job_postings").select("company_id").eq("status", "active"),
      ]);
      if (cancelled) return;
      if (error) {
        setLoadError(true);
        setCompanies([]);
        return;
      }
      const counts: Record<string, number> = {};
      for (const j of jobs ?? []) if (j.company_id) counts[j.company_id] = (counts[j.company_id] ?? 0) + 1;
      setJobCounts(counts);
      // Entreprises qui recrutent en premier
      setCompanies(((data as CompanyRow[]) ?? []).sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0)));
    })();
    return () => { cancelled = true; };
  }, [attempt]);

  const sectors = useMemo(
    () => [...new Set((companies ?? []).map((c) => c.sector).filter((s): s is string => !!s))].sort(),
    [companies],
  );

  const q = searchTerm.trim().toLowerCase();
  const filtered = (companies ?? []).filter((c) => {
    const matchesSearch = !q || c.name.toLowerCase().includes(q) || (c.sector ?? "").toLowerCase().includes(q) || (c.city ?? "").toLowerCase().includes(q);
    const matchesSector = !selectedSector || c.sector === selectedSector;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-foreground mb-2">{tx("Entreprises sur PorteCV", "Companies on PorteCV")}</h1>
          <p className="text-muted-foreground mb-6">
            {tx("Les entreprises inscrites qui publient leurs offres de stage et d'emploi.", "Registered companies posting their internship and job offers.")}
          </p>

          {companies === null ? (
            <div className="flex justify-center py-16" role="status">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} />
            </div>
          ) : loadError ? (
            <div className="rounded-lg border p-8 text-center">
              <p className="font-medium">{tx("La liste n'a pas pu être chargée", "The list could not be loaded")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{tx("Vérifiez votre connexion puis réessayez.", "Check your connection and try again.")}</p>
              <Button className="mt-5" size="sm" onClick={() => setAttempt((n) => n + 1)}>{tx("Réessayer", "Try again")}</Button>
            </div>
          ) : companies.length === 0 ? (
            <div className="rounded-lg border p-8 text-center">
              <Building2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden />
              <p className="font-medium">{tx("Aucune entreprise inscrite pour l'instant", "No companies registered yet")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{tx("Soyez la première : l'annonce de stage est gratuite et reste en ligne 60 jours.", "Be the first: internship listings are free and stay online for 60 days.")}</p>
              <Button className="mt-5" asChild>
                <Link to="/publier-annonce"><Send className="mr-1.5 h-4 w-4" />{tx("Publier une offre", "Post a job")}</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder={tx("Rechercher une entreprise, un secteur, une ville", "Search a company, sector or city")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    aria-label={tx("Rechercher une entreprise", "Search a company")}
                  />
                </div>
                {sectors.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                    {["", ...sectors].map((sector) => (
                      <Button
                        key={sector || "all"}
                        variant={selectedSector === sector ? "default" : "outline"}
                        size="sm"
                        aria-pressed={selectedSector === sector}
                        onClick={() => setSelectedSector(sector)}
                        className="whitespace-nowrap"
                      >
                        {sector || tx("Tous", "All")}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {filtered.length === 0 ? (
                <div className="text-center py-12">
                  <Building2 className="w-10 h-10 mx-auto text-muted-foreground mb-3" aria-hidden />
                  <p className="text-muted-foreground">{tx("Aucune entreprise ne correspond à votre recherche.", "No company matches your search.")}</p>
                </div>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filtered.map((company) => {
                    const count = jobCounts[company.id] ?? 0;
                    return (
                      <li key={company.id}>
                        <Link to={`/entreprise/${company.id}`} className="block h-full">
                          <Card className="h-full p-5 transition-colors hover:border-primary/40">
                            <div className="flex items-center gap-4">
                              <div className="flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-lg border bg-white p-1.5 dark:bg-muted">
                                {company.logo_url
                                  ? <img src={company.logo_url} alt="" className="h-full w-full object-contain" loading="lazy" />
                                  : <Building2 className="h-6 w-6 text-muted-foreground" aria-hidden />}
                              </div>
                              <div className="min-w-0">
                                <h2 className="truncate font-semibold">{company.name}</h2>
                                {company.description && <p className="line-clamp-1 text-sm text-muted-foreground">{company.description}</p>}
                              </div>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                              {company.sector && <Badge variant="outline" className="text-xs">{company.sector}</Badge>}
                              {company.city && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" aria-hidden />{company.city}</span>}
                              <span className={count > 0 ? "flex items-center gap-1 text-primary tabular-nums" : "flex items-center gap-1 tabular-nums"}>
                                <Briefcase className="h-3 w-3" aria-hidden />
                                {count > 0
                                  ? tx(`${count} offre${count > 1 ? "s" : ""} en ligne`, `${count} open job${count > 1 ? "s" : ""}`)
                                  : tx("Aucune offre en ce moment", "No open jobs right now")}
                              </span>
                            </div>
                          </Card>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Entreprises;
