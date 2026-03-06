import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  GraduationCap, MapPin, Users, Award, Search, 
  Filter, ChevronRight, Star, BookOpen, Briefcase,
  Building2, Globe, Mail, Phone, ExternalLink, X
} from "lucide-react";

// Données complètes des écoles partenaires
const partnerSchools = [
  {
    id: 1,
    name: "SUP DE COM",
    logo: "S",
    city: "Port-Gentil",
    country: "Gabon",
    students: 1247,
    certified: 654,
    completion: 72,
    description: "École de commerce et de management de référence au Gabon",
    programs: ["Commerce", "Marketing", "Communication", "RH"],
    website: "https://supdecom.ga",
    email: "contact@supdecom.ga",
    phone: "+241 01 72 34 56",
    verified: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800"
  },
  {
    id: 2,
    name: "INSG",
    logo: "I",
    city: "Libreville",
    country: "Gabon",
    students: 2156,
    certified: 1432,
    completion: 68,
    description: "Institut National des Sciences de Gestion",
    programs: ["Gestion", "Finance", "Comptabilité", "Audit"],
    website: "https://insg.ga",
    email: "info@insg.ga",
    phone: "+241 01 44 55 66",
    verified: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800"
  },
  {
    id: 3,
    name: "ESTIC",
    logo: "E",
    city: "Franceville",
    country: "Gabon",
    students: 856,
    certified: 423,
    completion: 49,
    description: "École Supérieure des Technologies de l'Information et de la Communication",
    programs: ["Informatique", "Réseaux", "Développement", "Cybersécurité"],
    website: "https://estic.ga",
    email: "contact@estic.ga",
    phone: "+241 07 88 99 00",
    verified: true,
    featured: false,
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800"
  },
  {
    id: 4,
    name: "IPM",
    logo: "P",
    city: "Oyem",
    country: "Gabon",
    students: 623,
    certified: 287,
    completion: 46,
    description: "Institut Polytechnique de Management",
    programs: ["Management", "Logistique", "Transport", "Import-Export"],
    website: "https://ipm.ga",
    email: "info@ipm.ga",
    phone: "+241 02 33 44 55",
    verified: false,
    featured: false,
    image: "https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?w=800"
  }
];

