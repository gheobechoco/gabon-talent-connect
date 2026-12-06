import { Clock, Headphones, Heart, Shield, Users } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";

const MissionSection = () => {
  const tx = useTx();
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
        tx("Une certification indique l'école qui l'a donnée et sa date. Le QR code du CV permet de la vérifier.", "A certification shows which school issued it and when. The QR code on the CV lets you check it."),
    },
    {
      icon: Users,
      title: "Proximité",
      description:
        "Le respect et la valorisation de nos partenaires sont fondamentaux. Nous tenons nos engagements.",
    },
    {
      icon: Clock,
      title: "Efficacité",
      description:
        "Les profils sont déjà vérifiés par les écoles : vous triez moins et vous recevez plus vite en entretien.",
    },
    {
      icon: Headphones,
      title: "Écoute",
      description:
        "L'écoute active de vos besoins crée des liens de confiance qui se reflètent sur la qualité de nos services.",
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Mission */}
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary mb-4">
            Notre mission
          </h2>
          <p className="text-xl lg:text-2xl text-foreground max-w-3xl mx-auto">
            {tx("Le CV signé par l'école : des stagiaires et jeunes diplômés dont le diplôme et les compétences sont confirmés par leur établissement", "The CV signed by the school: interns and recent graduates whose degree and skills are confirmed by their institution")}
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
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 mb-4">
                  <value.icon className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{value.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionSection;