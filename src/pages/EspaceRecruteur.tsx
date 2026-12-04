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
import { useTx } from "@/contexts/LanguageContext";
import { ArrowRight, Search, FileText, Briefcase } from "lucide-react";

const EspaceRecruteur = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const tx = useTx();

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

  // Textes affichés (les noms envoyés au panier restent en français)
  const planEn: Record<string, { name: string; description: string; cta: string }> = {
    "1 annonce Basic": { name: "1 Basic listing", description: "Publish up to 3 Basic listings per month for free!", cta: "Post a Basic listing" },
    "1 annonce Premium": { name: "1 Premium listing", description: "Get twice as many applications as with a free Basic listing", cta: "Add to cart" },
    "Annonces illimitées": { name: "Unlimited listings", description: "Publish all your Premium listings with no limit", cta: "Add to cart" },
  };
  const featureEn: Record<string, string> = {
    "Logo gratuit sur votre annonce": "Free logo on your listing",
    "Alerte par email des candidatures reçues": "Email alert for applications received",
    "Réception de candidatures de profils non-inscrits": "Applications from non-registered profiles",
    "Accompagnement pendant la diffusion de votre annonce": "Support while your listing is live",
    "Multidiffusion de votre annonce": "Multiposting of your listing",
    "Envoi de votre offre aux candidats en veille": "Your offer sent to candidates on standby",
    "Remontée de votre annonce en tête de liste": "Your listing pushed to the top of the list",
    "Filtres de gestion des candidatures reçues": "Filters to manage applications received",
  };
  const displayPlans = pricingPlans.map((plan) => {
    const en = planEn[plan.name];
    return {
      ...plan,
      name: tx(plan.name, en.name),
      description: tx(plan.description, en.description),
      ctaLabel: tx(plan.ctaLabel, en.cta),
      features: plan.features.map((f) => ({ ...f, text: tx(f.text, featureEn[f.text] ?? f.text) })),
    };
  });

  // Gestionnaire pour les plans d'annonces
  const handlePlanClick = (plan: typeof pricingPlans[0]) => {
    if (plan.isFree) {
      // Plan Basic → redirection vers la page de publication d'annonce
      navigate("/recruiter/post-job");
      toast({
        title: tx("Publication gratuite", "Free listing"),
        description: tx("Vous allez pouvoir publier votre annonce Basic", "You can now post your Basic listing"),
      });
    } else {
      // Plans payants → ajout au panier
      addToCart("job_posting", plan.name, plan.priceFCFA ?? 0);
      toast({
        title: tx("Ajouté au panier", "Added to cart"),
        description: tx(`${plan.name} a été ajouté à votre panier.`, `${planEn[plan.name]?.name ?? plan.name} has been added to your cart.`),
      });
    }
  };

  // Gestionnaire pour les packs CV
  const handlePackAdd = (packName: string) => {
    const pack = cvPacks.find(p => p.name === packName);
    if (pack) {
      addToCart("cv_pack", packName, pack.priceFCFA);
      toast({
        title: tx("Ajouté au panier", "Added to cart"),
        description: tx(`${packName} a été ajouté à votre panier.`, `${packName} has been added to your cart.`),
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
            backgroundImage: `url('https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=1600&q=80&auto=format')` 
          }}
        />
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-primary-foreground/10 rounded-full blur-2xl" />

        <div className="relative container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6">
              <Briefcase className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground">{tx("Espace Recruteur", "Recruiter Area")}</span>
            </div>

            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4 leading-tight">
              {tx("Recrutez vos futurs", "Hire your future")}{" "}
              <span className="text-accent">{tx("talents gabonais", "Gabonese talent")}</span>
            </h1>
            
            <p className="mx-auto max-w-2xl text-lg text-primary-foreground/90 mb-8">
              {tx("Des profils d'étudiants dont l'école a vérifié les compétences, à Libreville, Port-Gentil et partout au Gabon.", "Student profiles whose skills the school has checked, in Libreville, Port-Gentil and across Gabon.")}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button variant="hero" size="xl" className="gap-2" asChild>
                <Link to="/publier-annonce">
                  <FileText className="w-5 h-5" />
                  {tx("Publier une annonce", "Post a job listing")}
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="hero-outline" size="xl" className="gap-2" asChild>
                <Link to="/cvtheque">
                  <Search className="w-5 h-5" />
                  {tx("Explorer la CVthèque", "Explore the CV library")}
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
              {tx("Publiez vos annonces d'emploi et recrutez !", "Post your job listings and hire!")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {tx("Choisissez le forfait adapté à vos besoins de recrutement", "Choose the plan that fits your hiring needs")}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-4 max-w-6xl mx-auto">
            {displayPlans.map((plan, index) => (
              <div
                key={index}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <PricingCard
                  {...plan}
                  onAddToCart={() => handlePlanClick(pricingPlans[index])}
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
              {tx("Recherchez sur la CVthèque les profils qui vous intéressent !", "Search the CV library for the profiles you need!")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {tx("Achetez un accès direct à des profils qualifiés et certifiés", "Buy direct access to qualified, certified profiles")}
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <CVPackTable />
          </div>
        </div>
      </section>

      {/* Companies Section */}
      <section className="py-16 lg:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
              {tx("Les entreprises qui recrutent", "Companies that are hiring")}
            </h2>
            <p className="text-muted-foreground">
              {tx("Rejoignez les entreprises leaders qui font confiance à PorteCV pour trouver leurs futurs talents", "Join the leading companies that trust PorteCV to find their future talent")}
            </p>
          </div>

          <CompanyCarousel />

          <div className="text-center mt-10">
            <Button variant="outline" size="lg" className="gap-2" onClick={() => navigate("/auth")}>
              <Briefcase className="w-5 h-5" />
              {tx("Rejoindre ces entreprises", "Join these companies")}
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
            {tx("Prêt à recruter vos futurs talents ?", "Ready to hire your future talent?")}
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            {tx(
              "Rejoignez les centaines d'entreprises gabonaises qui utilisent PorteCV pour trouver des profils qualifiés et certifiés.",
              "Join the hundreds of Gabonese companies using PorteCV to find qualified, certified profiles."
            )}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="hero" size="xl" className="gap-2" onClick={() => navigate("/auth")}>
              {tx("Commencer maintenant", "Get started now")}
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="hero-outline" size="xl" onClick={() => navigate("/contact-commercial")}>
              {tx("Contacter l'équipe commerciale", "Contact our sales team")}
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default EspaceRecruteur;