const EcolesPartenaires = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCity, setFilterCity] = useState("Toutes");
  const [showFilters, setShowFilters] = useState(false);

  const cities = ["Toutes", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda"];
  
  const filteredSchools = partnerSchools.filter(school => {
    const matchesSearch = searchQuery === "" || 
      school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = filterCity === "Toutes" || school.city === filterCity;
    return matchesSearch && matchesCity;
  });

  const activeFiltersCount = filterCity !== "Toutes" ? 1 : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      {/* Hero Section - Version améliorée pour meilleure visibilité */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white py-20 lg:py-28">
        {/* Éléments décoratifs */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Badge de certification */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2 mb-6"
            >
              <Award className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium">Établissements certifiés PorteCV</span>
            </motion.div>

            {/* Titre principal avec ombre pour meilleure lisibilité */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 text-shadow-lg">
              Écoles <span className="text-accent">partenaires</span>
            </h1>
            
            {/* Description avec fond semi-transparent pour meilleure lisibilité */}
            <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed bg-black/10 backdrop-blur-sm p-4 rounded-xl">
              Découvrez les établissements d'enseignement supérieur qui font confiance à PorteCV 
              pour certifier et valoriser leurs étudiants.
            </p>

            {/* Statistiques rapides */}
            <motion.div 
              className="flex flex-wrap justify-center gap-8 mt-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-accent">{partnerSchools.length}</div>
                <div className="text-sm text-white/80">Écoles partenaires</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent">
                  {partnerSchools.reduce((acc, s) => acc + s.students, 0).toLocaleString()}+
                </div>
                <div className="text-sm text-white/80">Étudiants</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent">
                  {partnerSchools.reduce((acc, s) => acc + s.certified, 0).toLocaleString()}+
                </div>
                <div className="text-sm text-white/80">Profils certifiés</div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Vague décorative en bas */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" 
              fill="white" fillOpacity="0.1"/>
            <path d="M0 120L60 112.5C120 105 240 90 360 82.5C480 75 600 75 720 82.5C840 90 960 105 1080 112.5C1200 120 1320 120 1380 120L1440 120V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" 
              fill="white" fillOpacity="0.2"/>
          </svg>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="container mx-auto px-4 -mt-8 relative z-20">
        <Card className="p-4 shadow-lg border-2 border-primary/10">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Rechercher une école par nom, ville ou description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 border-primary/20 focus:border-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Button 
              variant={activeFiltersCount > 0 ? "default" : "outline"}
              onClick={() => setShowFilters(!showFilters)}
              className={`gap-2 sm:w-auto w-full ${activeFiltersCount > 0 ? 'bg-primary text-white' : ''}`}
            >
              <Filter className="w-4 h-4" />
              Filtres
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1 bg-primary-foreground text-primary">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="space-y-2 flex-1">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        Ville
                      </Label>
                      <select 
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                        value={filterCity}
                        onChange={(e) => setFilterCity(e.target.value)}
                      >
                        {cities.map(city => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>
                    {filterCity !== "Toutes" && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setFilterCity("Toutes")}
                        className="mb-1 text-primary hover:text-primary/80"
                      >
                        Réinitialiser
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </section>

      {/* Schools Grid */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary" />
            {filteredSchools.length} établissement{filteredSchools.length > 1 ? 's' : ''} partenaire{filteredSchools.length > 1 ? 's' : ''}
          </h2>
          <Badge variant="outline" className="gap-2 border-accent text-accent">
            <Award className="w-4 h-4" />
            Certifiés PorteCV
          </Badge>
        </div>

        {/* Grille des écoles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSchools.map((school, index) => (
            <motion.div
              key={school.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="overflow-hidden hover:shadow-xl transition-all group h-full flex flex-col border-2 hover:border-primary/20">
                {/* Image de couverture */}
                <div className="h-40 bg-gradient-to-r from-secondary to-secondary/80 relative overflow-hidden flex-shrink-0">
                  <img 
                    src={school.image} 
                    alt={school.name}
                    className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  
                  {/* Logo de l'école */}
                  <div className="absolute -bottom-6 left-4 w-16 h-16 rounded-xl bg-white shadow-lg flex items-center justify-center border-4 border-white z-10">
                    <span className="text-2xl font-bold text-primary">{school.logo}</span>
                  </div>

                  {school.featured && (
                    <Badge className="absolute top-4 right-4 bg-accent text-white border-none z-10 shadow-lg">
                      <Star className="w-3 h-3 mr-1 fill-current" />
                      Partenaire
                    </Badge>
                  )}
                </div>

                <div className="pt-10 p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                        {school.name}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {school.city}, {school.country}
                      </div>
                    </div>
                    {school.verified && (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                        Vérifié
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {school.description}
                  </p>

                  {/* Statistiques */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center p-2 bg-muted/30 rounded-lg">
                      <Users className="w-4 h-4 mx-auto mb-1 text-primary" />
                      <p className="text-sm font-bold">{school.students}</p>
                      <p className="text-[10px] text-muted-foreground">Étudiants</p>
                    </div>
                    <div className="text-center p-2 bg-muted/30 rounded-lg">
                      <Award className="w-4 h-4 mx-auto mb-1 text-accent" />
                      <p className="text-sm font-bold">{school.certified}</p>
                      <p className="text-[10px] text-muted-foreground">Certifiés</p>
                    </div>
                    <div className="text-center p-2 bg-muted/30 rounded-lg">
                      <BookOpen className="w-4 h-4 mx-auto mb-1 text-green-600" />
                      <p className="text-sm font-bold">{school.completion}%</p>
                      <p className="text-[10px] text-muted-foreground">Complétion</p>
                    </div>
                  </div>

                  {/* Programmes */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {school.programs.slice(0, 3).map((program, i) => (
                      <Badge key={i} variant="secondary" className="text-xs bg-primary/10 text-primary">
                        {program}
                      </Badge>
                    ))}
                    {school.programs.length > 3 && (
                      <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                        +{school.programs.length - 3}
                      </Badge>
                    )}
                  </div>

                  {/* Contact */}
                  <div className="space-y-2 text-sm mb-4 flex-1">
                    {school.website && (
                      <a href={school.website} target="_blank" rel="noopener noreferrer" 
                         className="flex items-center gap-2 text-primary hover:underline group">
                        <Globe className="w-4 h-4" />
                        Site web
                        <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    )}
                    {school.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span className="truncate">{school.email}</span>
                      </div>
                    )}
                    {school.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        {school.phone}
                      </div>
                    )}
                  </div>

                  {/* Bouton Voir le profil */}
                  <Link to={`/ecole/${school.id}`}>
                    <Button className="w-full gap-2 mt-auto bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white shadow-md hover:shadow-lg transition-all">
                      Voir le profil
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Message si aucun résultat */}
        {filteredSchools.length === 0 && (
          <div className="text-center py-12 bg-muted/30 rounded-2xl border-2 border-dashed">
            <Building2 className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">Aucune école trouvée</h3>
            <p className="text-muted-foreground mb-4">
              Aucune école ne correspond à vos critères de recherche.
            </p>
            <Button 
              variant="outline" 
              className="mt-2 border-primary text-primary hover:bg-primary hover:text-white"
              onClick={() => {
                setSearchQuery("");
                setFilterCity("Toutes");
              }}
            >
              Réinitialiser les filtres
            </Button>
          </div>
        )}
      </section>

      {/* Section CTA */}
      <section className="bg-gradient-to-r from-accent to-accent/90 text-accent-foreground py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Votre école n'est pas encore partenaire ?
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
            Rejoignez le réseau PorteCV et offrez à vos étudiants une plateforme de valorisation professionnelle unique.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/devenir-partenaire">
              <Button size="lg" variant="secondary" className="gap-2 w-full sm:w-auto shadow-lg hover:shadow-xl transition-all">
                <Building2 className="w-5 h-5" />
                Devenir partenaire
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 w-full sm:w-auto shadow-lg hover:shadow-xl transition-all">
                <Mail className="w-5 h-5 mr-2" />
                Nous contacter
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default EcolesPartenaires;