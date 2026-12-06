import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Globe,
  Users,
  Briefcase,
  Calendar,
  CircleDollarSign,
  ChevronRight,
  Loader2,
  Link2,
  ExternalLink,
} from "lucide-react";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Company {
  id: string;
  name: string;
  sector: string | null;
  city: string | null;
  country: string | null;
  website: string | null;
  logo_url: string | null;
  description: string | null;
  employee_count: string | null;
  address?: string | null;
  created_at: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  contract_type: string;
  salary_min: number | null;
  salary_max: number | null;
  created_at: string;
  skills_required: string[];
}

const CompanyDetail = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();
  const { user, primaryRole } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!companyId) return;
      setLoading(true);
      setError(null);

      // Seules les entreprises inscrites (identifiant de la table companies) ont une page
      if (!UUID_RE.test(companyId)) {
        setCompany(null);
        setJobs([]);
        setLoading(false);
        return;
      }

      try {
        const { data: companyData, error: companyError } = await supabase
          .from("companies")
          .select("*")
          .eq("id", companyId)
          .maybeSingle();

        if (companyError) throw companyError;
        setCompany(companyData);

        const { data: jobsData, error: jobsError } = await supabase
          .from("job_postings")
          .select("*")
          .eq("company_id", companyId)
          .eq("status", "active")
          .order("created_at", { ascending: false });

        if (jobsError) throw jobsError;
        setJobs(jobsData || []);
      } catch (err) {
        console.error("Erreur chargement entreprise:", err);
        setError("Impossible de charger les informations de cette entreprise.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [companyId]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const isRecruiter = primaryRole === "recruiter";

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-16 text-center">
          <Building2 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-4">Entreprise non trouvée</h1>
          <p className="text-muted-foreground mb-8">
            {error || "L'entreprise que vous cherchez n'existe pas ou a été supprimée."}
          </p>
          <Button onClick={() => navigate("/jobs")}>Retour aux offres</Button>
        </main>
        <Footer />
      </div>
    );
  }

  const activeJobCount = jobs.length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* En-tête de l'entreprise */}
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center mb-8 pb-6 border-b border-border">
            <div className="w-28 h-28 rounded-2xl bg-white dark:bg-muted border border-border flex items-center justify-center overflow-hidden shrink-0 shadow-md">
              {company.logo_url ? (
                <img
                  src={company.logo_url}
                  alt={company.name}
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <Building2 className="w-12 h-12 text-muted-foreground" />
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                {company.name}
              </h1>
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                {company.sector && (
                  <Badge variant="outline" className="text-xs bg-primary/5">
                    {company.sector}
                  </Badge>
                )}
                {company.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {company.city}
                    {company.country && `, ${company.country}`}
                  </span>
                )}
                {company.employee_count && (
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" /> {company.employee_count} employés
                  </span>
                )}
                {activeJobCount > 0 && (
                  <span className="flex items-center gap-1 text-primary">
                    <Briefcase className="w-4 h-4" /> {activeJobCount} offre{activeJobCount > 1 ? "s" : ""} active{activeJobCount > 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {company.website && (
                <Button variant="outline" size="sm" asChild className="gap-2">
                  <a href={company.website} target="_blank" rel="noopener noreferrer">
                    <Globe className="w-4 h-4" /> Site web
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </Button>
              )}
              {isRecruiter && (
                <Button 
                  variant="default" 
                  size="sm" 
                  className="gap-2 bg-primary"
                  onClick={() => navigate(`/recruiter/post-job?company=${company.id}`)}
                >
                  <Briefcase className="w-4 h-4" /> Publier une offre
                </Button>
              )}
            </div>
          </div>

          {/* Description */}
          {company.description && (
            <Card className="p-6 mb-8 bg-muted/30">
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                À propos de {company.name}
              </h2>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {company.description}
              </p>
            </Card>
          )}

          {/* Informations supplémentaires */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {(company.address || company.city) && (
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> Adresse
                </h3>
                <p className="text-foreground">
                  {company.address && <span>{company.address}<br /></span>}
                  {company.city && company.country && `${company.city}, ${company.country}`}
                  {company.city && !company.country && company.city}
                  {!company.city && company.country && company.country}
                </p>
              </Card>
            )}

            {company.website && (
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Link2 className="w-4 h-4" /> Site web
                </h3>
                <a 
                  href={company.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline break-all"
                >
                  {company.website.replace(/^https?:\/\//, '')}
                </a>
              </Card>
            )}

            {company.created_at && (
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> Membre depuis
                </h3>
                <p className="text-foreground">{formatDate(company.created_at)}</p>
              </Card>
            )}
          </div>

          {/* Offres d'emploi */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary" />
                Offres d'emploi
                {activeJobCount > 0 && (
                  <Badge variant="secondary" className="ml-2">{activeJobCount}</Badge>
                )}
              </h2>
              {activeJobCount === 0 && (
                <span className="text-sm text-muted-foreground">Aucune offre active pour le moment</span>
              )}
            </div>

            {jobs.length > 0 ? (
              <div className="space-y-4">
                {jobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <Card className="p-5 hover:shadow-lg transition-shadow hover:border-primary/30 group">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <Link to={`/jobs/${job.id}`}>
                            <h3 className="font-semibold text-lg text-foreground hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                          </Link>
                          <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                            {job.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" /> {job.location}
                              </span>
                            )}
                            {job.contract_type && (
                              <Badge variant="outline" className="text-xs">
                                {job.contract_type}
                              </Badge>
                            )}
                            {job.salary_min && job.salary_max && (
                              <span className="flex items-center gap-1">
                                <CircleDollarSign className="w-4 h-4" />
                                {new Intl.NumberFormat("fr-FR").format(job.salary_min)} -{" "}
                                {new Intl.NumberFormat("fr-FR").format(job.salary_max)} FCFA
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-xs">
                              <Calendar className="w-3 h-3" /> Publiée le {formatDate(job.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                            {job.description}
                          </p>
                          {job.skills_required && job.skills_required.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-3">
                              {job.skills_required.slice(0, 4).map((skill) => (
                                <Badge key={skill} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {job.skills_required.length > 4 && (
                                <span className="text-xs text-muted-foreground">
                                  +{job.skills_required.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <Link to={`/jobs/${job.id}`} className="shrink-0">
                          <Button size="sm" className="gap-1 group-hover:gap-2 transition-all">
                            Voir l'offre <ChevronRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center bg-muted/20">
                <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucune offre d'emploi active</p>
                <p className="text-muted-foreground mb-6">
                  Cette entreprise n'a pas d'offres d'emploi publiées pour le moment.
                </p>
                {isRecruiter && (
                  <Button 
                    variant="outline" 
                    className="gap-2"
                    onClick={() => navigate(`/recruiter/post-job?company=${company.id}`)}
                  >
                    <Briefcase className="w-4 h-4" /> Publier une offre
                  </Button>
                )}
              </Card>
            )}
          </div>

          {/* Espace recruteur */}
          {!isRecruiter && (
            <Card className="mt-8 p-6 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">Vous recrutez pour {company.name} ?</h3>
                  <p className="text-muted-foreground text-sm">
                    Publiez vos offres d'emploi et accédez à notre vivier de talents certifiés.
                  </p>
                </div>
                <Button 
                  variant="default" 
                  className="gap-2 bg-primary hover:bg-primary/90"
                  onClick={() => navigate("/espace-recruteur")}
                >
                  <Building2 className="w-4 h-4" /> Espace Recruteur
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default CompanyDetail;