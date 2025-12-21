import { Link } from "react-router-dom";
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
      name: "Marie Ndong",
      formation: "Master en Informatique",
      niveau: "Bac+5",
      competences: ["Python", "Data Science", "SQL"],
      disponibilite: "Immédiate",
      score: 92,
      region: "Libreville",
      certifie: true,
    },
    {
      name: "Jean-Pierre Mba",
      formation: "Licence Gestion",
      niveau: "Bac+3",
      competences: ["Comptabilité", "Excel", "SAP"],
      disponibilite: "Janvier 2025",
      score: 85,
      region: "Port-Gentil",
      certifie: true,
    },
    {
      name: "Christelle Ondo",
      formation: "BTS Commerce International",
      niveau: "Bac+2",
      competences: ["Négociation", "Anglais", "CRM"],
      disponibilite: "Immédiate",
      score: 78,
      region: "Franceville",
      certifie: true,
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
        <div className="absolute top-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-primary-foreground/10 rounded-full blur-2xl" />

        <div className="relative container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-4xl mx-auto text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground">La plateforme n°1 de l'emploi junior au Gabon</span>
            </div>
            
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
              Le CV académique certifié qui connecte les{" "}
              <span className="text-accent">talents gabonais</span>{" "}
              à leur premier emploi
            </h1>
            
            <p className="text-lg lg:text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
              Créez votre PorteCV Premium, faites-le certifier par votre école, 
              et accédez aux meilleures opportunités du marché gabonais.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button variant="hero" size="xl" className="gap-2">
                <GraduationCap className="w-5 h-5" />
                Créer mon PorteCV
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Link to="/espace-recruteur">
                <Button variant="hero-outline" size="xl" className="gap-2">
                  <Building2 className="w-5 h-5" />
                  Espace Recruteur
                </Button>
              </Link>
            </div>
          </div>

          {/* Search Bar */}
          <div className="max-w-5xl mx-auto">
            <SearchBar variant="hero" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 lg:py-16 bg-muted">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <StatCard {...stat} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vue Recruteur Express */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="inline-block bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              Vue Recruteur Express
            </span>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Découvrez nos talents certifiés
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Parcourez rapidement les profils de nos étudiants et jeunes diplômés. 
              Chaque PorteCV est vérifié et certifié par son établissement.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {profiles.map((profile, index) => (
              <div 
                key={index}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <ProfileCard {...profile} />
              </div>
            ))}
          </div>

          <div className="text-center">
            <Button variant="outline" size="lg" className="gap-2">
              Voir tous les profils
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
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
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Engagés pour l'emploi au Gabon
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Une plateforme pensée pour chaque acteur de l'écosystème emploi gabonais
            </p>
          </div>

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
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 lg:py-24 bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-secondary-foreground/80 max-w-2xl mx-auto">
              Un processus simple et guidé pour créer votre PorteCV certifié
            </p>
          </div>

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
              <div key={index} className="text-center group">
                <div className="relative inline-block mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-secondary-foreground/10 flex items-center justify-center group-hover:bg-accent group-hover:scale-110 transition-all duration-300">
                    <item.icon className="w-8 h-8 text-secondary-foreground group-hover:text-accent-foreground" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-sm font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-secondary-foreground/70">{item.description}</p>
              </div>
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
            <Button variant="hero" size="xl" className="gap-2">
              Créer mon PorteCV gratuitement
              <ArrowRight className="w-5 h-5" />
            </Button>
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
