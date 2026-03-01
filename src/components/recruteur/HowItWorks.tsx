import { CreditCard, Search, Sparkles, UserCheck } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      icon: CreditCard,
      step: "01",
      title: "Choisissez un forfait ou pack CV",
      description: "Sélectionnez l'offre adaptée à vos besoins de recrutement",
    },
    {
      icon: Search,
      step: "02",
      title: "Accédez aux profils certifiés",
      description: "Parcourez notre base de talents vérifiés par leurs écoles",
    },
    {
      icon: Sparkles,
      step: "03",
      title: "Utilisez le matching intelligent",
      description: "Notre algorithme identifie les profils les plus compatibles",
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
              className="relative text-center group animate-fade-in"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-border" />
              )}
              
              <div className="relative inline-block mb-4">
                <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:scale-110 transition-all duration-300 shadow-sm">
                  <item.icon className="w-8 h-8 text-primary group-hover:text-primary-foreground" />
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