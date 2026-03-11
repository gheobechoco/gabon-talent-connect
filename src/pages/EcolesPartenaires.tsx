import { useState, useEffect, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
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
  Building2, Globe, Mail, Phone, ExternalLink, X, ChevronUp,
  ChevronLeft, ChevronRight as ChevronRightIcon
} from "lucide-react";

// Importer les images selon la structure avec les bons chemins
import uobBg from "/src/assets/Ecole-img/UOB-BG-webp.webp";
import uobLogo from "/src/assets/Ecole-img/UOB-Logo.webp";
import esgisBg from "/src/assets/Ecole-img/ESGIS-BG.png";
import bbsBg from "/src/assets/Ecole-img/BBS-Gabon-BG.webp";
import bbsLogo from "/src/assets/Ecole-img/BBS-Logo.jpg";
import upsBg from "/src/assets/Ecole-img/UPS-BG.jpg";
import upsLogo from "/src/assets/Ecole-img/UPS-Logo.jpg";
import supManagementBg from "/src/assets/Ecole-img/Sup-Management-BG.jpeg";
import supManagementLogo from "/src/assets/Ecole-img/SupManagement.png";
import esComBg from "/src/assets/Ecole-img/ES-COM-Pog-BG.jpg";
import esComLogo from "/src/assets/Ecole-img/ES-COM-Logo.jpg";
import esgiBg from "/src/assets/Ecole-img/ESGI-Logo.png";
import istaBg from "/src/assets/Ecole-img/ISTA-Pog-BG.jpg";
import istaLogo from "/src/assets/Ecole-img/ISTA-Logo.jpg";
import emGabonBg from "/src/assets/Ecole-img/EM-Gabon-BG.jpg";
import emGabonLogo from "/src/assets/Ecole-img/EM-Gabon-Logo.jpg";
import supDeComBg from "/src/assets/Ecole-img/Sup-Com-BG.jpg";
import supDeComLogo from "/src/assets/Ecole-img/Sup-Com-Logo.jpg";
import uamBg from "/src/assets/Ecole-img/AUM-Gabon-BG.jpg";
import uamLogo from "/src/assets/Ecole-img/AUM-Logo.jpg";

