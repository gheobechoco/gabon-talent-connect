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
import { PLANS } from "@/data/pricing";
import type { CatalogCode } from "@/lib/payments";
import { ArrowRight, Search, FileText, Briefcase } from "lucide-react";

/** Prix HT issus de src/data/pricing.ts (identiques au catalogue serveur price_catalog) */
const planPrice = (id: string) => PLANS.find((p) => p.id === id)?.priceFCFA ?? 0;

const EspaceRecruteur = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const tx = useTx();

  // Forfaits d'annonces (les noms envoyés au panier restent en français ; le code fixe le prix facturé)
  const pricingPlans: Array<{
    name: string; description: string; isFree?: boolean; priceFCFA?: number; ctaLabel: string; popular?: boolean;
    code?: CatalogCode; features: { text: string; included: boolean }[];
  }> = [
    {
      name: "1 annonce Basic",
      description: "Annonce de stage gratuite, en ligne 60 jours.",
      isFree: true,
      ctaLabel: "Publier une annonce Basic",
      features: [
        { text: "En ligne 60 jours", included: true },
        { text: "Logo gratuit sur votre annonce", included: true },
        { text: "Alerte par email des candidatures reçues", included: true },
        { text: "Envoi de votre offre aux candidats en alerte emploi", included: true },
        { text: "Remontée de votre annonce en tête de liste", included: false },
      ],
    },
    {
      name: "1 annonce Premium",
      description: "Une annonce mise en avant en tête de liste.",
      priceFCFA: planPrice("annonce-premium"),
      ctaLabel: "Ajouter au panier",
      popular: true,
      code: "annonce_premium",
      features: [
        { text: "En ligne 60 jours", included: true },
        { text: "Logo gratuit sur votre annonce", included: true },
        { text: "Alerte par email des candidatures reçues", included: true },
        { text: "Envoi de votre offre aux candidats en alerte emploi", included: true },
        { text: "Remontée de votre annonce en tête de liste", included: true },
      ],
    },
    {
      name: "Annonces illimitées",
      description: "12 mois pour 95 000 FCFA HT.",
      priceFCFA: planPrice("annonces-illimitees"),
      ctaLabel: "Ajouter au panier",
      code: "annonces_illimitees",
      features: [
        { text: "Annonces Premium illimitées pendant 12 mois", included: true },
        { text: "Remontée de votre annonce en tête de liste", included: true },
        { text: "Convention de stage numérique incluse", included: true },
        { text: "Registre des stagiaires et apprentis (quota de 5 %)", included: true },
        { text: "Alerte par email des candidatures reçues", included: true },
      ],
    },
  ];

  // Textes affichés (les noms envoyés au panier restent en français)
  const planEn: Record<string, { name: string; description: string; cta: string }> = {
    "1 annonce Basic": { name: "1 Basic listing", description: "Free internship listing, online for 60 days.", cta: "Post a Basic listing" },
    "1 annonce Premium": { name: "1 Premium listing", description: "A listing featured at the top of the list.", cta: "Add to cart" },
    "Annonces illimitées": { name: "Unlimited listings", description: "12 months for 95,000 FCFA excl. tax.", cta: "Add to cart" },
  };
  const featureEn: Record<string, string> = {
    "Logo gratuit sur votre annonce": "Free logo on your listing",
    "Alerte par email des candidatures reçues": "Email alert for applications received",
    "En ligne 60 jours": "Online for 60 days",
    "Valables 12 mois": "Valid for 12 months",
    "Envoi de votre offre aux candidats en alerte emploi": "Your offer sent to candidates with a job alert",
    "Remontée de votre annonce en tête de liste": "Your listing pushed to the top of the list",
    "Annonces Premium illimitées pendant 12 mois": "Unlimited Premium listings for 12 months",
    "Convention de stage numérique incluse": "Digital internship agreement included",
    "Registre des stagiaires et apprentis (quota de 5 %)": "Register of interns and apprentices (5% quota)",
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
      // Connexion, rôle recruteur et message de confirmation : gérés par useCart
      addToCart("job_posting", plan.name, plan.priceFCFA ?? 0, 1, undefined, plan.code);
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
              {tx("Le CV signé", "The CV signed")}{" "}
              <span className="text-accent">{tx("par l'école", "by the school")}</span>
            </h1>
            
            <p className="mx-auto max-w-2xl text-lg text-primary-foreground/90 mb-8">
              {tx("Recrutez un stagiaire ou un jeune diplômé dont le diplôme et les compétences sont confirmés par son école, avec la convention de stage prête à signer.", "Hire an intern or a recent graduate whose degree and skills are confirmed by their school, with the internship agreement ready to sign.")}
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
              {tx("Publiez vos annonces de stage et d'emploi", "Post your internship and job listings")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {tx("Prix hors taxes, TVA 18 % ajoutée au paiement. Airtel Money ou facture pour les entreprises.", "Prices excl. tax, 18% VAT added at checkout. Airtel Money or invoice for companies.")}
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
              {tx("Packs de profils certifiés", "Certified profile packs")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {tx("Ouvrez le PorteCV complet d'un candidat et vérifiez ce que son école a certifié. Crédits sans expiration.", "Open a candidate's full PorteCV and check what their school has certified. Credits never expire.")}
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
              {tx("Des entreprises du Gabon qui recrutent des jeunes diplômés", "Companies in Gabon that hire young graduates")}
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
              "Publiez votre première annonce gratuitement et consultez des profils dont l'école a certifié le parcours.",
              "Post your first job for free and browse profiles whose school has certified their record."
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