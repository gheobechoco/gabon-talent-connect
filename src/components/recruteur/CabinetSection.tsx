import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Phone, Mail, Building2 } from "lucide-react";

const CabinetSection = () => {
  const advantages = [
    "Forfaits professionnels illimités",
    "Accès CVthèque complète",
    "Visibilité renforcée pour vos clients",
    "Accompagnement personnalisé dédié",
    "Tableau de bord multi-clients",
    "Rapports et statistiques avancés",
  ];

  return (
    <section className="py-16 lg:py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-secondary" />
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-10" 
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=1600&q=80&auto=format')` 
        }}
      />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-secondary-foreground mb-4">
              Vous êtes un cabinet de recrutement ou une société d'intérim ?
            </h2>
            <p className="text-lg text-secondary-foreground/80 mb-8">
              PorteCV est votre partenaire recrutement au Gabon. 
              Bénéficiez d'offres exclusives adaptées à votre activité professionnelle.
            </p>
            
            <ul className="grid sm:grid-cols-2 gap-3 mb-8">
              {advantages.map((advantage, index) => (
                <li key={index} className="flex items-center gap-3 text-secondary-foreground">
                  <Check className="w-5 h-5 text-accent flex-shrink-0" />
                  <span className="text-sm">{advantage}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="default" size="lg" className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
                <Phone className="w-5 h-5" />
                Contacter notre équipe
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="gap-2 border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10"
              >
                <Mail className="w-5 h-5" />
                Demander un devis
              </Button>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="bg-secondary-foreground/10 backdrop-blur-sm rounded-2xl p-8 border border-secondary-foreground/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-xl bg-accent flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-accent-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-secondary-foreground text-lg">
                    Offre Cabinet
                  </h3>
                  <p className="text-sm text-secondary-foreground/70">
                    Solutions sur mesure
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-secondary-foreground/20">
                  <span className="text-secondary-foreground/80">Annonces illimitées</span>
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-secondary-foreground/20">
                  <span className="text-secondary-foreground/80">CVthèque complète</span>
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-secondary-foreground/20">
                  <span className="text-secondary-foreground/80">Multi-comptes</span>
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-secondary-foreground/80">Support prioritaire</span>
                  <Check className="w-5 h-5 text-accent" />
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-secondary-foreground/20 text-center">
                <span className="text-sm text-secondary-foreground/60">À partir de</span>
                <div className="text-2xl font-bold text-accent">Sur devis</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CabinetSection;