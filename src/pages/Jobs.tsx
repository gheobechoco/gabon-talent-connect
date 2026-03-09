import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Search, MapPin, Clock, ChevronRight, Building2, TrendingUp, Users, Zap } from "lucide-react";
import OnboardingOverlay, { type OnboardingStep } from "@/components/onboarding/OnboardingOverlay";

// Company logos
import gabonOilLogo from "@/assets/companies/gabon-oil.png";
import afrijetLogo from "@/assets/companies/afrijet.png";
import ecole241Logo from "@/assets/companies/ecole241.png";
import ortecLogo from "@/assets/Ortec-Group.png";
import sogaraLogo from "@/assets/Sogara.png";
import speLogo from "@/assets/SPE-Gabon.png";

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
}

const mockJobs = [
  {
    id: "1",
    title: "Stagiaire Assistant Marketing",
    company: "Gabon Oil Company",
    logo: gabonOilLogo,
    location: "Libreville",
    contract_type: "Stage",
    duration: "6 mois",
    description: "Rejoignez notre équipe dynamique pour participer au déploiement de la stratégie marketing digitale de la Société Nationale des Hydrocarbures du Gabon.",
    skills: ["Social Media", "Content Creation", "Analyse Data"],
    score: 92,
    salary: "250 000 FCFA/mois",
    posted: "Il y a 2 jours",
  },
  {
    id: "2",
    title: "Stagiaire Assistant Consultant Junior",
    company: "Afrijet Business Service",
    logo: afrijetLogo,
    location: "Libreville",
    contract_type: "Stage",
    duration: "3 mois",
    description: "Intégrez la compagnie aérienne leader du Gabon pour accompagner l'équipe consulting sur des projets d'envergure régionale.",
    skills: ["Management", "Stratégie", "PowerPoint"],
    score: 85,
    salary: "200 000 FCFA/mois",
    posted: "Il y a 3 jours",
  },
  {
    id: "3",
    title: "Stagiaire Développeur Fullstack",
    company: "Ecole 241",
    logo: ecole241Logo,
    location: "Libreville / Remote",
    contract_type: "Stage",
    duration: "6 mois",
    description: "Participez au développement de solutions EdTech innovantes au sein de la première école de code du Gabon.",
    skills: ["React", "Node.js", "MongoDB"],
    score: 78,
    salary: "300 000 FCFA/mois",
    posted: "Il y a 5 jours",
  },
  {
    id: "4",
    title: "Technicien HSE Junior",
    company: "SOGARA",
    logo: sogaraLogo,
    location: "Port-Gentil",
    contract_type: "CDD",
    duration: "12 mois",
    description: "Rejoignez la raffinerie gabonaise pour assurer le suivi des normes de sécurité et d'environnement sur les installations industrielles.",
    skills: ["HSE", "Audit", "Normes ISO"],
    score: 74,
    salary: "450 000 FCFA/mois",
    posted: "Il y a 1 semaine",
  },
  {
    id: "5",
    title: "Ingénieur Maintenance Industrielle",
    company: "Ortec Group Gabon",
    logo: ortecLogo,
    location: "Port-Gentil",
    contract_type: "CDI",
    duration: "Permanent",
    description: "Prenez en charge la maintenance préventive et curative des équipements industriels sur les sites pétroliers offshore et onshore.",
    skills: ["Mécanique", "Électricité", "SAP"],
    score: 70,
    salary: "800 000 FCFA/mois",
    posted: "Il y a 1 semaine",
  },
  {
    id: "6",
    title: "Stagiaire Géosciences",
    company: "SPE Gabon",
    logo: speLogo,
    location: "Libreville",
    contract_type: "Stage",
    duration: "4 mois",
    description: "Participez aux travaux d'exploration et d'analyse géologique au sein de la Society of Petroleum Engineers, section Gabon.",
    skills: ["Géologie", "Petrel", "Analyse"],
    score: 68,
    salary: "200 000 FCFA/mois",
    posted: "Il y a 2 semaines",
  },
];

const onboardingSteps: OnboardingStep[] = [
  {
    target: "[data-onboarding='search']",
    title: "Recherchez votre offre idéale",
    description: "Tapez un poste, une compétence ou un mot-clé pour trouver les offres qui vous correspondent.",
    icon: "🔍",
    position: "bottom",
  },
  {
    target: "[data-onboarding='filters']",
    title: "Filtrez par type de contrat",
    description: "Sélectionnez le type de contrat souhaité : Stage, CDI, CDD, Alternance ou Freelance.",
    icon: "🎯",
    position: "bottom",
  },
  {
    target: "[data-onboarding='job-card']",
    title: "Découvrez les offres",
    description: "Chaque carte affiche l'entreprise, le lieu, les compétences requises et votre score de compatibilité.",
    icon: "📋",
    position: "right",
  },
  {
    target: "[data-onboarding='match-badge']",
    title: "Score de compatibilité",
    description: "Ce pourcentage indique à quel point votre profil correspond à l'offre. Plus il est élevé, plus vos chances sont grandes !",
    icon: "⚡",
    position: "left",
  },
];

