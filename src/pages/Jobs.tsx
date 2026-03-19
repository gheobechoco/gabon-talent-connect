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
import {
  Search,
  MapPin,
  Clock,
  ChevronRight,
  Building2,
  TrendingUp,
  Users,
  Zap,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  Award,
  CircleDollarSign
} from "lucide-react";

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

  const benefits = [
    { icon: Users, text: "Accédez à un vivier de talents certifiés" },
    { icon: Award, text: "Recevez des candidatures qualifiées" },
    { icon: TrendingUp, text: "Suivez vos recrutements en temps réel" },
    { icon: Building2, text: "Gagnez en visibilité auprès des écoles" }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950" />
        
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/30 to-cyan-500/20 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-full blur-3xl"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <motion.div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-6 py-2.5 mb-8 shadow-lg shadow-white/5"
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold text-white">Matching IA activé</span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight text-white">
              Trouvez votre{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                prochain stage
              </span>
            </h1>
            
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Offres d'emploi et stages au Gabon et en Afrique Centrale
            </p>

            <div className="max-w-xl mx-auto space-y-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400 z-10" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Poste, compétence, entreprise..."
                  className="pl-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/50 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 transition-all"
                />
              </div>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400 z-10" />
                <Input
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="Ville ou région"
                  className="pl-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/50 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 transition-all"
                />
              </div>
              <Button className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold text-base gap-2 border-0 shadow-lg shadow-blue-500/25">
                <Search className="w-5 h-5" />
                Rechercher
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-6 md:gap-8 mt-8">
              <div className="flex items-center gap-2 text-white/70">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                <span><strong className="text-white">{mockJobs.length + dbJobs.length}</strong> offres actives</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <Building2 className="w-5 h-5 text-blue-400" />
                <span><strong className="text-white">6</strong> entreprises</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <Users className="w-5 h-5 text-blue-400" />
                <span><strong className="text-white">120+</strong> candidats</span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 80C1200 80 1320 70 1380 65L1440 60V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="currentColor" className="text-background"/>
          </svg>
        </div>
      </section>

      {/* Filtres */}
      <div className="container mx-auto px-4 py-5 relative z-10">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {contractFilters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                activeFilter === f
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/20"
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

      {/* Cartes des offres - agrandies */}
      <div className="container mx-auto px-4 pb-16 space-y-4">
        {filteredMockJobs.map((job, i) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="p-6 rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-blue-500/30 transition-all duration-300 group bg-gradient-to-br from-card to-muted/50 backdrop-blur-sm">
              <div className="flex items-start gap-5">
                {/* Logo entreprise plus grand */}
                <div className="w-20 h-20 rounded-xl bg-white dark:bg-muted border border-border/50 flex items-center justify-center shrink-0 overflow-hidden group-hover:border-blue-500/30 transition-colors p-2">
                  <img
                    src={job.logo}
                    alt={job.company}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-lg text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {job.title}
                      </h3>
                      <p className="text-base text-muted-foreground font-medium">{job.company}</p>
                    </div>
                    <Badge
                      className={`shrink-0 text-xs font-bold px-3 py-1 flex items-center ${
                        job.score >= 85
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : job.score >= 70
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Zap className="w-3 h-3 mr-1" />
                      {job.score}% Match
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {job.location}
                    </span>
                    <Badge variant="outline" className="text-xs border-blue-500/50 text-blue-600 dark:text-blue-400 font-semibold px-2 py-0.5">
                      {job.contract_type}
                    </Badge>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {job.duration}
                    </span>
                    {job.salary && (
                      <span className="text-foreground/70 font-medium flex items-center">
                        <CircleDollarSign className="w-4 h-4 mr-1" />
                        {job.salary}
                      </span>
                    )}
                  </div>

                  <p className="text-base text-muted-foreground mt-3 line-clamp-2">{job.description}</p>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {job.skills.map((s) => (
                      <Badge key={s} variant="outline" className="text-xs bg-muted/50 hover:bg-blue-500/10 transition-colors px-3 py-1">
                        {s}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-5">
                    <span className="text-sm text-muted-foreground">{job.posted}</span>
                    <Link to={`/jobs/${job.id}`}>
                      <Button size="default" className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold gap-1 px-6 py-2 border-0 shadow-md">
                        Postuler <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}

        {/* Offres depuis la base de données */}
        {dbJobs.map((job) => (
          <Card key={job.id} className="p-6 rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-blue-500/30 transition-all bg-gradient-to-br from-card to-muted/50">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 flex items-center justify-center shrink-0">
                <Building2 className="w-8 h-8 text-blue-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-foreground">{job.title}</h3>
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                  {job.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {job.location}
                    </span>
                  )}
                  {job.contract_type && (
                    <Badge variant="outline" className="text-xs border-blue-500/50 text-blue-600 dark:text-blue-400">
                      {job.contract_type}
                    </Badge>
                  )}
                </div>
                <p className="text-base text-muted-foreground mt-3 line-clamp-2">{job.description}</p>
                {job.skills_required?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {job.skills_required.slice(0, 4).map((s) => (
                      <Badge key={s} variant="outline" className="text-xs px-3 py-1">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex justify-end mt-4">
                  <Link to={`/jobs/${job.id}`}>
                    <Button size="default" className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold gap-1 px-6 py-2 border-0 shadow-md">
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

      {/* Section "Pour les recruteurs" */}
      <section className="py-16 lg:py-20 bg-gradient-to-br from-blue-50/50 via-cyan-50/30 to-indigo-50/50 dark:from-blue-950/20 dark:via-cyan-950/10 dark:to-indigo-950/20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              >
                <Briefcase className="w-4 h-4" />
                Pour les recruteurs
              </motion.span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6 text-foreground">
                Vous recrutez ? Publiez vos offres
              </h2>
              <p className="text-muted-foreground mb-6">
                Rejoignez les entreprises qui trouvent leurs talents sur PorteCV. Accédez à des profils certifiés et qualifiés.
              </p>
              <ul className="space-y-3 mb-8">
                {benefits.map((benefit, index) => (
                  <motion.li 
                    key={index} 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/25">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground font-medium">{benefit.text}</span>
                  </motion.li>
                ))}
              </ul>
              <Link to="/espace-recruteur">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-0 shadow-lg shadow-blue-500/25">
                  <Building2 className="w-5 h-5" />
                  Espace Recruteur
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <motion.div 
              className="relative"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 border-0 shadow-2xl bg-gradient-to-br from-card via-card to-blue-500/5 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-transparent dark:from-white/5 pointer-events-none" />
                <div className="relative text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 mx-auto flex items-center justify-center shadow-xl shadow-blue-500/30">
                    <Briefcase className="w-10 h-10 text-white" />
                  </div>
                  <p className="text-xl font-bold text-foreground">Vous êtes recruteur ?</p>
                  <p className="text-sm text-muted-foreground">
                    Publiez vos offres et accédez à des milliers de profils certifiés.
                  </p>
                  <Link to="/contact">
                    <Button variant="outline" size="lg" className="border-2 border-blue-500/30 hover:bg-blue-500/10">
                      Nous contacter
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Jobs;