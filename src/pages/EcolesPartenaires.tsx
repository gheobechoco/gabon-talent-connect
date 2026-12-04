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
import { Checkbox } from "@/components/ui/checkbox";
import { useTx } from "@/contexts/LanguageContext";
import {
  GraduationCap,
  MapPin,
  Users,
  Award,
  Search,
  Filter,
  ChevronRight,
  Star,
  BookOpen,
  Briefcase,
  Building2,
  Globe,
  Phone,
  ExternalLink,
  X,
  ChevronUp,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  SlidersHorizontal,
  ArrowUpDown,
  Mail,
  Target,
  Heart,
  Shield,
  CheckCircle2,
  School,
  TrendingUp,
  ArrowRight,
  HelpCircle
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

// Traductions anglaises (affichage uniquement ; les valeurs de filtre restent en français)
const schoolDescriptionEn: Record<number, string> = {
  1: "Gabon's first university",
  2: "School of Management and Computer Science",
  3: "Private university - Health sciences",
  4: "International business school",
  5: "Polytechnic university - Science and technology",
  6: "Higher school of management",
  7: "Higher School of Communication",
  8: "Higher School of Computer Engineering",
  9: "Higher Institute of Advanced Technologies",
  10: "Business and communication school",
  11: "School of management and leadership",
};

const programEn: Record<string, string> = {
  "Lettres": "Literature",
  "Droit": "Law",
  "Sciences Humaines": "Humanities",
  "Économie": "Economics",
  "Gestion": "Management",
  "Informatique": "Computer Science",
  "Communication": "Communications",
  "Sciences Infirmières": "Nursing",
  "Éducation": "Education",
  "Théologie": "Theology",
  "RH": "HR",
  "Commerce International": "International Trade",
  "Génie Civil": "Civil Engineering",
  "Génie Électrique": "Electrical Engineering",
  "Télécoms": "Telecoms",
  "Énergie": "Energy",
  "Marketing Digital": "Digital Marketing",
  "Logistique": "Logistics",
  "Journalisme": "Journalism",
  "Publicité": "Advertising",
  "RP": "PR",
  "Développement Web": "Web Development",
  "Cybersécurité": "Cybersecurity",
  "Réseaux": "Networking",
  "IA": "AI",
  "Génie Pétrolier": "Petroleum Engineering",
  "Électrotechnique": "Electrical Technology",
  "Mécanique": "Mechanics",
  "Automatisme": "Automation",
  "Commerce": "Business",
  "Vente": "Sales",
  "Entrepreneuriat": "Entrepreneurship",
};

// Extraire tous les programmes uniques pour les filtres
const allPrograms = Array.from(new Set(partnerSchools.flatMap(s => s.programs))).sort();

const EcolesPartenaires = () => {
  const tx = useTx();
  const progLabel = (p: string) => tx(p, programEn[p] ?? p);
  const descLabel = (s: { id: number; description: string }) => tx(s.description, schoolDescriptionEn[s.id] ?? s.description);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCity, setFilterCity] = useState("Toutes");
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"relevance" | "students" | "certified" | "completion">("relevance");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // États pour le carousel
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const carouselRef = useRef(null);
  const isInView = useInView(carouselRef, { once: true, amount: 0.3 });
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cities = ["Toutes", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda"];
  
  // Filtrage et tri combinés
  const filteredSchools = partnerSchools
    .filter(school => {
      const matchesSearch = searchQuery === "" || 
        school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        school.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        school.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        descLabel(school).toLowerCase().includes(searchQuery.toLowerCase()) ||
        school.city.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCity = filterCity === "Toutes" || school.city === filterCity;

      const matchesPrograms = selectedPrograms.length === 0 || 
        selectedPrograms.some(prog => school.programs.some(p => p.toLowerCase().includes(prog.toLowerCase())));

      return matchesSearch && matchesCity && matchesPrograms;
    })
    .sort((a, b) => {
      if (sortBy === "students") {
        return sortOrder === "desc" ? b.students - a.students : a.students - b.students;
      } else if (sortBy === "certified") {
        return sortOrder === "desc" ? b.certified - a.certified : a.certified - b.certified;
      } else if (sortBy === "completion") {
        return sortOrder === "desc" ? b.completion - a.completion : a.completion - b.completion;
      }
      return 0;
    });

  const activeFiltersCount = (filterCity !== "Toutes" ? 1 : 0) + selectedPrograms.length;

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

  useEffect(() => {
    if (autoplay && isInView && filteredSchools.length > 0) {
      autoplayRef.current = setInterval(() => {
        nextSlide();
      }, 4000);
    }
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [autoplay, isInView, currentIndex, maxIndex, filteredSchools.length]);

  const pauseAutoplay = () => setAutoplay(false);
  const resumeAutoplay = () => setAutoplay(true);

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

  const resetAllFilters = () => {
    setSearchQuery("");
    setFilterCity("Toutes");
    setSelectedPrograms([]);
    setSortBy("relevance");
    setSortOrder("desc");
  };

  const toggleProgram = (program: string) => {
    setSelectedPrograms(prev =>
      prev.includes(program) ? prev.filter(p => p !== program) : [...prev, program]
    );
  };

  const countText = tx(
    `${filteredSchools.length} établissement${filteredSchools.length > 1 ? 's' : ''} partenaire${filteredSchools.length > 1 ? 's' : ''} à travers le Gabon`,
    `${filteredSchools.length} partner institution${filteredSchools.length > 1 ? 's' : ''} across Gabon`
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section - style About avec fond sombre et orbes */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        {/* Premium gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950" />
        
        {/* Animated gradient orbs */}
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
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-full blur-3xl"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-6 py-2.5 mb-8 shadow-lg shadow-white/5"
            >
              <GraduationCap className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">{tx("Établissements certifiés PorteCV", "PorteCV-certified institutions")}</span>
            </motion.div>

            <motion.h1 
              className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display font-bold mb-6 leading-tight text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {tx("Écoles", "Partner")} <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">{tx("partenaires", "schools")}</span>
            </motion.h1>
            
            <motion.p 
              className="text-base md:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {tx(
                "Découvrez les établissements d'enseignement supérieur qui font confiance à PorteCV pour certifier et valoriser leurs étudiants.",
                "Discover the higher education institutions that trust PorteCV to certify and showcase their students."
              )}
            </motion.p>

            <motion.div 
              className="flex flex-wrap justify-center gap-3 mt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-6 py-3 shadow-xl">
                <div className="text-2xl font-bold text-amber-400">{totalSchools}</div>
                <div className="text-xs text-white/80">{tx("Écoles", "Schools")}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-6 py-3 shadow-xl">
                <div className="text-2xl font-bold text-amber-400">{totalStudents.toLocaleString()}+</div>
                <div className="text-xs text-white/80">{tx("Étudiants", "Students")}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-6 py-3 shadow-xl">
                <div className="text-2xl font-bold text-amber-400">{totalCertified.toLocaleString()}+</div>
                <div className="text-xs text-white/80">{tx("Certifiés", "Certified")}</div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 80C1200 80 1320 70 1380 65L1440 60V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="currentColor" className="text-background"/>
          </svg>
        </div>
      </section>

      {/* Search and Filters - adapté avec glassmorphism */}
      <section className="container mx-auto px-4 -mt-6 relative z-20">
        <Card className="p-4 shadow-xl border-0 bg-gradient-to-br from-card to-muted/50 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={tx("Rechercher une école...", "Search for a school...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 h-10 text-sm border-primary/20 focus:border-primary rounded-full"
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
              className="gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {tx("Filtres", "Filters")}
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-white/20 text-white">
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
                <div className="mt-4 pt-4 border-t border-border space-y-4">
                  {/* Filtre par ville */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-primary" />
                      {tx("Ville", "City")}
                    </Label>
                    <select 
                      className="w-full h-9 px-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                      value={filterCity}
                      onChange={(e) => setFilterCity(e.target.value)}
                    >
                      {cities.map(city => (
                        <option key={city} value={city}>{city === "Toutes" ? tx("Toutes", "All") : city}</option>
                      ))}
                    </select>
                  </div>

                  {/* Filtre par programmes */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-primary" />
                      {tx("Programmes", "Programs")}
                    </Label>
                    <div className="max-h-32 overflow-y-auto grid grid-cols-2 gap-1 p-1 border rounded-lg">
                      {allPrograms.map(program => (
                        <label key={program} className="flex items-center gap-1.5 text-xs cursor-pointer hover:bg-muted/50 p-1 rounded">
                          <Checkbox
                            checked={selectedPrograms.includes(program)}
                            onCheckedChange={() => toggleProgram(program)}
                          />
                          <span className="truncate">{progLabel(program)}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Tri */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <ArrowUpDown className="w-3 h-3 text-primary" />
                      {tx("Trier par", "Sort by")}
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="h-8 px-2 text-sm rounded-lg border border-input bg-background flex-1"
                      >
                        <option value="relevance">{tx("Pertinence", "Relevance")}</option>
                        <option value="students">{tx("Nombre d'étudiants", "Number of students")}</option>
                        <option value="certified">{tx("Nombre de certifiés", "Number of certified students")}</option>
                        <option value="completion">{tx("Taux de certification", "Certification rate")}</option>
                      </select>
                      <button
                        onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
                        className="h-8 px-3 rounded-lg border border-input bg-background hover:bg-muted text-xs flex items-center gap-1"
                      >
                        {sortOrder === "asc" ? "↑" : "↓"} {sortOrder === "asc" ? tx("Croissant", "Ascending") : tx("Décroissant", "Descending")}
                      </button>
                    </div>
                  </div>

                  {/* Bouton réinitialiser */}
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetAllFilters}
                      className="w-full text-xs text-primary hover:text-primary/80 h-8"
                    >
                      {tx("Réinitialiser tous les filtres", "Reset all filters")}
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </section>

      {/* Carousel Section - Écoles partenaires avec design amélioré */}
      <section 
        ref={carouselRef}
        className="py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 relative overflow-hidden"
        onMouseEnter={pauseAutoplay}
        onMouseLeave={resumeAutoplay}
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          {/* En-tête du carousel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              <GraduationCap className="w-4 h-4" />
              {tx("Écoles partenaires", "Partner schools")}
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              {tx("Découvrez nos", "Discover our")} <span className="text-accent">{tx("établissements", "institutions")}</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {countText}
            </p>
          </motion.div>

          {filteredSchools.length > 0 ? (
            <>
              <div className="relative">
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-50 border-gray-200 hidden md:flex"
                  onClick={prevSlide}
                  disabled={maxIndex === 0}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-50 border-gray-200 hidden md:flex"
                  onClick={nextSlide}
                  disabled={maxIndex === 0}
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </Button>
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
                        whileHover={{ y: -5 }}
                      >
                        <Card className="overflow-hidden hover:shadow-xl transition-all group border-0 hover:border-primary/20 h-full bg-gradient-to-br from-card to-muted/50 backdrop-blur-sm">
                          <div className="h-32 bg-gradient-to-r from-primary/80 to-secondary/80 relative overflow-hidden flex-shrink-0">
                            {school.bgImage ? (
                              <img 
                                src={school.bgImage} 
                                alt={tx(`${school.name} campus`, `${school.name} campus`)}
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
                            
                            <div className="absolute -bottom-6 left-4 w-14 h-14 rounded-xl bg-white shadow-lg flex items-center justify-center border-4 border-white z-10 overflow-hidden p-1">
                              <img 
                                src={school.logo} 
                                alt={tx(`Logo ${school.shortName}`, `${school.shortName} logo`)}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  console.log(`Erreur de chargement du logo pour ${school.shortName}`);
                                  e.currentTarget.style.display = 'none';
                                  const parent = e.currentTarget.parentElement;
                                  if (parent) {
                                    const span = document.createElement('span');
                                    span.className = 'text-xl font-bold text-primary';
                                    span.textContent = school.shortName.charAt(0);
                                    parent.appendChild(span);
                                  }
                                }}
                              />
                            </div>

                            {school.featured && (
                              <Badge className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-none z-10 text-[10px] px-1.5 py-0.5">
                                <Star className="w-2 h-2 mr-0.5 fill-current" />
                                {tx("Partenaire", "Partner")}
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
                                  ✓ {tx("Vérifié", "Verified")}
                                </Badge>
                              )}
                            </div>

                            <p className="text-[10px] text-muted-foreground line-clamp-1 mb-2">
                              {descLabel(school)}
                            </p>

                            <div className="grid grid-cols-3 gap-1 mb-2">
                              <div className="text-center p-1 bg-gradient-to-br from-primary/10 to-primary/5 rounded">
                                <Users className="w-3 h-3 mx-auto mb-0.5 text-primary" />
                                <p className="text-[9px] font-medium">{school.students.toLocaleString()}</p>
                              </div>
                              <div className="text-center p-1 bg-gradient-to-br from-accent/10 to-accent/5 rounded">
                                <Award className="w-3 h-3 mx-auto mb-0.5 text-accent" />
                                <p className="text-[9px] font-medium">{school.certified.toLocaleString()}</p>
                              </div>
                              <div className="text-center p-1 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded">
                                <BookOpen className="w-3 h-3 mx-auto mb-0.5 text-green-600" />
                                <p className="text-[9px] font-medium">{school.completion}%</p>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1 mb-2">
                              {school.programs.slice(0, 2).map((program, i) => (
                                <Badge key={i} variant="secondary" className="text-[7px] px-1 py-0 bg-primary/10 text-primary">
                                  {progLabel(program)}
                                </Badge>
                              ))}
                              {school.programs.length > 2 && (
                                <Badge variant="secondary" className="text-[7px] px-1 py-0 bg-primary/10 text-primary">
                                  +{school.programs.length - 2}
                                </Badge>
                              )}
                            </div>

                            <Link to={`/ecole/${school.id}`}>
                              <Button size="sm" className="w-full h-7 text-xs gap-1 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white border-0">
                                {tx("Voir le profil", "View profile")}
                                <ChevronRight className="w-3 h-3" />
                              </Button>
                            </Link>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>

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
                        aria-label={tx(`Aller à la slide ${index + 1}`, `Go to slide ${index + 1}`)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="text-center text-xs text-muted-foreground mt-6"
              >
                {countText}
              </motion.p>
            </>
          ) : (
            <div className="text-center py-8 bg-muted/30 rounded-xl border-2 border-dashed">
              <Building2 className="w-12 h-12 mx-auto mb-2 text-muted-foreground/50" />
              <h3 className="text-base font-semibold mb-1">{tx("Aucune école trouvée", "No schools found")}</h3>
              <p className="text-xs text-muted-foreground mb-3">
                {tx("Aucune école ne correspond à vos critères de recherche.", "No school matches your search criteria.")}
              </p>
              <Button 
                variant="outline" 
                size="sm"
                className="border-primary text-primary hover:bg-primary hover:text-white"
                onClick={resetAllFilters}
              >
                {tx("Réinitialiser les filtres", "Reset filters")}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Section "Pourquoi devenir partenaire ?" style "For Schools" de About */}
      <section className="py-16 lg:py-20 bg-gradient-to-br from-emerald-50/50 via-teal-50/30 to-cyan-50/50 dark:from-emerald-950/20 dark:via-teal-950/10 dark:to-cyan-950/20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              >
                <School className="w-4 h-4" />
                {tx("Pour les écoles", "For schools")}
              </motion.span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6 text-foreground">
                {tx("Votre école n'est pas encore partenaire ?", "Is your school not a partner yet?")}
              </h2>
              <p className="text-muted-foreground mb-6">
                {tx(
                  "Rejoignez notre réseau d'écoles partenaires et offrez à vos étudiants une plateforme unique pour valoriser leur parcours et booster leur employabilité.",
                  "Join our network of partner schools and give your students a unique platform to showcase their journey and boost their employability."
                )}
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  tx("Certification officielle des PorteCV", "Official PorteCV certification"),
                  tx("Dashboard de suivi par promotion", "Tracking dashboard by class"),
                  tx("Statistiques d'insertion détaillées", "Detailed graduate placement statistics"),
                  tx("Connexion directe avec les recruteurs", "Direct connection with recruiters")
                ].map((item, index) => (
                  <motion.li 
                    key={index} 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/25">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground font-medium">{item}</span>
                  </motion.li>
                ))}
              </ul>
              <Link to="/devenir-partenaire">
                <Button size="lg" className="gap-2">
                  <Building2 className="w-5 h-5" />
                  {tx("Devenir partenaire", "Become a partner")}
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
              <Card className="p-8 border-0 shadow-2xl bg-gradient-to-br from-card via-card to-emerald-500/5 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-transparent dark:from-white/5 pointer-events-none" />
                <div className="relative text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 mx-auto flex items-center justify-center shadow-xl shadow-emerald-500/30">
                    <GraduationCap className="w-10 h-10 text-white" />
                  </div>
                  <p className="text-xl font-bold text-foreground">{tx("Vous représentez une école ?", "Do you represent a school?")}</p>
                  <p className="text-sm text-muted-foreground">
                    {tx(
                      "Contactez-nous pour rejoindre notre réseau et offrir à vos étudiants une visibilité unique auprès des recruteurs.",
                      "Contact us to join our network and give your students unique visibility among recruiters."
                    )}
                  </p>
                  <Link to="/contact">
                    <Button variant="outline" size="lg" className="border-2 border-emerald-500/30 hover:bg-emerald-500/10">
                      <Mail className="w-4 h-4 mr-2" />
                      {tx("Nous contacter", "Contact us")}
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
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
            className="fixed bottom-6 right-6 bg-gradient-to-r from-primary to-accent text-white p-2 rounded-full shadow-lg hover:opacity-90 transition-opacity z-50"
            aria-label={tx("Retour en haut", "Back to top")}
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