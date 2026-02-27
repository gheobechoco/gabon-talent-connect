import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
  ChevronRight
} from "lucide-react";

// Données des meilleurs profils (à remplacer par des données réelles plus tard)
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

// Grouper par niveau
const niveaux = ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];
const profilesByNiveau = niveaux.map(niveau => ({
  niveau,
  profiles: topProfiles.filter(p => p.niveau === niveau).slice(0, 5)
}));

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

      {/* Talent Carousel */}
      <TalentCarousel />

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

      {/* NOUVELLE SECTION : Les 25 Meilleurs PorteCV */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="mb-4 px-4 py-1.5 bg-accent/10 text-accent border-accent/20 text-sm">
              <Trophy className="w-4 h-4 mr-1" /> Talents d'exception
            </Badge>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Les 25 meilleurs PorteCV
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Découvrez les profils les plus remarquables, classés par niveau d'étude
            </p>
          </motion.div>

          {/* Grille des niveaux */}
          <div className="space-y-8">
            {profilesByNiveau.map((groupe, idx) => (
              <motion.div
                key={groupe.niveau}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-bold text-primary">{getNiveauIcon(groupe.niveau)}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground">{groupe.niveau}</h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {groupe.profiles.map((profile, i) => (
                    <motion.div
                      key={profile.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -4 }}
                      className="group"
                    >
                      <Link to={`/portecv/${profile.id}`}>
                        <Card className="p-4 hover:shadow-lg transition-all border-2 hover:border-accent/50">
                          <div className="relative mb-3">
                            <div className="w-16 h-16 rounded-full mx-auto overflow-hidden ring-2 ring-border group-hover:ring-accent transition-all">
                              <img src={profile.photo} alt={profile.name} className="w-full h-full object-cover" />
                            </div>
                            {i === 0 && (
                              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-accent flex items-center justify-center">
                                <Medal className="w-3 h-3 text-accent-foreground" />
                              </div>
                            )}
                          </div>
                          
                          <h4 className="font-semibold text-sm text-center mb-1 truncate">{profile.name}</h4>
                          <p className="text-xs text-muted-foreground text-center mb-2">{profile.filiere}</p>
                          <p className="text-[10px] text-primary text-center mb-2">{profile.ecole}</p>
                          
                          <div className="flex items-center justify-center gap-1">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getScoreColor(profile.score)}`}>
                              {profile.score}%
                            </span>
                          </div>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bouton Voir les 25 profils */}
          <motion.div 
            className="text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Link to="/recruiter/top25">
              <Button size="lg" className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground px-8">
                <Eye className="w-5 h-5" />
                Voir les 25 profils
                <ChevronRight className="w-5 h-5" />
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground mt-3">
              Explorez le classement complet des meilleurs talents certifiés
            </p>
          </motion.div>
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