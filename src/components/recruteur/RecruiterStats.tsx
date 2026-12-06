/**
 * Repères concrets pour les recruteurs (page /espace-recruteur).
 * Pas de chiffres inventés : seulement des faits vérifiables dans l'application
 * (prix de src/data/pricing.ts, délai de vérification annoncé sur /recruiter/entreprise).
 */
import { BadgeCheck, Banknote, GraduationCap, Smartphone } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import { PLANS } from "@/data/pricing";

const premiumPrice = PLANS.find((p) => p.id === "annonce-premium")?.priceFCFA ?? 0;

const RecruiterStats = () => {
  const tx = useTx();
  const facts = [
    {
      icon: Banknote,
      title: tx("Annonce de stage gratuite, 60 jours en ligne", "Free internship listing, online for 60 days"),
      text: tx(
        `Annonce Premium à ${premiumPrice.toLocaleString("fr-FR")} FCFA HT pour remonter en tête pendant 60 jours.`,
        `Premium post at ${premiumPrice.toLocaleString("en-US")} FCFA excl. tax to stay at the top for 60 days.`,
      ),
    },
    {
      icon: GraduationCap,
      title: tx("Le CV signé par l'école", "The CV signed by the school"),
      text: tx("Le badge indique que l'école a confirmé le diplôme et les compétences du candidat. Le QR code du CV permet de le vérifier.", "The badge means the school has confirmed the candidate's degree and skills. The QR code on the CV lets you check it."),
    },
    {
      icon: BadgeCheck,
      title: tx("Entreprise vérifiée sous 48 h", "Company verified within 2 days"),
      text: tx("RCCM et NIF contrôlés, badge affiché sur vos offres.", "RCCM and NIF checked, badge shown on your jobs."),
    },
    {
      icon: Smartphone,
      title: tx("Airtel Money ou facture", "Airtel Money or invoice"),
      text: tx("Réglez vos annonces et packs de profils depuis votre téléphone, ou par virement sur facture ou bon de commande.", "Pay for job posts and profile packs from your phone, or by bank transfer against an invoice or purchase order."),
    },
  ];

  return (
    <section className="py-12 border-y border-border">
      <div className="container mx-auto px-4">
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {facts.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default RecruiterStats;
