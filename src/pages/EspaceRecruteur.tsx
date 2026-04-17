import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PricingCard from "@/components/recruteur/PricingCard";
import CVPackTable from "@/components/recruteur/CVPackTable";
import CabinetSection from "@/components/recruteur/CabinetSection";
import HowItWorks from "@/components/recruteur/HowItWorks";
import MissionSection from "@/components/recruteur/MissionSection";
import RecruiterStats from "@/components/recruteur/RecruiterStats";
import CompanyCarousel from "@/components/CompanyCarousel";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, FileText, Briefcase, Sparkles } from "lucide-react";

const EspaceRecruteur = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();

  // Pricing plans data
  const pricingPlans = [
    {
      name: "1 annonce Basic",
      description: "Publiez gratuitement jusqu'à 3 annonces Basic par mois !",
      isFree: true,
      ctaLabel: "Publier une annonce Basic",
      features: [
        { text: "Logo gratuit sur votre annonce", included: true },
        { text: "Alerte par email des candidatures reçues", included: true },
        { text: "Réception de candidatures de profils non-inscrits", included: true },
        { text: "Accompagnement pendant la diffusion de votre annonce", included: false },
        { text: "Multidiffusion de votre annonce", included: false },
        { text: "Envoi de votre offre aux candidats en veille", included: false },
        { text: "Remontée de votre annonce en tête de liste", included: false },
        { text: "Filtres de gestion des candidatures reçues", included: false },
      ],
    },
    {
      name: "1 annonce Premium",
      description: "Multiplier par 2 le nombre de candidatures vs. annonce Basic gratuite",
      priceFCFA: 50000,
      priceUSD: 89.25,
      ctaLabel: "Ajouter au panier",
      popular: true,
      features: [
        { text: "Logo gratuit sur votre annonce", included: true },
        { text: "Alerte par email des candidatures reçues", included: true },
        { text: "Réception de candidatures de profils non-inscrits", included: true },
        { text: "Accompagnement pendant la diffusion de votre annonce", included: true },
        { text: "Multidiffusion de votre annonce", included: true },
        { text: "Envoi de votre offre aux candidats en veille", included: true },
        { text: "Remontée de votre annonce en tête de liste", included: true },
        { text: "Filtres de gestion des candidatures reçues", included: true },
      ],
    },
    {
      name: "Annonces illimitées",
      description: "Publiez toutes vos annonces Premium en illimité",
      priceFCFA: 95000,
      priceUSD: 169.58,
      ctaLabel: "Ajouter au panier",
      features: [
        { text: "Logo gratuit sur votre annonce", included: true },
        { text: "Alerte par email des candidatures reçues", included: true },
        { text: "Réception de candidatures de profils non-inscrits", included: true },
        { text: "Accompagnement pendant la diffusion de votre annonce", included: true },
        { text: "Multidiffusion de votre annonce", included: true },
        { text: "Envoi de votre offre aux candidats en veille", included: true },
        { text: "Remontée de votre annonce en tête de liste", included: true },
        { text: "Filtres de gestion des candidatures reçues", included: true },
      ],
    },
  ];

  // CV Packs data
  const cvPacks = [
    {
      name: "20 CV",
      priceFCFA: 70000,
      priceUSD: 124.95,
      benefits: ["Accès 20 CV", "Contact direct"],
    },
    {
      name: "50 CV",
      priceFCFA: 140000,
      priceUSD: 249.90,
      benefits: ["Matching personnalisé", "Support prioritaire"],
    },
    {
      name: "100 CV",
      priceFCFA: 210000,
      priceUSD: 374.85,
      benefits: ["Statistiques avancées", "Export données"],
    },
  ];

  // Gestionnaire pour les plans d'annonces
  const handlePlanClick = (plan: typeof pricingPlans[0]) => {
    if (plan.isFree) {
      // Plan Basic → redirection vers la page de publication d'annonce
      navigate("/recruiter/post-job");
      toast({
        title: "Publication gratuite",
        description: "Vous allez pouvoir publier votre annonce Basic",
      });
    } else {
      // Plans payants → ajout au panier
      addToCart("job_posting", plan.name, plan.priceFCFA ?? 0);
      toast({
        title: "Ajouté au panier",
        description: `${plan.name} a été ajouté à votre panier.`,
      });
    }
  };

  // Gestionnaire pour les packs CV
  const handlePackAdd = (packName: string) => {
    const pack = cvPacks.find(p => p.name === packName);
    if (pack) {
      addToCart("cv_pack", packName, pack.priceFCFA);
      toast({
        title: "Ajouté au panier",
        description: `${packName} a été ajouté à votre panier.`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-overlay"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=2787')` 
          }}
        />
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-primary-foreground/10 rounded-full blur-2xl" />

        <div className="relative container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground">Espace Recruteur</span>
            </div>

            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4 leading-tight">
              Recrutez vos futurs{" "}
              <span className="text-accent">talents gabonais</span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-primary-foreground/90 mb-8">
              <span className="font-semibold">Notre ADN</span> = Engagement + Conseil + Excellence
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button variant="hero" size="xl" className="gap-2" asChild>
                <Link to="/publier-annonce">
                  <FileText className="w-5 h-5" />
                  Publier une annonce
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="hero-outline" size="xl" className="gap-2" asChild>
                <Link to="/cvtheque">
                  <Search className="w-5 h-5" />
                  Explorer la CVthèque
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <RecruiterStats />

      {/* Pricing Section - Job Posts */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-block w-16 h-1 bg-primary rounded-full mb-6" />
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
              Publiez vos annonces d'emploi et recrutez !
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choisissez le forfait adapté à vos besoins de recrutement
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-4 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <PricingCard
                  {...plan}
                  onAddToCart={() => handlePlanClick(plan)}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CV Packs Section */}
      <section className="py-16 lg:py-24 bg-muted">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-block w-16 h-1 bg-primary rounded-full mb-6" />
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
              Recherchez sur la CVthèque les profils qui vous intéressent !
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Achetez un accès direct à des profils qualifiés et certifiés
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <CVPackTable
              packs={cvPacks}
              onAddToCart={handlePackAdd}
            />
          </div>
        </div>
      </section>

      {/* Companies Section */}
      <section className="py-16 lg:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
              Les entreprises qui recrutent
            </h2>
            <p className="text-muted-foreground">
              Rejoignez les entreprises leaders qui font confiance à PorteCV pour trouver leurs futurs talents
            </p>
          </div>

          <CompanyCarousel />

          <div className="text-center mt-10">
            <Button variant="outline" size="lg" className="gap-2" onClick={() => navigate("/auth")}>
              <Briefcase className="w-5 h-5" />
              Rejoindre ces entreprises
            </Button>
          </div>
        </div>
      </section>

      {/* Cabinet Section */}
      <CabinetSection />

      {/* Mission & Values */}
      <MissionSection />

      {/* How It Works */}
      <HowItWorks />

      {/* CTA Section */}
      <section className="py-16 lg:py-24 gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary-foreground mb-6">
            Prêt à recruter vos futurs talents ?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Rejoignez les centaines d'entreprises gabonaises qui utilisent PorteCV 
            pour trouver des profils qualifiés et certifiés.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="hero" size="xl" className="gap-2" onClick={() => navigate("/auth")}>
              Commencer maintenant
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="hero-outline" size="xl" onClick={() => navigate("/contact-commercial")}>
              Contacter l'équipe commerciale
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default EspaceRecruteur;