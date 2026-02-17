import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SearchBar from "@/components/SearchBar";
import ProfileCard from "@/components/ProfileCard";
import CompanyCarousel from "@/components/CompanyCarousel";
import ValueCard from "@/components/ValueCard";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";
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
  Sparkles
} from "lucide-react";

const Index = () => {
  // Mock data for profile cards
  const profiles = [
    {
      id: "marie-ndong",
      name: "Marie Ndong",
      formation: "Master 2 Management & Audit",
      niveau: "Bac+5",
      competences: ["Management stratégique", "Audit Interne"],
      disponibilite: "Immédiate",
      score: 92,
      region: "Libreville",
      certifie: true,
      photoUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200",
    },
    {
      id: "jean-pierre-mba",
      name: "Jean-Pierre Mba",
      formation: "Master 1 Ingénierie & Sécurité",
      niveau: "Bac+4",
      competences: ["Ingénierie Systèmes", "Cyber-sécurité"],
      disponibilite: "Juin 2025",
      score: 85,
      region: "Port-Gentil",
      certifie: true,
      photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    },
    {
      id: "christelle-ondo",
      name: "Christelle Ondo",
      formation: "Licence 3 Droit & RH",
      niveau: "Bac+3",
      competences: ["Droit & Fiscalité", "Ressources Humaines"],
      disponibilite: "Immédiate",
      score: 78,
      region: "Franceville",
      certifie: true,
      photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    },
    {
      id: "alain-akoure",
      name: "Alain Akouré",
      formation: "Licence 2 Gestion & Com",
      niveau: "Bac+2",
      competences: ["Communication", "Gestion de projet"],
      disponibilite: "Stage",
      score: 80,
      region: "Libreville",
      certifie: true,
      photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
    },
    {
      id: "sarah-ntoutoume",
      name: "Sarah Ntoutoume",
      formation: "Licence 1 Généraliste",
      niveau: "Bac+1",
      competences: ["Excel", "Anglais", "Négociation"],
      disponibilite: "Alternance",
      score: 74,
      region: "Oyem",
      certifie: true,
      photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200",
    },
  ];

  const stats = [
    { value: "2,500+", label: "PorteCV certifiés", sublabel: "Profils vérifiés par nos écoles" },
    { value: "150+", label: "Entreprises partenaires", sublabel: "Qui recrutent activement" },
    { value: "45", label: "Écoles affiliées", sublabel: "Dans tout le Gabon" },
    { value: "89%", label: "Taux de placement", sublabel: "En moins de 6 mois" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 gradient-hero" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-overlay" 
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        
        {/* Decorative elements */}
        <motion.div 
          className="absolute top-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.3, 0.2]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-10 left-10 w-48 h-48 bg-primary-foreground/10 rounded-full blur-2xl"
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />

        <div className="relative container mx-auto px-4 py-16 lg:py-24">
          <motion.div 
            className="max-w-4xl mx-auto text-center mb-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground">La plateforme n°1 de l'emploi junior au Gabon</span>
            </motion.div>
            
            <motion.h1 
              className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              Le CV académique certifié qui connecte les{" "}
              <span className="text-accent">talents gabonais</span>{" "}
              à leur premier emploi
            </motion.h1>
            
            <motion.p 
              className="text-lg lg:text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              Créez votre PorteCV Premium, faites-le certifier par votre école, 
              et accédez aux meilleures opportunités du marché gabonais.
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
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
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <SearchBar variant="hero" />
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 lg:py-16 bg-muted">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {stats.map((stat, index) => (
              <StatCard key={index} {...stat} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Vue Recruteur Express */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <motion.span 
              className="inline-block bg-accent/10 text-accent text-xs font-semibold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest"
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              PorteCVs certifiés par niveau
            </motion.span>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4 italic">
              Découvrez les 25 meilleurs PorteCV
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explorez notre sélection de talents diversifiés, du premier cycle au Master.
              Chaque profil est rigoureusement certifié pour répondre à vos besoins spécifiques.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-10">
            {profiles.map((profile, index) => (
              <ProfileCard key={profile.id} {...profile} index={index} />
            ))}
          </div>

          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Link to="/cvtheque">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                <Button variant="outline" size="lg" className="gap-2">
                  Voir les 25 profils →
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Companies Section */}
      <section className="py-16 lg:py-20 bg-muted">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Les entreprises qui recrutent
            </h2>
            <p className="text-muted-foreground">
              Rejoignez les entreprises leaders qui font confiance à PorteCV pour trouver leurs futurs talents
            </p>
          </div>

          <CompanyCarousel />
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-16 lg:py-24">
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
              ctaHref="/signup/student"
              variant="student"
              index={0}
            />
            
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
              ctaHref="/signup/recruiter"
              variant="recruiter"
              index={1}
            />
            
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
              ctaHref="/signup/school"
              variant="school"
              index={2}
            />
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
                <div className="w-64 h-64 bg-card rounded-2xl shadow-lg flex flex-col items-center justify-center p-6 border border-border">
                  <div className="w-32 h-32 bg-foreground rounded-xl mb-4 flex items-center justify-center">
                    <QrCode className="w-24 h-24 text-background" />
                  </div>
                  <p className="text-sm font-medium text-foreground">Marie Ndong</p>
                  <p className="text-xs text-muted-foreground">Master en Informatique</p>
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
      <section className="py-16 lg:py-24 gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary-foreground mb-6">
            Prêt à lancer votre carrière ?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Rejoignez les milliers d'étudiants gabonais qui ont déjà créé leur PorteCV 
            et accédé à de nouvelles opportunités professionnelles.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/student/portecv/create">
              <Button variant="hero" size="xl" className="gap-2">
                Créer mon PorteCV gratuitement
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="hero-outline" size="xl">
              En savoir plus
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
