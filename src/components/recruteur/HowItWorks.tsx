import { CreditCard, Filter, Search, UserCheck } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";

const HowItWorks = () => {
  const tx = useTx();
  const steps = [
    {
      icon: CreditCard,
      step: "01",
      title: tx("Choisissez une annonce ou un pack de profils certifiés", "Choose a listing or a certified profile pack"),
      description: tx("Annonce de stage gratuite, Premium à 25 000 FCFA HT, packs de 5 ou 20 profils", "Free internship listing, Premium at 25,000 FCFA excl. tax, packs of 5 or 20 profiles"),
    },
    {
      icon: Search,
      step: "02",
      title: tx("Consultez les profils certifiés", "Browse certified profiles"),
      description: tx("Le diplôme et les compétences sont confirmés par l'école, vérifiables par QR code", "Degree and skills are confirmed by the school, checkable by QR code"),
    },
    {
      icon: Filter,
      step: "03",
      title: "Filtrez les profils",
      description: "Par domaine, niveau d'études, ville et disponibilité",
    },
    {
      icon: UserCheck,
      step: "04",
      title: "Contactez et recrutez",
      description: "Entrez en contact direct avec les candidats sélectionnés",
    },
  ];

  return (
    <section id="comment-ca-marche" className="py-16 lg:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Simple et efficace
          </span>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Comment ça marche ?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Un processus de recrutement simplifié pour trouver vos futurs talents
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {steps.map((item, index) => (
            <div 
              key={index} 
              className="relative text-center"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-border" />
              )}
              
              <div className="relative inline-block mb-4">
                <div className="w-14 h-14 rounded-lg bg-card border border-border flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-sm font-bold flex items-center justify-center">
                  {item.step}
                </span>
              </div>
              
              <h3 className="font-semibold text-lg mb-2 text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;