// Données complètes des écoles partenaires du Gabon
const partnerSchools = [
  {
    id: 1,
    name: "Université Omar Bongo (UOB)",
    shortName: "UOB",
    logo: uobLogo,
    city: "Libreville",
    country: "Gabon",
    students: 8500,
    certified: 3200,
    completion: 68,
    description: "Première université du Gabon",
    programs: ["Lettres", "Droit", "Sciences Humaines", "Économie", "Gestion"],
    website: "https://uob.ga",
    email: "contact@uob.ga",
    phone: "+241 01 73 20 54",
    verified: true,
    featured: true,
    bgImage: uobBg
  },
  {
    id: 2,
    name: "ESGIS Gabon",
    shortName: "ESGIS",
    logo: esgisBg,
    city: "Libreville",
    country: "Gabon",
    students: 2100,
    certified: 980,
    completion: 72,
    description: "École Supérieure de Gestion et d'Informatique",
    programs: ["Informatique", "Gestion", "Marketing", "Communication", "Finance"],
    website: "https://esgis.ga",
    email: "info@esgis.ga",
    phone: "+241 01 74 25 36",
    verified: true,
    featured: true,
    bgImage: esgisBg
  },
  {
    id: 3,
    name: "Université Adventiste (UAM)",
    shortName: "UAM",
    logo: uamLogo,
    city: "Oyem",
    country: "Gabon",
    students: 1200,
    certified: 520,
    completion: 58,
    description: "Université privée - Sciences de la santé",
    programs: ["Sciences Infirmières", "Gestion", "Éducation", "Théologie"],
    website: "https://uam-gabon.com",
    email: "contact@uam-gabon.com",
    phone: "+241 07 52 14 78",
    verified: true,
    featured: false,
    bgImage: uamBg
  },
  {
    id: 4,
    name: "BBS - British Business School",
    shortName: "BBS",
    logo: bbsLogo,
    city: "Libreville",
    country: "Gabon",
    students: 850,
    certified: 410,
    completion: 65,
    description: "École de commerce internationale",
    programs: ["Management", "Marketing", "Finance", "RH", "Commerce International"],
    website: "https://bbs-gabon.com",
    email: "info@bbs-gabon.com",
    phone: "+241 01 76 98 23",
    verified: true,
    featured: true,
    bgImage: bbsBg
  },
  {
    id: 5,
    name: "Université Polytechnique (UPS)",
    shortName: "UPS",
    logo: upsLogo,
    city: "Franceville",
    country: "Gabon",
    students: 1800,
    certified: 720,
    completion: 61,
    description: "Université polytechnique - Sciences et technologies",
    programs: ["Génie Civil", "Génie Électrique", "Informatique", "Télécoms", "Énergie"],
    website: "https://ups.ga",
    email: "contact@ups.ga",
    phone: "+241 07 89 45 12",
    verified: true,
    featured: false,
    bgImage: upsBg
  },
  {
    id: 6,
    name: "Sup Management",
    shortName: "SUP MANAGEMENT",
    logo: supManagementLogo,
    city: "Libreville",
    country: "Gabon",
    students: 950,
    certified: 480,
    completion: 70,
    description: "École supérieure de management",
    programs: ["Management", "Marketing Digital", "Finance", "Logistique", "RH"],
    website: "https://supmanagement.ga",
    email: "info@supmanagement.ga",
    phone: "+241 01 72 34 56",
    verified: true,
    featured: true,
    bgImage: supManagementBg
  },
  {
    id: 7,
    name: "ES COM",
    shortName: "ES COM",
    logo: esComLogo,
    city: "Libreville",
    country: "Gabon",
    students: 620,
    certified: 310,
    completion: 67,
    description: "École Supérieure de Communication",
    programs: ["Communication", "Marketing", "Journalisme", "Publicité", "RP"],
    website: "https://escom.ga",
    email: "contact@escom.ga",
    phone: "+241 07 23 45 67",
    verified: true,
    featured: false,
    bgImage: esComBg
  },
  {
    id: 8,
    name: "ESGI",
    shortName: "ESGI",
    logo: esgiBg,
    city: "Libreville",
    country: "Gabon",
    students: 580,
    certified: 290,
    completion: 73,
    description: "École Supérieure de Génie Informatique",
    programs: ["Développement Web", "Cybersécurité", "Data Science", "Réseaux", "IA"],
    website: "https://esgi-gabon.com",
    email: "info@esgi-gabon.com",
    phone: "+241 07 88 99 00",
    verified: true,
    featured: false,
    bgImage: esgiBg
  },
  {
    id: 9,
    name: "ISTA",
    shortName: "ISTA",
    logo: istaLogo,
    city: "Port-Gentil",
    country: "Gabon",
    students: 750,
    certified: 340,
    completion: 59,
    description: "Institut Supérieur des Technologies Avancées",
    programs: ["Génie Pétrolier", "Maintenance", "Électrotechnique", "Mécanique", "Automatisme"],
    website: "https://ista.ga",
    email: "contact@ista.ga",
    phone: "+241 01 55 66 77",
    verified: true,
    featured: true,
    bgImage: istaBg
  },
  {
    id: 10,
    name: "SUP DE COM",
    shortName: "SUP DE COM",
    logo: supDeComLogo,
    city: "Port-Gentil",
    country: "Gabon",
    students: 680,
    certified: 320,
    completion: 64,
    description: "École de commerce et communication",
    programs: ["Commerce", "Marketing", "Communication", "Vente", "Digital"],
    website: "https://supdecom.ga",
    email: "contact@supdecom.ga",
    phone: "+241 07 44 55 66",
    verified: true,
    featured: false,
    bgImage: supDeComBg
  },
  {
    id: 11,
    name: "EM Gabon",
    shortName: "EM GABON",
    logo: emGabonLogo,
    city: "Libreville",
    country: "Gabon",
    students: 520,
    certified: 250,
    completion: 62,
    description: "École de management et leadership",
    programs: ["Management", "Entrepreneuriat", "Finance", "RH", "Marketing"],
    website: "https://emgabon.com",
    email: "info@emgabon.com",
    phone: "+241 07 33 44 55",
    verified: true,
    featured: false,
    bgImage: emGabonBg
  }
];

