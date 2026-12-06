import { MessageCircle, Search, Send, UserCheck } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";

const HowItWorks = () => {
  const tx = useTx();
  const steps = [
    {
      icon: Send,
      title: tx("Publiez votre offre", "Post your job"),
      description: tx("Annonce de stage gratuite, en ligne 60 jours. Les candidatures arrivent dans votre espace.", "Free internship listing, online for 60 days. Applications arrive in your space."),
    },
    {
      icon: Search,
      title: tx("Parcourez les profils certifiés", "Browse certified profiles"),
      description: tx("Filtrez par domaine, niveau d'études, ville et disponibilité. Le badge indique ce que l'école a confirmé.", "Filter by field, level, city and availability. The badge shows what the school has confirmed."),
    },
    {
      icon: UserCheck,
      title: tx("Ouvrez les profils qui vous intéressent", "Open the profiles you like"),
      description: tx("Un pack de 5 profils coûte 20 000 FCFA HT. Un profil déjà ouvert n'est jamais recompté.", "A pack of 5 profiles costs 20,000 FCFA excl. tax. A profile you've opened is never counted twice."),
    },
    {
      icon: MessageCircle,
      title: tx("Contactez le candidat", "Contact the candidate"),
      description: tx("WhatsApp, e-mail ou rendez-vous, directement depuis son PorteCV.", "WhatsApp, email or a call booking, straight from their PorteCV."),
    },
  ];

  return (
    <section id="comment-ca-marche" className="py-16 lg:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            {tx("Comment ça marche", "How it works")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {tx("Vous ne payez que lorsque vous voulez aller plus loin.", "You only pay when you want to go further.")}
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