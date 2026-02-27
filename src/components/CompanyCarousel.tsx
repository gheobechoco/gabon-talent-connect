import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

const companies = [
  { name: "Africashore", logo: "A", tagline: "Solutions digitales", sector: "Tech", jobs: 8, featured: true },
  { name: "GROWTH", logo: "G", tagline: "Gabon Resources", sector: "Mines", jobs: 5, featured: false },
  { name: "Gabon Masuku Mines", logo: "GMM", tagline: "Exploitation minière", sector: "Mines", jobs: 12, featured: false },
  { name: "EP2C", logo: "EP2C", tagline: "Bring on new talents", sector: "RH", jobs: 6, featured: false },
  { name: "Grid Energies", logo: "GE", tagline: "Énergie renouvelable", sector: "Énergie", jobs: 4, featured: false },
  { name: "Humanis", logo: "H", tagline: "Ressources humaines", sector: "RH", jobs: 7, featured: false },
];

const CompanyCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  
  const nonFeaturedCompanies = companies.filter(c => !c.featured);
  const featuredCompany = companies.find(c => c.featured) || companies[0];

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % nonFeaturedCompanies.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + nonFeaturedCompanies.length) % nonFeaturedCompanies.length);
  };

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(next, 3500);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const visibleCompanies = [...nonFeaturedCompanies, ...nonFeaturedCompanies].slice(currentIndex, currentIndex + 4);

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      <div className="flex items-stretch gap-6">
        {/* Featured Company */}
        <motion.div 
          className="flex-shrink-0 w-48 relative"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="absolute -top-3 left-4 z-10">
            <div className="bg-accent text-accent-foreground text-xs font-semibold px-3 py-1 rounded-t-lg">
              L'entreprise à la une
            </div>
          </div>
          <Link to="/espace-recruteur">
            <motion.div 
              className="h-full pt-4 rounded-2xl border-2 border-accent bg-card shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              whileHover={{ scale: 1.02 }}
            >
              <div className="p-6 flex flex-col items-center justify-center h-full">
                <div className="w-20 h-20 rounded-xl bg-accent flex items-center justify-center text-accent-foreground text-2xl font-bold mb-3">
                  {featuredCompany.logo}
                </div>
                <h3 className="font-bold text-foreground text-center text-sm">{featuredCompany.name}</h3>
                <p className="text-xs text-muted-foreground text-center mt-1">{featuredCompany.tagline}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent font-medium">
                  {featuredCompany.jobs} offres <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        <button
          onClick={prev}
          className="p-2 h-fit self-center rounded-full border border-border bg-card hover:bg-muted transition-colors shadow-sm"
        >
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>

        <div className="flex-1 overflow-hidden">
          <div className="flex gap-4">
            <AnimatePresence mode="popLayout">
              {visibleCompanies.map((company, index) => (
                <motion.div
                  key={`${company.name}-${currentIndex}-${index}`}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex-shrink-0 flex-1 min-w-[140px]"
                >
                  <Link to="/espace-recruteur">
                    <motion.div
                      className="h-28 rounded-xl border border-border bg-card flex flex-col items-center justify-center p-4 cursor-pointer hover:border-primary/50 hover:shadow-md transition-all"
                      whileHover={{ y: -5 }}
                    >
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground mb-2">
                        {company.logo}
                      </div>
                      <span className="text-xs font-medium text-foreground text-center truncate w-full">{company.name}</span>
                      <span className="text-[10px] text-muted-foreground text-center truncate w-full mt-0.5">{company.tagline}</span>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <button
          onClick={next}
          className="p-2 h-fit self-center rounded-full border border-border bg-card hover:bg-muted transition-colors shadow-sm"
        >
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <div className="mt-6 text-center">
        <Link to="/espace-recruteur">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1">
            Voir toutes les entreprises <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default CompanyCarousel;
