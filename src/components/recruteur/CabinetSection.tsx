import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, MessageCircle, Mail } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import { COMPANY } from "@/data/company";

/** Encart pour les cabinets de recrutement : uniquement des offres qui existent (annonces illimitées, packs de profils certifiés). */
const CabinetSection = () => {
  const tx = useTx();
  const advantages = [
    tx("Annonces illimitées pendant 12 mois, convention de stage et registre des stagiaires inclus", "Unlimited listings for 12 months, internship agreement and intern register included"),
    tx("Packs de profils certifiés sans date d'expiration", "Certified profile packs that never expire"),
    tx("Paiement par Airtel Money, ou sur facture ou bon de commande", "Payment by Airtel Money, or by invoice or purchase order"),
    tx("Réponse WhatsApp prioritaire", "Priority WhatsApp replies"),
  ];
  const waText = tx(
    "Bonjour PorteCV, nous sommes un cabinet de recrutement et souhaitons en savoir plus sur vos offres.",
    "Hello PorteCV, we are a recruitment agency and would like to know more about your plans.",
  );

  return (
    <section className="py-16 lg:py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-secondary-foreground mb-4">
            {tx("Vous êtes un cabinet de recrutement ou une société d'intérim ?", "Are you a recruitment or temp agency?")}
          </h2>
          <p className="text-lg text-secondary-foreground/80 mb-8">
            {tx(
              "Écrivez-nous : nous établissons un devis selon votre volume d'annonces et de profils.",
              "Write to us: we prepare a quote based on your volume of listings and profiles.",
            )}
          </p>

          <ul className="grid sm:grid-cols-2 gap-3 mb-8">
            {advantages.map((advantage) => (
              <li key={advantage} className="flex items-center gap-3 text-secondary-foreground">
                <Check className="w-4 h-4 text-accent flex-shrink-0" />
                <span className="text-sm">{advantage}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild size="lg" className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
              <a href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4" />
                {tx("Écrire sur WhatsApp", "Message on WhatsApp")}
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2 border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10">
              <Link to="/contact-commercial">
                <Mail className="w-4 h-4" />
                {tx("Demander un devis", "Request a quote")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CabinetSection;