const EcolesPartenaires = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCity, setFilterCity] = useState("Toutes");
  const [showFilters, setShowFilters] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // États pour le carousel
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const carouselRef = useRef(null);
  const isInView = useInView(carouselRef, { once: true, amount: 0.3 });
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cities = ["Toutes", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda"];
  
  const filteredSchools = partnerSchools.filter(school => {
    const matchesSearch = searchQuery === "" || 
      school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = filterCity === "Toutes" || school.city === filterCity;
    return matchesSearch && matchesCity;
  });

  const activeFiltersCount = filterCity !== "Toutes" ? 1 : 0;

  // Calcul des statistiques totales
  const totalSchools = partnerSchools.length;
  const totalStudents = partnerSchools.reduce((acc, s) => acc + s.students, 0);
  const totalCertified = partnerSchools.reduce((acc, s) => acc + s.certified, 0);

  // Configuration du carousel
  const itemsPerView = {
    mobile: 1,
    tablet: 2,
    desktop: 3,
    large: 4
  };

  const getItemsPerView = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) return itemsPerView.mobile;
      if (window.innerWidth < 768) return itemsPerView.tablet;
      if (window.innerWidth < 1024) return itemsPerView.desktop;
    }
    return itemsPerView.large;
  };

  const [itemsPerViewCount, setItemsPerViewCount] = useState(getItemsPerView());

  useEffect(() => {
    const handleResize = () => {
      setItemsPerViewCount(getItemsPerView());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, filteredSchools.length - itemsPerViewCount);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  // Autoplay
  useEffect(() => {
    if (autoplay && isInView && filteredSchools.length > 0) {
      autoplayRef.current = setInterval(() => {
        nextSlide();
      }, 4000);
    }

    return () => {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
    };
  }, [autoplay, isInView, currentIndex, maxIndex, filteredSchools.length]);

  // Pause autoplay on hover
  const pauseAutoplay = () => setAutoplay(false);
  const resumeAutoplay = () => setAutoplay(true);

  // Détection du scroll pour le bouton retour en haut
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#1169D4] py-16 lg:py-20">
        {/* Overlay pour profondeur */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-black/20" />
        
        {/* Éléments décoratifs */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/20 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        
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
              className="inline-flex items-center gap-2 bg-black/30 backdrop-blur-md border border-white/30 rounded-full px-4 py-2 mb-4 shadow-lg"
            >
              <Award className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-white">Établissements certifiés PorteCV</span>
            </motion.div>

            {/* Titre principal */}
            <motion.h1 
              className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <span className="text-white">Écoles </span>
              <span className="text-accent relative">
                partenaires
                <span className="absolute -bottom-2 left-0 right-0 h-1 bg-accent/50 rounded-full"></span>
              </span>
            </motion.h1>
            
            {/* Description */}
            <motion.p 
              className="text-base md:text-lg text-white/90 max-w-3xl mx-auto leading-relaxed bg-black/30 backdrop-blur-sm p-4 rounded-xl shadow-2xl border border-white/10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Découvrez les établissements d'enseignement supérieur qui font confiance à PorteCV 
              pour certifier et valoriser leurs étudiants.
            </motion.p>

            {/* Statistiques rapides */}
            <motion.div 
              className="flex flex-wrap justify-center gap-3 mt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="bg-black/30 backdrop-blur-md rounded-lg px-6 py-3 border border-white/10 shadow-xl">
                <div className="text-2xl font-bold text-accent">{totalSchools}</div>
                <div className="text-xs text-white/80">Écoles</div>
              </div>
              <div className="bg-black/30 backdrop-blur-md rounded-lg px-6 py-3 border border-white/10 shadow-xl">
                <div className="text-2xl font-bold text-accent">{totalStudents.toLocaleString()}+</div>
                <div className="text-xs text-white/80">Étudiants</div>
              </div>
              <div className="bg-black/30 backdrop-blur-md rounded-lg px-6 py-3 border border-white/10 shadow-xl">
                <div className="text-2xl font-bold text-accent">{totalCertified.toLocaleString()}+</div>
                <div className="text-xs text-white/80">Certifiés</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="container mx-auto px-4 -mt-6 relative z-20">
        <Card className="p-3 shadow-lg border-2 border-primary/10">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une école..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 h-10 text-sm border-primary/20 focus:border-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <Button 
              variant={activeFiltersCount > 0 ? "default" : "outline"}
              onClick={() => setShowFilters(!showFilters)}
              size="sm"
              className={`gap-1.5 ${activeFiltersCount > 0 ? 'bg-primary text-white' : ''}`}
            >
              <Filter className="w-3.5 h-3.5" />
              Filtres
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-primary-foreground text-primary">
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
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="space-y-1 flex-1">
                      <Label className="text-xs font-medium flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-primary" />
                        Ville
                      </Label>
                      <select 
                        className="w-full h-9 px-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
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
                        className="mb-1 h-8 text-xs text-primary hover:text-primary/80"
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

      {/* Carousel Section - Écoles partenaires */}
      <section 
        ref={carouselRef}
        className="py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 relative overflow-hidden"
        onMouseEnter={pauseAutoplay}
        onMouseLeave={resumeAutoplay}
      >
        {/* Éléments décoratifs */}
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          {/* En-tête du carousel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 mb-3">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-primary">Écoles partenaires</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-2">
              Découvrez nos <span className="text-accent">établissements</span>
            </h2>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              {filteredSchools.length} établissements partenaires à travers le Gabon
            </p>
          </motion.div>

          {filteredSchools.length > 0 ? (
            <>
              {/* Carousel */}
              <div className="relative">
                {/* Navigation buttons */}
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white shadow-lg hover:bg-gray-50 border-gray-200 hidden md:flex"
                  onClick={prevSlide}
                  disabled={maxIndex === 0}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white shadow-lg hover:bg-gray-50 border-gray-200 hidden md:flex"
                  onClick={nextSlide}
                  disabled={maxIndex === 0}
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </Button>

                {/* Schools carousel grid */}
                <div className="overflow-hidden">
                  <motion.div
                    className="flex gap-4"
                    animate={{ x: `-${currentIndex * (100 / itemsPerViewCount)}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    {filteredSchools.map((school, index) => (
                      <motion.div
                        key={school.id}
                        className="flex-shrink-0"
                        style={{ width: `calc(${100 / itemsPerViewCount}% - ${(itemsPerViewCount - 1) * 16 / itemsPerViewCount}px)` }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={isInView ? { opacity: 1, scale: 1 } : {}}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                      >
                        <Card className="overflow-hidden hover:shadow-xl transition-all group border-2 hover:border-primary/20 h-full">
                          {/* Image de couverture */}
                          <div className="h-32 bg-gradient-to-r from-primary/80 to-secondary/80 relative overflow-hidden flex-shrink-0">
                            {school.bgImage ? (
                              <img 
                                src={school.bgImage} 
                                alt={`${school.name} campus`}
                                className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => {
                                  console.log(`Erreur de chargement pour ${school.name} BG`);
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary to-secondary" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            
                            {/* Logo - Correction du chemin */}
                            <div className="absolute -bottom-6 left-4 w-14 h-14 rounded-xl bg-white shadow-lg flex items-center justify-center border-4 border-white z-10 overflow-hidden p-1">
                              {school.logo && typeof school.logo === 'string' ? (
                                <span className="text-xl font-bold text-primary">{school.logo}</span>
                              ) : (
                                <img 
                                  src={school.logo} 
                                  alt={`${school.shortName} logo`}
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    console.log(`Erreur de chargement du logo pour ${school.shortName}`);
                                    e.currentTarget.style.display = 'none';
                                    // Afficher le texte de remplacement
                                    const parent = e.currentTarget.parentElement;
                                    if (parent) {
                                      const span = document.createElement('span');
                                      span.className = 'text-xl font-bold text-primary';
                                      span.textContent = school.shortName.charAt(0);
                                      parent.appendChild(span);
                                    }
                                  }}
                                />
                              )}
                            </div>

                            {school.featured && (
                              <Badge className="absolute top-3 right-3 bg-accent text-white border-none z-10 text-[10px] px-1.5 py-0.5">
                                <Star className="w-2 h-2 mr-0.5 fill-current" />
                                Partenaire
                              </Badge>
                            )}
                          </div>

                          <div className="pt-10 p-4">
                            <div className="flex items-start justify-between mb-1">
                              <div>
                                <h3 className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">
                                  {school.shortName}
                                </h3>
                                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                  <MapPin className="w-2.5 h-2.5" />
                                  {school.city}
                                </div>
                              </div>
                              {school.verified && (
                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-[8px] px-1 py-0">
                                  ✓ Vérifié
                                </Badge>
                              )}
                            </div>

                            <p className="text-[10px] text-muted-foreground line-clamp-1 mb-2">
                              {school.description}
                            </p>

                            {/* Statistiques */}
                            <div className="grid grid-cols-3 gap-1 mb-2">
                              <div className="text-center p-1 bg-muted/30 rounded">
                                <Users className="w-3 h-3 mx-auto mb-0.5 text-primary" />
                                <p className="text-[9px] font-medium">{school.students.toLocaleString()}</p>
                              </div>
                              <div className="text-center p-1 bg-muted/30 rounded">
                                <Award className="w-3 h-3 mx-auto mb-0.5 text-accent" />
                                <p className="text-[9px] font-medium">{school.certified.toLocaleString()}</p>
                              </div>
                              <div className="text-center p-1 bg-muted/30 rounded">
                                <BookOpen className="w-3 h-3 mx-auto mb-0.5 text-green-600" />
                                <p className="text-[9px] font-medium">{school.completion}%</p>
                              </div>
                            </div>

                            {/* Programmes */}
                            <div className="flex flex-wrap gap-1 mb-2">
                              {school.programs.slice(0, 2).map((program, i) => (
                                <Badge key={i} variant="secondary" className="text-[7px] px-1 py-0 bg-primary/10 text-primary">
                                  {program}
                                </Badge>
                              ))}
                              {school.programs.length > 2 && (
                                <Badge variant="secondary" className="text-[7px] px-1 py-0 bg-primary/10 text-primary">
                                  +{school.programs.length - 2}
                                </Badge>
                              )}
                            </div>

                            {/* Bouton */}
                            <Link to={`/ecole/${school.id}`}>
                              <Button size="sm" className="w-full h-7 text-xs gap-1 bg-primary hover:bg-primary/90">
                                Voir le profil
                                <ChevronRight className="w-3 h-3" />
                              </Button>
                            </Link>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>

                {/* Pagination dots */}
                {maxIndex > 0 && (
                  <div className="flex justify-center gap-1.5 mt-6">
                    {Array.from({ length: maxIndex + 1 }).map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          index === currentIndex
                            ? "w-4 bg-primary"
                            : "bg-gray-300 dark:bg-gray-600 hover:bg-primary/50"
                        }`}
                        aria-label={`Aller à la slide ${index + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Indicateur de nombre d'écoles */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="text-center text-xs text-muted-foreground mt-6"
              >
                {filteredSchools.length} établissement{filteredSchools.length > 1 ? 's' : ''} partenaire{filteredSchools.length > 1 ? 's' : ''} à travers le Gabon
              </motion.p>
            </>
          ) : (
            /* Message si aucun résultat */
            <div className="text-center py-8 bg-muted/30 rounded-xl border-2 border-dashed">
              <Building2 className="w-12 h-12 mx-auto mb-2 text-muted-foreground/50" />
              <h3 className="text-base font-semibold mb-1">Aucune école trouvée</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Aucune école ne correspond à vos critères de recherche.
              </p>
              <Button 
                variant="outline" 
                size="sm"
                className="border-primary text-primary hover:bg-primary hover:text-white"
                onClick={() => {
                  setSearchQuery("");
                  setFilterCity("Toutes");
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Section CTA */}
      <section className="bg-[#1169D4] text-white py-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-xl md:text-2xl font-display font-bold mb-2">
            Votre école n'est pas encore partenaire ?
          </h2>
          <p className="text-sm opacity-90 max-w-xl mx-auto mb-4">
            Rejoignez le réseau PorteCV et valorisez vos étudiants.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/devenir-partenaire">
              <Button size="sm" className="gap-1.5 bg-accent hover:bg-accent/90 text-white border-none">
                <Building2 className="w-4 h-4" />
                Devenir partenaire
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="sm" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Mail className="w-4 h-4 mr-1.5" />
                Contact
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Bouton retour en haut */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 bg-primary text-white p-2 rounded-full shadow-lg hover:bg-primary/90 transition-colors z-50"
            aria-label="Retour en haut"
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default EcolesPartenaires;