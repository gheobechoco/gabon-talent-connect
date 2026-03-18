import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { motion, useScroll, useTransform } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SearchBar from "@/components/SearchBar";
import TalentCarousel from "@/components/landing/TalentCarousel";
import CompanyCarousel from "@/components/CompanyCarousel";
import ValueCard from "@/components/ValueCard";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import heroBg from "@/assets/hero-bg.jpg";
import { useGsapScroll } from "@/hooks/useGsapScroll";
import { useAuth } from "@/contexts/AuthContext";
import {
  GraduationCap,
  Building2,
  School,
  ArrowRight,
  CheckCircle2,
  Users,
  FileCheck,
  Handshake,
  QrCode,
  Sparkles,
  Star,
  Eye,
  Medal,
  Trophy,
  Award,
  ChevronRight,
  Briefcase
} from "lucide-react";

// Données des meilleurs profils (plus utilisées mais conservées au cas où)
const topProfiles = [
  // Licence 1
  { id: "2", name: "Jérémie Bonheur", niveau: "Licence 1", filiere: "Économie", ecole: "INSG", score: 95, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
  { id: "3", name: "Fredericka Mouelet", niveau: "Licence 1", filiere: "Marketing", ecole: "SUP DE COM", score: 92, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200" },
  { id: "4", name: "Bricia Ekomi", niveau: "Licence 1", filiere: "Droit", ecole: "SUP DE COM", score: 89, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200" },
  { id: "5", name: "Pierre Mba", niveau: "Licence 1", filiere: "Gestion", ecole: "IPM", score: 87, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200" },
  
  // Licence 2
  { id: "6", name: "Ange Mboumba", niveau: "Licence 2", filiere: "Marketing", ecole: "SUP DE COM", score: 94, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
  { id: "7", name: "Yannick Ndong", niveau: "Licence 2", filiere: "Réseaux", ecole: "ESTIC", score: 91, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200" },
  { id: "8", name: "Prisca Obiang", niveau: "Licence 2", filiere: "Communication", ecole: "INSG", score: 88, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200" },
  { id: "9", name: "Arnaud Mba", niveau: "Licence 2", filiere: "Comptabilité", ecole: "IPM", score: 86, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
  { id: "10", name: "Mélanie Nguema", niveau: "Licence 2", filiere: "RH", ecole: "INSG", score: 85, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200" },
  
  // Licence 3
  { id: "11", name: "Steeve Moussavou", niveau: "Licence 3", filiere: "Informatique", ecole: "ESTIC", score: 97, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
  { id: "12", name: "Sandra Moussodji", niveau: "Licence 3", filiere: "Marketing", ecole: "SUP DE COM", score: 93, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200" },
  { id: "13", name: "Ghislain Maganga", niveau: "Licence 3", filiere: "Gestion", ecole: "INSG", score: 90, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
  { id: "14", name: "Charlène Bourdes", niveau: "Licence 3", filiere: "RH", ecole: "SUP DE COM", score: 88, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200" },
  { id: "15", name: "Franck Mihindou", niveau: "Licence 3", filiere: "Commerce", ecole: "IPM", score: 86, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
  
  // Master 1
  { id: "16", name: "Jordan Mouity", niveau: "Master 1", filiere: "Finance", ecole: "INSG", score: 95, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
  { id: "17", name: "Laetitia Ngoua", niveau: "Master 1", filiere: "Marketing", ecole: "SUP DE COM", score: 92, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200" },
  { id: "18", name: "Ulrich Momba", niveau: "Master 1", filiere: "Logistique", ecole: "IPM", score: 89, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200" },
  { id: "19", name: "Dorcas Moussavou", niveau: "Master 1", filiere: "Management", ecole: "ESTIC", score: 87, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200" },
  { id: "20", name: "Kevin Meye", niveau: "Master 1", filiere: "Ingénierie", ecole: "ESTIC", score: 86, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
  
  // Master 2
  { id: "21", name: "Geoff Mouelet", niveau: "Master 2", filiere: "Développement", ecole: "ESTIC", score: 99, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
  { id: "22", name: "Rilogue Barre", niveau: "Master 2", filiere: "Marketing", ecole: "SUP DE COM", score: 96, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
  { id: "23", name: "Souvi Diponne", niveau: "Master 2", filiere: "Finance", ecole: "INSG", score: 94, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200" },
  { id: "24", name: "Ellang Meza", niveau: "Master 2", filiere: "Génie Civil", ecole: "IPM", score: 91, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200" },
  { id: "25", name: "Ogoula Malory", niveau: "Master 2", filiere: "Commerce", ecole: "SUP DE COM", score: 89, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200" },
];

const getScoreColor = (score: number) => {
  if (score >= 90) return "text-emerald-600 bg-emerald-50";
  if (score >= 80) return "text-blue-600 bg-blue-50";
  return "text-amber-600 bg-amber-50";
};

const getNiveauIcon = (niveau: string) => {
  switch(niveau) {
    case "Licence 1": return "L1";
    case "Licence 2": return "L2";
    case "Licence 3": return "L3";
    case "Master 1": return "M1";
    case "Master 2": return "M2";
    default: return niveau;
  }
};

const Index = () => {
  useGsapScroll();
  const { hasRole } = useAuth();
  const isRecruiter = hasRole("recruiter");
  
  // Hooks pour l'effet de parallaxe
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 100]);
  const y2 = useTransform(scrollY, [0, 500], [0, -100]);

  const stats = [
    {
      value: "2,547",
      label: "PorteCV certifiés",
      sublabel: "Profils vérifiés par nos écoles",
      preview: {
        thisMonth: "+127",
        lastMonth: "+98",
        trend: "up" as const,
        trendLabel: "+29% vs mois dernier",
        sparkData: [
          { label: "Sep", value: 68 },
          { label: "Oct", value: 84 },
          { label: "Nov", value: 79 },
          { label: "Déc", value: 91 },
          { label: "Jan", value: 98 },
          { label: "Fév", value: 127 },
        ],
      },
    },
    {
      value: "152",
      label: "Entreprises partenaires",
      sublabel: "Qui recrutent activement",
      preview: {
        thisMonth: "+8",
        lastMonth: "+5",
        trend: "up" as const,
        trendLabel: "+3 nouvelles entreprises",
        sparkData: [
          { label: "Sep", value: 3 },
          { label: "Oct", value: 4 },
          { label: "Nov", value: 6 },
          { label: "Déc", value: 5 },
          { label: "Jan", value: 5 },
          { label: "Fév", value: 8 },
        ],
      },
    },
    {
      value: "45",
      label: "Écoles affiliées",
      sublabel: "Dans tout le Gabon",
      preview: {
        thisMonth: "+2",
        lastMonth: "+1",
        trend: "up" as const,
        trendLabel: "UOB & ESGI ce mois",
        sparkData: [
          { label: "Sep", value: 1 },
          { label: "Oct", value: 0 },
          { label: "Nov", value: 2 },
          { label: "Déc", value: 1 },
          { label: "Jan", value: 1 },
          { label: "Fév", value: 2 },
        ],
      },
    },
    {
      value: "89%",
      label: "Taux de placement",
      sublabel: "En moins de 6 mois",
      preview: {
        thisMonth: "91%",
        lastMonth: "87%",
        trend: "up" as const,
        trendLabel: "+4 points ce mois",
        sparkData: [
          { label: "Sep", value: 82 },
          { label: "Oct", value: 84 },
          { label: "Nov", value: 85 },
          { label: "Déc", value: 86 },
          { label: "Jan", value: 87 },
          { label: "Fév", value: 91 },
        ],
      },
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section - MODIFIÉE : suppression de overflow-hidden */}
      <section className="relative">
        {/* Background gradient */}
        <div className="absolute inset-0 gradient-hero" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-overlay" 
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        
        {/* Decorative elements with parallax */}
        <motion.div 
          className="absolute top-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl"
          style={{ y: y1 }}
          animate={{ 
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-10 left-10 w-48 h-48 bg-primary-foreground/10 rounded-full blur-2xl"
          style={{ y: y2 }}
          animate={{ 
            scale: [1, 1.3, 1],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />

        <div className="relative container mx-auto px-4 py-16 lg:py-24">
          <motion.div 
            className="max-w-4xl mx-auto text-center mb-10 gsap-hero-content"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground">La plateforme n°1 de l'emploi junior au Gabon</span>
            </motion.div>
            
            <motion.h1 
              className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              Le CV académique certifié qui connecte les{" "}
              <span className="text-accent">talents gabonais</span>{" "}
              à leur premier emploi
            </motion.h1>
            
            <motion.p 
              className="text-lg lg:text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: false }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              Créez votre PorteCV Premium, faites-le certifier par votre école, 
              et accédez aux meilleures opportunités du marché gabonais.
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              <Link to="/student/portecv/create">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                  <Button variant="hero" size="xl" className="gap-2">
                    <GraduationCap className="w-5 h-5" />
                    Créer mon PorteCV
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </motion.div>
              </Link>
              <Link to="/espace-recruteur">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                  <Button variant="hero-outline" size="xl" className="gap-2">
                    <Building2 className="w-5 h-5" />
                    Espace Recruteur
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Search Bar */}
          <motion.div 
            className="max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <SearchBar variant="hero" />
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 lg:py-16 bg-muted gsap-stats-section">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="gsap-stat-card">
                <StatCard {...stat} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Talent Carousel */}
      <TalentCarousel />

      {/* Companies Section - CORRIGÉE */}
      <section className="py-16 lg:py-20 bg-muted gsap-company-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Les entreprises qui recrutent
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Rejoignez les entreprises leaders qui font confiance à PorteCV pour trouver leurs futurs talents
            </p>
          </div>

          <CompanyCarousel />

          {/* Bouton unique */}
          <div className="flex justify-center mt-8">
            <Link to="/espace-recruteur">
              <Button 
                size="lg" 
                className="gap-2 px-8 py-3 rounded-full bg-primary text-white font-semibold shadow-md hover:bg-primary/90 transition-all duration-300"
              >
                Voir toutes les entreprises
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-16 lg:py-24 gsap-value-section">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Engagés pour l'emploi au Gabon
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Une plateforme pensée pour chaque acteur de l'écosystème emploi gabonais
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <div className="gsap-value-card">
              <ValueCard
              icon={GraduationCap}
              title="Étudiants & Diplômés"
              subtitle="Votre premier emploi commence ici"
              features={[
                "Créez votre PorteCV en 30 minutes",
                "Certification officielle par votre école",
                "Accès gratuit et illimité aux offres",
                "Assistant IA pour optimiser votre profil",
              ]}
              ctaLabel="Créer mon PorteCV"
              ctaHref="/student/portecv/create"
              variant="student"
              index={0}
            />
            </div>
            
            <div className="gsap-value-card">
              <ValueCard
              icon={Building2}
              title="Entreprises"
              subtitle="Recrutez les meilleurs juniors"
              features={[
                "Vue Recruteur Express en 10 secondes",
                "Profils certifiés et vérifiés",
                "Matching intelligent par compétences",
                "Tableau de bord de suivi candidatures",
              ]}
              ctaLabel="Découvrir nos offres"
              ctaHref="/espace-recruteur"
              variant="recruiter"
              index={1}
            />
            </div>
            
            <div className="gsap-value-card">
              <ValueCard
              icon={School}
              title="Écoles & Universités"
              subtitle="Suivez l'insertion de vos étudiants"
              features={[
                "Dashboard de suivi par promotion",
                "Certification officielle des PorteCV",
                "Statistiques d'insertion par filière",
                "Connexion directe avec les recruteurs",
              ]}
              ctaLabel="Devenir partenaire"
              ctaHref="/devenir-partenaire"
              variant="school"
              index={2}
            />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 lg:py-24 bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-secondary-foreground/80 max-w-2xl mx-auto">
              Un processus simple et guidé pour créer votre PorteCV certifié
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                icon: Users,
                step: "01",
                title: "Créez votre compte",
                description: "Inscrivez-vous gratuitement avec votre email académique",
              },
              {
                icon: FileCheck,
                step: "02",
                title: "Remplissez votre PorteCV",
                description: "Notre assistant IA vous guide étape par étape",
              },
              {
                icon: CheckCircle2,
                step: "03",
                title: "Faites-le certifier",
                description: "Votre école valide officiellement vos informations",
              },
              {
                icon: Handshake,
                step: "04",
                title: "Décrochez votre emploi",
                description: "Les recruteurs vous contactent directement",
              },
            ].map((item, index) => (
              <motion.div 
                key={index} 
                className="text-center group cursor-pointer"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="relative inline-block mb-4">
                  <motion.div 
                    className="w-16 h-16 rounded-2xl bg-secondary-foreground/10 flex items-center justify-center group-hover:bg-accent transition-colors duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <item.icon className="w-8 h-8 text-secondary-foreground group-hover:text-accent-foreground transition-colors" />
                  </motion.div>
                  <motion.span 
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-sm font-bold flex items-center justify-center"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + index * 0.15, type: "spring", stiffness: 500 }}
                  >
                    {item.step}
                  </motion.span>
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-secondary-foreground/70">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* QR Code Feature */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-accent/10 text-accent-foreground text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                Innovation
              </span>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-6">
                Du CV papier au PorteCV numérique en un scan
              </h2>
              <p className="text-muted-foreground mb-6">
                Générez un QR code unique pour votre PorteCV. Les recruteurs lors des job dating 
                peuvent scanner votre CV papier et accéder instantanément à votre profil complet en ligne.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "QR code personnalisé et sécurisé",
                  "Accès instantané à votre profil numérique",
                  "Statistiques de consultation en temps réel",
                  "Parfait pour les salons et événements",
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-3 text-foreground">
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button size="lg" className="gap-2">
                <QrCode className="w-5 h-5" />
                Générer mon QR code
              </Button>
            </div>

            <div className="relative">
              <div className="aspect-square max-w-md mx-auto bg-gradient-to-br from-primary/5 to-accent/5 rounded-3xl p-8 flex items-center justify-center">
                <div className="w-72 bg-card rounded-2xl shadow-lg flex flex-col items-center justify-center p-6 border border-border">
                  <QRCodeSVG
                    value={`${window.location.origin}/portecv/marie-ndong`}
                    size={160}
                    bgColor="transparent"
                    fgColor="hsl(215, 25%, 15%)"
                    level="H"
                    includeMargin={false}
                    className="mb-4"
                  />
                  <p className="text-sm font-semibold text-foreground">Marie Ndong</p>
                  <p className="text-xs text-muted-foreground">Master en Informatique</p>
                  <p className="text-[10px] text-primary mt-1 font-mono truncate max-w-full">
                    portecv/marie-ndong
                  </p>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute top-4 right-4 bg-success text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full animate-float">
                ✓ Certifié
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 gradient-hero gsap-cta">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary-foreground mb-6">
            {isRecruiter ? "Prêt à trouver vos futurs talents ?" : "Prêt à lancer votre carrière ?"}
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            {isRecruiter 
              ? "Publiez vos annonces et accédez à notre base de talents certifiés pour recruter les meilleurs profils gabonais."
              : "Rejoignez les milliers d'étudiants gabonais qui ont déjà créé leur PorteCV et accédé à de nouvelles opportunités professionnelles."
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isRecruiter ? (
              <Link to="/recruiter/post-job">
                <Button variant="hero" size="xl" className="gap-2">
                  <Briefcase className="w-5 h-5" />
                  Publier une annonce
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            ) : (
              <Link to="/student/portecv/create">
                <Button variant="hero" size="xl" className="gap-2">
                  Créer mon PorteCV gratuitement
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            )}
            <Link to="/about">
              <Button variant="hero-outline" size="xl">
                En savoir plus
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;