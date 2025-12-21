import { Users, FileCheck, TrendingUp, Building2 } from "lucide-react";

const RecruiterStats = () => {
  const stats = [
    {
      icon: Users,
      value: "5 000+",
      label: "PorteCV certifiés",
      description: "Profils vérifiés par leurs écoles",
    },
    {
      icon: TrendingUp,
      value: "85%",
      label: "Satisfaction recruteurs",
      description: "Recommandent PorteCV",
    },
    {
      icon: FileCheck,
      value: "2x",
      label: "Plus de candidatures",
      description: "Avec les annonces Premium",
    },
    {
      icon: Building2,
      value: "150+",
      label: "Entreprises partenaires",
      description: "Nous font déjà confiance",
    },
  ];

  return (
    <section className="py-12 bg-card border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-3">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-3xl lg:text-4xl font-bold text-primary mb-1">
                {stat.value}
              </div>
              <div className="font-semibold text-foreground text-sm lg:text-base">
                {stat.label}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecruiterStats;
