import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

// Import des images depuis les assets
import airFrance from "@/assets/Air-France.jpg";
import assalaGabon from "@/assets/Assala-Gabon.png";
import gabonaiseChimie from "@/assets/Gabonaise-chimie.png";
import gmiSarl from "@/assets/GMI-Sarl.jfif";
import ortecGroup from "@/assets/Ortec-Group.png";
import sogara from "@/assets/Sogara.png";
import speGabon from "@/assets/SPE-Gabon.png";

const companies = [
  { 
    name: "Air France", 
    logo: airFrance, 
    tagline: "Compagnie aérienne internationale", 
    sector: "Transport", 
    jobs: 12, 
    featured: true 
  },
  { 
    name: "Assala Gabon", 
    logo: assalaGabon, 
    tagline: "Exploitation pétrolière", 
    sector: "Énergie", 
    jobs: 8, 
    featured: false 
  },
  { 
    name: "Gabonaise Chimie", 
    logo: gabonaiseChimie, 
    tagline: "Industrie chimique", 
    sector: "Industrie", 
    jobs: 5, 
    featured: false 
  },
  { 
    name: "GMI Sarl", 
    logo: gmiSarl, 
    tagline: "Génie civil & BTP", 
    sector: "Construction", 
    jobs: 15, 
    featured: false 
  },
  { 
    name: "Ortec Group", 
    logo: ortecGroup, 
    tagline: "Services aux entreprises", 
    sector: "Services", 
    jobs: 9, 
    featured: false 
  },
  { 
    name: "Sogara", 
    logo: sogara, 
    tagline: "Raffinage pétrolier", 
    sector: "Énergie", 
    jobs: 7, 
    featured: false 
  },
  { 
    name: "SPE Gabon", 
    logo: speGabon, 
    tagline: "Société du patrimoine", 
    sector: "Pétrole", 
    jobs: 4, 
    featured: false 
  },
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

  // Défilement automatique toutes les 4 secondes
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(next, 4000);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  // Pour afficher 4 entreprises à la fois (en boucle)
  const getVisibleCompanies = () => {
    const total = nonFeaturedCompanies.length;
    const visible = [];
    for (let i = 0; i < 4; i++) {
      const index = (currentIndex + i) % total;
      visible.push(nonFeaturedCompanies[index]);
    }
    return visible;
  };

  const visibleCompanies = getVisibleCompanies();

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      <div className="flex items-stretch gap-4">
        {/* Featured Company - Air France à la une - LÉGÈREMENT AGRANDIE */}
        <motion.div 
          className="flex-shrink-0 w-60 relative"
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
              className="h-full pt-4 rounded-2xl border-2 border-accent bg-card shadow-lg overflow-hidden hover:shadow-xl transition-all"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <div className="p-5 flex flex-col items-center justify-center h-full">
                <div className="w-24 h-24 rounded-xl overflow-hidden mb-4 border-2 border-accent/20 bg-white p-2">
                  <img 
                    src={featuredCompany.logo} 
                    alt={featuredCompany.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="font-bold text-foreground text-center text-base">{featuredCompany.name}</h3>
                <p className="text-xs text-muted-foreground text-center mt-1">{featuredCompany.tagline}</p>
                <div className="mt-3 flex items-center justify-between w-full px-2">
                  <span className="text-xs text-muted-foreground">{featuredCompany.sector}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-accent font-medium">
                    {featuredCompany.jobs} offres <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* Bouton précédent */}
        <button
          onClick={prev}
          className="p-2 h-fit self-center rounded-full border border-border bg-card hover:bg-muted transition-colors shadow-sm hover:shadow-md"
        >
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>

        {/* Carousel des entreprises - LÉGÈREMENT AGRANDIES */}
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
                  className="flex-shrink-0 flex-1 min-w-[170px]"
                >
                  <Link to="/espace-recruteur">
                    <motion.div
                      className="h-40 rounded-xl border border-border bg-card flex flex-col items-center justify-center p-4 cursor-pointer hover:border-primary/50 hover:shadow-md transition-all"
                      whileHover={{ y: -5 }}
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden mb-3 bg-white p-2">
                        <img 
                          src={company.logo} 
                          alt={company.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground text-center truncate w-full">
                        {company.name}
                      </span>
                      <span className="text-xs text-muted-foreground text-center truncate w-full mt-1">
                        {company.tagline}
                      </span>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <span className="text-xs text-primary font-medium">
                          {company.jobs} offres
                        </span>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Bouton suivant */}
        <button
          onClick={next}
          className="p-2 h-fit self-center rounded-full border border-border bg-card hover:bg-muted transition-colors shadow-sm hover:shadow-md"
        >
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Indicateur de progression */}
      <div className="flex justify-center gap-1 mt-4">
        {nonFeaturedCompanies.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === currentIndex 
                ? "w-6 bg-primary" 
                : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default CompanyCarousel;