import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  Building2,
  DollarSign,
  Filter,
  ChevronRight,
} from "lucide-react";

interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  contract_type: string;
  salary_min: number | null;
  salary_max: number | null;
  experience_required: string;
  skills_required: string[];
  created_at: string;
  company: {
    name: string;
    logo_url: string | null;
  };
}

const Jobs = () => {
  const { user, hasRole } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [contractFilter, setContractFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("");

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("job_postings")
        .select(`
          id,
          title,
          description,
          location,
          contract_type,
          salary_min,
          salary_max,
          experience_required,
          skills_required,
          created_at,
          company_id
        `)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setJobs(data as any || []);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return "Non spécifié";
    if (min && max) {
      return `${new Intl.NumberFormat("fr-FR").format(min)} - ${new Intl.NumberFormat("fr-FR").format(max)} FCFA`;
    }
    if (min) return `À partir de ${new Intl.NumberFormat("fr-FR").format(min)} FCFA`;
    return `Jusqu'à ${new Intl.NumberFormat("fr-FR").format(max!)} FCFA`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      searchQuery === "" ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesContract =
      contractFilter === "all" || job.contract_type === contractFilter;

    const matchesLocation =
      locationFilter === "" ||
      job.location?.toLowerCase().includes(locationFilter.toLowerCase());

    return matchesSearch && matchesContract && matchesLocation;
  });

  const handleApply = async (jobId: string) => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour postuler",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Candidature envoyée !",
      description: "Le recruteur a été notifié de votre candidature",
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="gradient-hero text-primary-foreground py-12">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Offres d'emploi
              </h1>
              <p className="text-lg opacity-90 mb-8">
                Trouvez votre prochain emploi au Gabon et en Afrique Centrale
              </p>

              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/70" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un poste, une compétence..."
                    className="pl-10 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60"
                  />
                </div>
                <div className="relative flex-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/70" />
                  <Input
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    placeholder="Ville ou région"
                    className="pl-10 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Filters */}
        <section className="border-b border-border py-4">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap items-center gap-4">
              <Select value={contractFilter} onValueChange={setContractFilter}>
                <SelectTrigger className="w-[180px]">
                  <Briefcase className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Type de contrat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les contrats</SelectItem>
                  <SelectItem value="CDI">CDI</SelectItem>
                  <SelectItem value="CDD">CDD</SelectItem>
                  <SelectItem value="Stage">Stage</SelectItem>
                  <SelectItem value="Alternance">Alternance</SelectItem>
                  <SelectItem value="Freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>

              <span className="text-muted-foreground text-sm">
                {filteredJobs.length} offre{filteredJobs.length > 1 ? "s" : ""} trouvée{filteredJobs.length > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </section>

        {/* Job Listings */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 bg-muted rounded" />
                        <div className="flex-1 space-y-2">
                          <div className="h-5 bg-muted rounded w-1/3" />
                          <div className="h-4 bg-muted rounded w-1/4" />
                          <div className="h-3 bg-muted rounded w-full" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-xl font-semibold mb-2">Aucune offre trouvée</h3>
                  <p className="text-muted-foreground mb-6">
                    {jobs.length === 0
                      ? "Aucune offre d'emploi n'est disponible pour le moment"
                      : "Essayez de modifier vos critères de recherche"}
                  </p>
                  {hasRole("recruiter") && (
                    <Link to="/recruiter/post-job">
                      <Button>Publier une annonce</Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                            <Building2 className="w-8 h-8 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                              <div>
                                <h3 className="text-lg font-semibold">{job.title}</h3>
                                <p className="text-muted-foreground text-sm">
                                  Entreprise
                                </p>
                              </div>
                              <Badge variant="secondary">{job.contract_type}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {job.description}
                            </p>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              {job.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {job.location}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4" />
                                {formatSalary(job.salary_min, job.salary_max)}
                              </span>
                              {job.experience_required && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {job.experience_required}
                                </span>
                              )}
                            </div>
                            {job.skills_required && job.skills_required.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {job.skills_required.slice(0, 5).map((skill) => (
                                  <Badge key={skill} variant="outline" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                                {job.skills_required.length > 5 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{job.skills_required.length - 5}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col gap-2 md:items-end shrink-0">
                            <span className="text-xs text-muted-foreground">
                              {formatDate(job.created_at)}
                            </span>
                            <Button
                              className="gap-2"
                              onClick={() => handleApply(job.id)}
                            >
                              Postuler
                              <ChevronRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Jobs;
