import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Building2, MapPin, Briefcase, ExternalLink } from "lucide-react";

// Import des logos (identique au carrousel)
import airFrance from "@/assets/Air-France.jpg";
import assalaGabon from "@/assets/Assala-Gabon.png";
import gabonaiseChimie from "@/assets/Gabonaise-chimie.png";
import ortecGroup from "@/assets/Ortec-Group.png";
import sogara from "@/assets/Sogara.png";
import speGabon from "@/assets/SPE-Gabon.png";

// Liste complète des entreprises (identique à celle du carrousel)
const allCompanies = [
  { 
    id: "air-france",
    name: "Air France", 
    logo: airFrance, 
    tagline: "Compagnie aérienne internationale", 
    sector: "Transport", 
    jobs: 12, 
    city: "Libreville",
    featured: true 
  },
  { 
    id: "assala-gabon",
    name: "Assala Gabon", 
    logo: assalaGabon, 
    tagline: "Exploitation pétrolière", 
    sector: "Énergie", 
    jobs: 8, 
    city: "Port-Gentil",
    featured: false 
  },
  { 
    id: "gabonaise-chimie",
    name: "Gabonaise Chimie", 
    logo: gabonaiseChimie, 
    tagline: "Industrie chimique", 
    sector: "Industrie", 
    jobs: 5, 
    city: "Libreville",
    featured: false 
  },
  { 
    id: "ortec-group",
    name: "Ortec Group", 
    logo: ortecGroup, 
    tagline: "Services aux entreprises", 
    sector: "Services", 
    jobs: 9, 
    city: "Port-Gentil",
    featured: false 
  },
  { 
    id: "sogara",
    name: "Sogara", 
    logo: sogara, 
    tagline: "Raffinage pétrolier", 
    sector: "Énergie", 
    jobs: 7, 
    city: "Port-Gentil",
    featured: false 
  },
  { 
    id: "spe-gabon",
    name: "SPE Gabon", 
    logo: speGabon, 
    tagline: "Société du patrimoine", 
    sector: "Pétrole", 
    jobs: 4, 
    city: "Libreville",
    featured: false 
  },
];

const Entreprises = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState<string>("Tous");

  const sectors = ["Tous", ...new Set(allCompanies.map(c => c.sector))];

  const filteredCompanies = allCompanies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          company.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = selectedSector === "Tous" || company.sector === selectedSector;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-foreground mb-2">Toutes les entreprises</h1>
          <p className="text-muted-foreground mb-6">
            Découvrez les entreprises partenaires qui recrutent sur PorteCV
          </p>

          {/* Barre de recherche et filtres */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Rechercher une entreprise..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {sectors.map(sector => (
                <Button
                  key={sector}
                  variant={selectedSector === sector ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSector(sector)}
                  className="whitespace-nowrap"
                >
                  {sector}
                </Button>
              ))}
            </div>
          </div>

          {/* Grille des entreprises */}
          {filteredCompanies.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Aucune entreprise ne correspond à vos critères.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company, index) => (
                <motion.div
                  key={company.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link to={`/entreprise/${company.id}`}>
                    <Card className="h-full p-5 hover:shadow-lg transition-all hover:border-primary/30 group">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="w-16 h-16 rounded-xl bg-white dark:bg-muted border border-border flex items-center justify-center overflow-hidden p-2">
                          <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                            {company.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">{company.tagline}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">{company.sector}</Badge>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" /> {company.city}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-primary">
                          <Briefcase className="w-3 h-3" /> {company.jobs} offres
                        </span>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <span className="text-sm text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          Voir détails <ExternalLink className="w-3 h-3" />
                        </span>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Entreprises;