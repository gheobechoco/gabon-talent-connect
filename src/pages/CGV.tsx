/**
 * Conditions générales de vente (route /cgv).
 *
 * À VALIDER PAR LE PROPRIÉTAIRE : les règles chiffrées ci-dessous (durée des annonces 60 jours,
 * forfait illimité 12 mois incluant convention et registre, crédits de profils sans expiration, paiement sur facture, remboursement sous 14 jours, TVA 18 %,
 * délai de validation des paiements) sont des propositions alignées sur le fonctionnement actuel
 * du code et de la base. Elles doivent être relues avant d'être opposables aux clients.
 */
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { useTx } from "@/contexts/LanguageContext";
import {
  COMPANY,
  COMPANY_REGISTRATION_PENDING,
  PAYMENT_RECEIVERS,
  PAYMENT_REVIEW_DELAY_EN,
  PAYMENT_REVIEW_DELAY_FR,
} from "@/data/company";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-b py-6 first:pt-0 last:border-b-0">
    <h2 className="mb-3 text-xl font-semibold">{title}</h2>
    <div className="space-y-2 text-muted-foreground">{children}</div>
  </section>
);

const linkClass = "font-medium text-primary underline-offset-4 hover:underline";

const CGV = () => {
  const tx = useTx();
  const airtel = PAYMENT_RECEIVERS.airtel_money?.display ?? "";
  const seller = COMPANY.legalName ?? COMPANY.brand;

  return (
    <PageShell
      narrow
      title={tx("Conditions générales de vente", "Terms of sale")}
      subtitle={tx(
        "Ce que vous achetez sur PorteCV, comment vous payez et comment être remboursé.",
        "What you buy on PorteCV, how you pay and how to get a refund.",
      )}
    >
      <div className="max-w-3xl">
        <Section title={tx("Vendeur", "Seller")}>
          <p>
            {seller}
            {COMPANY.legalForm ? `, ${COMPANY.legalForm}` : ""}, {COMPANY.city}, {COMPANY.country}.
            {COMPANY.rccm && <> RCCM {COMPANY.rccm}.</>}
            {COMPANY.nif && <> NIF {COMPANY.nif}.</>}
          </p>
          {COMPANY_REGISTRATION_PENDING && (
            <p>
              {tx(
                "Société en cours d'immatriculation au Gabon. Les numéros RCCM et NIF seront publiés dès leur attribution.",
                "Company registration in progress in Gabon. The RCCM and NIF numbers will be published as soon as they are issued.",
              )}
            </p>
          )}
          <p>
            <Link to="/mentions-legales" className={linkClass}>{tx("Mentions légales", "Legal notice")}</Link>
          </p>
        </Section>

        <Section title={tx("Objet", "Scope")}>
          <p>
            {tx(
              "Ces conditions s'appliquent aux achats faits sur PorteCV par les recruteurs et les écoles : annonces Premium, forfait Annonces illimitées, packs de profils certifiés et forfaits école. Le PorteCV reste gratuit pour les étudiants, sans option payante.",
              "These terms apply to purchases made on PorteCV by recruiters and schools: Premium listings, the Unlimited Listings package, certified profile packs and school packages. PorteCV remains free for students, with no paid option.",
            )}
          </p>
        </Section>

        <Section title={tx("Offres et prix", "Offers and prices")}>
          <p>
            {tx(
              "Les offres et leurs prix sont publiés sur la page Tarifs. Les prix sont indiqués en FCFA hors taxes ; la TVA de 18 % est ajoutée au moment de la commande. Le prix facturé est celui affiché au moment de la commande. Pour les écoles, un pilote gratuit est proposé pour une promotion ; le forfait annuel qui suit dépend de l'effectif et fait l'objet d'un devis.",
              "Offers and prices are listed on the Pricing page. Prices are in FCFA excluding tax; 18% VAT is added when you order. The price charged is the one shown when you order. Schools are offered a free pilot for one graduating class; the annual package that follows depends on enrolment and is quoted.",
            )}{" "}
            <Link to="/tarifs" className={linkClass}>{tx("Voir les tarifs", "See pricing")}</Link>
          </p>
        </Section>

        <Section title={tx("Durée des annonces", "Listing duration")}>
          <p>
            {tx(
              "Une annonce Basic ou Premium reste en ligne 60 jours à compter de sa publication.",
              "A Basic or Premium listing stays online for 60 days from publication.",
            )}
          </p>
          <p>
            {tx(
              "Le forfait Annonces illimitées est valable 12 mois à compter de la validation du paiement. Il inclut, pendant cette durée, la convention de stage numérique et le registre des stagiaires et apprentis.",
              "The Unlimited Listings package is valid for 12 months from payment validation. For that period, it includes the digital internship agreement and the register of interns and apprentices.",
            )}
          </p>
        </Section>

        <Section title={tx("Packs de profils certifiés", "Certified profile packs")}>
          <p>
            {tx(
              "Un pack de profils certifiés donne un nombre de crédits. Chaque crédit ouvre un profil complet. Les crédits n'ont pas de date d'expiration, et un profil que vous avez déjà ouvert n'est jamais recompté.",
              "A certified profile pack gives you a number of credits. Each credit unlocks one full profile. Credits never expire, and a profile you have already opened is never counted again.",
            )}
          </p>
          <p>
            {tx(
              "Les crédits des anciens packs CV, qui ne sont plus vendus, restent valables dans les mêmes conditions.",
              "Credits from former CV packs, which are no longer sold, remain valid on the same terms.",
            )}
          </p>
        </Section>

        <Section title={tx("Paiement", "Payment")}>
          <p>
            {tx(
              `Le paiement se fait par transfert Airtel Money au ${airtel}. Après le transfert, vous saisissez dans votre commande l'identifiant de transaction reçu par SMS.`,
              `Payment is made by Airtel Money transfer to ${airtel}. After the transfer, you enter in your order the transaction ID you received by SMS.`,
            )}
          </p>
          <p>
            {tx(
              `L'équipe PorteCV vérifie le paiement et valide la commande ${PAYMENT_REVIEW_DELAY_FR}. La commande n'est activée qu'après cette vérification.`,
              `The PorteCV team checks the payment and validates the order ${PAYMENT_REVIEW_DELAY_EN}. The order is only activated after this check.`,
            )}
          </p>
          <p>{tx("Moov Money n'est pas encore disponible.", "Moov Money is not available yet.")}</p>
          <p>
            {tx(
              `Les entreprises peuvent aussi payer sur facture ou bon de commande. Nous envoyons la facture pro forma et nos coordonnées de paiement par e-mail ${PAYMENT_REVIEW_DELAY_FR}. Le paiement se fait par virement ; vous saisissez ensuite la référence du virement ou du bon de commande dans la rubrique Facturation. La commande est activée à réception du paiement.`,
              `Companies can also pay by invoice or purchase order. We email the pro forma invoice and our payment details ${PAYMENT_REVIEW_DELAY_EN}. Payment is made by bank transfer; you then enter the transfer or purchase order reference in the Billing section. The order is activated once the payment is received.`,
            )}
          </p>
        </Section>

        <Section title={tx("Annulation et remboursement", "Cancellation and refund")}>
          <p>
            {tx(
              "Une commande pas encore validée peut être annulée depuis la rubrique Facturation.",
              "An order that has not been validated yet can be cancelled from the Billing section.",
            )}
          </p>
          <p>
            {tx(
              "Si le paiement a été validé mais que les crédits ou l'annonce n'ont pas été utilisés, vous pouvez demander un remboursement dans les 14 jours. Il est fait par le même moyen de paiement.",
              "If the payment was validated but the credits or the listing have not been used, you can request a refund within 14 days. It is made through the same payment method.",
            )}
          </p>
          <p>
            {tx(
              "Un crédit utilisé (profil ouvert) ou une annonce publiée n'est pas remboursable.",
              "A used credit (opened profile) or a published listing cannot be refunded.",
            )}
          </p>
        </Section>

        <Section title={tx("Facture", "Invoice")}>
          <p>
            {tx(
              "La facture de chaque commande validée est disponible dans la rubrique Facturation de votre espace.",
              "The invoice for each validated order is available in the Billing section of your account.",
            )}
          </p>
        </Section>

        <Section title={tx("Données personnelles", "Personal data")}>
          <p>
            {tx("Le traitement de vos données est décrit dans notre", "How we process your data is described in our")}{" "}
            <Link to="/privacy" className={linkClass}>{tx("politique de confidentialité", "privacy policy")}</Link>.
          </p>
        </Section>

        <Section title={tx("Droit applicable", "Governing law")}>
          <p>
            {tx(
              "Ces conditions sont soumises au droit gabonais. En cas de litige, nous cherchons d'abord une solution amiable avec vous.",
              "These terms are governed by Gabonese law. In case of a dispute, we first seek an amicable solution with you.",
            )}
          </p>
        </Section>

        <Section title={tx("Contact", "Contact")}>
          <p>
            {tx("E-mail", "Email")} : <a href={`mailto:${COMPANY.email}`} className={linkClass}>{COMPANY.email}</a>
          </p>
          <p>
            {tx("Téléphone", "Phone")} : <a href={`tel:${COMPANY.phoneE164}`} className={`${linkClass} tabular-nums`}>{COMPANY.phoneDisplay}</a>
          </p>
          <p>
            WhatsApp :{" "}
            <a
              href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(tx("Bonjour PorteCV, j'ai une question sur ma commande.", "Hello PorteCV, I have a question about my order."))}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} tabular-nums`}
            >
              {COMPANY.phoneDisplay}
            </a>
          </p>
        </Section>

        <p className="mt-6 text-sm text-muted-foreground">{tx("Dernière mise à jour : décembre 2026", "Last updated: December 2026")}</p>
      </div>
    </PageShell>
  );
};

export default CGV;