const Jobs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Tous");
  const [dbJobs, setDbJobs] = useState<JobPosting[]>([]);

  useEffect(() => {
    const fetchJobs = async () => {
      const { data } = await supabase
        .from("job_postings")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });
      if (data) setDbJobs(data);
    };
    fetchJobs();
  }, []);

  const contractFilters = ["Tous", "Stage", "CDI", "CDD", "Alternance", "Freelance"];

  const filteredMockJobs = mockJobs.filter((job) => {
    const matchesSearch =
      !searchQuery ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLocation =
      !locationQuery || job.location.toLowerCase().includes(locationQuery.toLowerCase());
    const matchesFilter = activeFilter === "Tous" || job.contract_type === activeFilter;
    return matchesSearch && matchesLocation && matchesFilter;
  });

  const totalJobs = filteredMockJobs.length + dbJobs.length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <OnboardingOverlay steps={onboardingSteps} storageKey="jobs-page" />

      <main className="flex-1">
        {/* Hero */}
        <section className="gradient-hero text-primary-foreground py-12 lg:py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-2xl mx-auto"
            >
              <Badge className="bg-accent/20 text-accent border-accent/30 mb-4 px-3 py-1">
                <Zap className="w-3 h-3 mr-1" /> Matching IA activé
              </Badge>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3">
                Trouvez votre <span className="text-accent">prochain stage</span>
              </h1>
              <p className="text-primary-foreground/70 text-lg mb-8">
                Offres d'emploi et stages au Gabon et en Afrique Centrale
              </p>

              <div className="max-w-xl mx-auto space-y-3" data-onboarding="search">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/60" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Poste, compétence, entreprise..."
                    className="pl-12 h-12 rounded-xl bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50 text-base"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/60" />
                  <Input
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Ville ou région"
                    className="pl-12 h-12 rounded-xl bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50 text-base"
                  />
                </div>
                <Button className="w-full h-12 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base gap-2">
                  <Search className="w-5 h-5" />
                  Rechercher
                </Button>
              </div>

              {/* Stats */}
              <div className="flex justify-center gap-8 mt-8 text-sm">
                <div className="flex items-center gap-2 text-primary-foreground/70">
                  <TrendingUp className="w-4 h-4 text-accent" />
                  <span><strong className="text-primary-foreground">{mockJobs.length + dbJobs.length}</strong> offres actives</span>
                </div>
                <div className="flex items-center gap-2 text-primary-foreground/70">
                  <Building2 className="w-4 h-4 text-accent" />
                  <span><strong className="text-primary-foreground">6</strong> entreprises</span>
                </div>
                <div className="flex items-center gap-2 text-primary-foreground/70">
                  <Users className="w-4 h-4 text-accent" />
                  <span><strong className="text-primary-foreground">120+</strong> candidats</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Filters */}
        <div className="container mx-auto px-4 py-5" data-onboarding="filters">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {contractFilters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  activeFilter === f
                    ? "bg-accent text-accent-foreground shadow-md shadow-accent/20"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            <strong className="text-foreground">{totalJobs}</strong> offre{totalJobs > 1 ? "s" : ""} trouvée{totalJobs > 1 ? "s" : ""}
            {activeFilter !== "Tous" && ` en ${activeFilter.toLowerCase()}`}
          </p>
        </div>

        {/* Job Cards */}
        <div className="container mx-auto px-4 pb-16 space-y-4">
          {filteredMockJobs.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              {...(i === 0 ? { "data-onboarding": "job-card" } : {})}
            >
              <Card className="p-5 rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-accent/20 transition-all duration-300 group">
                <div className="flex items-start gap-4">
                  {/* Company logo */}
                  <div className="w-14 h-14 rounded-xl bg-muted/50 border border-border/50 flex items-center justify-center shrink-0 overflow-hidden group-hover:border-accent/30 transition-colors">
                    <img
                      src={job.logo}
                      alt={job.company}
                      className="w-full h-full object-contain p-1.5 rounded-xl"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-foreground group-hover:text-accent transition-colors">
                          {job.title}
                        </h3>
                        <p className="text-sm text-muted-foreground font-medium">{job.company}</p>
                      </div>
                      <div {...(i === 0 ? { "data-onboarding": "match-badge" } : {})}>
                        <Badge
                          className={`shrink-0 text-xs font-bold px-2.5 py-1 ${
                            job.score >= 85
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : job.score >= 70
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          ⚡ {job.score}% Match
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.location}
                      </span>
                      <Badge variant="outline" className="text-[10px] border-accent/50 text-accent font-semibold px-2">
                        {job.contract_type}
                      </Badge>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {job.duration}
                      </span>
                      {job.salary && (
                        <span className="text-foreground/70 font-medium">💰 {job.salary}</span>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.skills.map((s) => (
                        <Badge key={s} variant="outline" className="text-[11px] bg-muted/50 hover:bg-accent/10 transition-colors">
                          {s}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <span className="text-xs text-muted-foreground">{job.posted}</span>
                      <Link to={`/jobs/${job.id}`}>
                        <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold gap-1 h-9 px-5">
                          Postuler <ChevronRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}

          {/* DB jobs */}
          {dbJobs.map((job) => (
            <Card key={job.id} className="p-5 rounded-2xl border border-border/50 shadow-sm hover:shadow-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground">{job.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.location}
                      </span>
                    )}
                    {job.contract_type && (
                      <Badge variant="outline" className="text-[10px]">
                        {job.contract_type}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>
                  {job.skills_required?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.skills_required.slice(0, 4).map((s) => (
                        <Badge key={s} variant="outline" className="text-[11px]">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-end mt-3">
                    <Link to={`/jobs/${job.id}`}>
                      <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold gap-1">
                        Postuler <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {filteredMockJobs.length === 0 && dbJobs.length === 0 && (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground">Aucune offre trouvée pour ces critères.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(""); setLocationQuery(""); setActiveFilter("Tous"); }} className="mt-4">
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Jobs;
