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
import { Search, MapPin, Clock, ChevronRight, Briefcase, Building2 } from "lucide-react";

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
    company: "OGLOW Petroleum",
    companyInitials: "OG",
    companyColor: "bg-accent",
    location: "Libreville",
    contract_type: "Stage",
    duration: "6 mois",
    description: "Rejoignez notre équipe dynamique pour participer au déploiement de la stratégie...",
    skills: ["Social Media", "Content Creation", "Analyse Data"],
    score: 92,
  },
  {
    id: "2",
    title: "Stagiaire Assistant Consultant Junior",
    company: "ECOMA",
    companyInitials: "E.",
    companyColor: "bg-primary",
    location: "Libreville",
    contract_type: "Stage",
    duration: "3 mois",
    description: "Intégrez un cabinet de conseil leader pour accompagner la croissance des PME au...",
    skills: ["Management", "Stratégie"],
    score: 85,
  },
  {
    id: "3",
    title: "Stagiaire Développeur Fullstack",
    company: "TechInnov Gabon",
    companyInitials: "</>",
    companyColor: "bg-emerald-600",
    location: "Libreville / Remote",
    contract_type: "Stage",
    duration: "6 mois",
    description: "Participez au développement de solutions SaaS innovantes au sein d'une startup en...",
    skills: ["React", "Node.js", "MongoDB"],
    score: 78,
  },
];

const Jobs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Stage");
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

  const contractFilters = ["Stage", "CDI", "CDD", "Alternance", "Freelance"];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="gradient-hero text-primary-foreground py-10 lg:py-16">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3">Offres d'emploi</h1>
              <p className="text-primary-foreground/80 text-lg mb-8 max-w-lg mx-auto">
                Trouvez votre prochain emploi au Gabon et en Afrique Centrale
              </p>

              <div className="max-w-xl mx-auto space-y-3">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/60" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Poste, compétence..."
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
            </motion.div>
          </div>
        </section>

        {/* Filters */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {contractFilters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeFilter === f
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {mockJobs.length + dbJobs.length} offres de {activeFilter.toLowerCase()} trouvées
          </p>
        </div>

        {/* Job Cards */}
        <div className="container mx-auto px-4 pb-12 space-y-4">
          {mockJobs.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-5 rounded-2xl border-0 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl ${job.companyColor} text-white flex items-center justify-center font-bold text-sm shrink-0`}>
                    {job.companyInitials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-foreground">{job.title}</h3>
                        <p className="text-sm text-muted-foreground">{job.company}</p>
                      </div>
                      <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs shrink-0">
                        ⚡ {job.score}% Match
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.location}
                      </span>
                      <Badge variant="outline" className="text-[10px] border-accent text-accent font-semibold px-2">
                        {job.contract_type}
                      </Badge>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {job.duration}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.skills.map((s) => (
                        <Badge key={s} variant="outline" className="text-[11px] bg-muted/50">
                          {s}
                        </Badge>
                      ))}
                    </div>

                    <Link to={`/jobs/${job.id}`}>
                      <Button className="w-full mt-4 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold gap-2">
                        Consulter l'offre <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}

          {/* DB jobs */}
          {dbJobs.map((job, i) => (
            <Card key={job.id} className="p-5 rounded-2xl border-0 shadow-md">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground">{job.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>}
                    {job.contract_type && <Badge variant="outline" className="text-[10px]">{job.contract_type}</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>
                  {job.skills_required?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.skills_required.slice(0, 4).map((s) => (
                        <Badge key={s} variant="outline" className="text-[11px]">{s}</Badge>
                      ))}
                    </div>
                  )}
                  <Link to={`/jobs/${job.id}`}>
                    <Button className="w-full mt-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold gap-2">
                      Consulter l'offre <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Jobs;
