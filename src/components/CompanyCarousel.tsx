import { Star, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import airFrance from "@/assets/Air-France.jpg";
import assalaGabon from "@/assets/Assala-Gabon.png";
import gabonaiseChimie from "@/assets/Gabonaise-chimie.png";
import ortecGroup from "@/assets/Ortec-Group.png";
import sogara from "@/assets/Sogara.png";
import speGabon from "@/assets/SPE-Gabon.png";

const companies = [
  { name: "Air France", logo: airFrance, tagline: "Compagnie aérienne internationale", sector: "Transport", jobs: 12, featured: true },
  { name: "Assala Gabon", logo: assalaGabon, tagline: "Exploitation pétrolière", sector: "Énergie", jobs: 8, featured: false },
  { name: "Gabonaise Chimie", logo: gabonaiseChimie, tagline: "Industrie chimique", sector: "Industrie", jobs: 5, featured: false },
  { name: "Ortec Group", logo: ortecGroup, tagline: "Services aux entreprises", sector: "Services", jobs: 9, featured: false },
  { name: "Sogara", logo: sogara, tagline: "Raffinage pétrolier", sector: "Énergie", jobs: 7, featured: false },
  { name: "SPE Gabon", logo: speGabon, tagline: "Société du patrimoine", sector: "Pétrole", jobs: 4, featured: false },
];

const CompanyCarousel = () => {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.map((company, i) => (
          <motion.div
            key={company.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="relative"
          >
            {company.featured && (
              <div className="absolute -top-3 left-4 z-10">
                <div className="bg-accent text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                  <Star className="w-3 h-3 fill-white" />
                  À la une
                </div>
              </div>
            )}
            <Link to={`/entreprise/${company.name.toLowerCase().replace(/\s+/g, "-")}`}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300 }}
                className={`h-full rounded-2xl bg-card border ${
                  company.featured ? "border-accent shadow-lg pt-4" : "border-border shadow-sm"
                } hover:shadow-xl transition-all p-5 flex flex-col items-center text-center`}
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden mb-3 bg-white p-2 shadow-sm">
                  <img
                    src={company.logo}
                    alt={company.name}
                    className="w-full h-full object-contain"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                </div>
                <h3 className="font-bold text-foreground text-base">{company.name}</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{company.tagline}</p>
                <div className="mt-4 flex items-center justify-between w-full pt-3 border-t">
                  <span className="text-xs bg-muted px-2 py-1 rounded-full">{company.sector}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-accent font-medium">
                    {company.jobs} offres <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground mt-6">
        Et de nombreuses autres entreprises partenaires à travers le Gabon et l'Afrique centrale
      </p>
    </div>
  );
};

export default CompanyCarousel;
