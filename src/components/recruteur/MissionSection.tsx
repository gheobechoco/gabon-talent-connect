import { Heart, Shield, Users, Zap, Headphones } from "lucide-react";

const MissionSection = () => {
  const values = [
    {
      icon: Heart,
      title: "Satisfaction Client",
      description:
        "Nous plaçons vos problématiques et la réussite de vos recrutements au centre de nos préoccupations.",
    },
    {
      icon: Shield,
      title: "Fiabilité",
      description:
        "Tous les profils sont certifiés par leurs établissements. Nous garantissons l'authenticité des informations.",
    },
    {
      icon: Users,
      title: "Proximité",
      description:
        "Le respect et la valorisation de nos partenaires sont fondamentaux. Nous tenons nos engagements.",
    },
    {
      icon: Zap,
      title: "Efficacité",
      description:
        "Notre matching intelligent vous fait gagner un temps précieux dans votre processus de recrutement.",
    },
    {
      icon: Headphones,
      title: "Écoute",
      description:
        "L'écoute active de vos besoins crée des liens de confiance qui se reflètent sur la qualité de nos services.",
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-cream">
      <div className="container mx-auto px-4">
        {/* Mission */}
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
            Notre mission
          </h2>
          <p className="text-xl lg:text-2xl text-foreground max-w-3xl mx-auto">
            Booster la valeur de votre capital humain en vous connectant aux meilleurs talents gabonais
          </p>
        </div>

        {/* Values */}
        <div className="relative">
          <div className="flex items-center justify-center gap-2 mb-10">
            <div className="h-px w-16 bg-border" />
            <h3 className="font-display text-2xl font-semibold text-foreground">
              Nos valeurs
            </h3>
            <div className="h-px w-16 bg-border" />
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
            {values.map((value, index) => (
              <div
                key={index}
                className="group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                    <value.icon className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{value.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionSection;
