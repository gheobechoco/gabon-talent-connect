import { ReactNode } from "react";
import { Link } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { useTx } from "@/contexts/LanguageContext";
import { COMPANY, COMPANY_REGISTRATION_PENDING } from "@/data/company";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-b py-6 first:pt-0 last:border-b-0">
    <h2 className="mb-3 text-xl font-semibold">{title}</h2>
    <div className="space-y-2 text-muted-foreground">{children}</div>
  </section>
);

const Row = ({ label, value }: { label: string; value: ReactNode }) => (
  <p>
    <span className="font-medium text-foreground">{label} :</span> {value}
  </p>
);

const MentionsLegales = () => {
  const tx = useTx();
  const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;

  return (
    <PageShell
      narrow
      title={tx("Mentions légales", "Legal notice")}
      subtitle={tx("Qui édite PorteCV et comment nous joindre.", "Who publishes PorteCV and how to reach us.")}
    >
      <div className="max-w-3xl">
        <Section title={tx("Éditeur de la plateforme", "Publisher")}>
          <Row label={tx("Nom commercial", "Trade name")} value={COMPANY.brand} />
          {COMPANY.legalName && <Row label={tx("Raison sociale", "Company name")} value={COMPANY.legalName} />}
          {COMPANY.legalForm && <Row label={tx("Forme juridique", "Legal form")} value={COMPANY.legalForm} />}
          {COMPANY.capitalFCFA !== null && <Row label={tx("Capital social", "Share capital")} value={fcfa(COMPANY.capitalFCFA)} />}
          {COMPANY.rccm && <Row label="RCCM" value={COMPANY.rccm} />}
          {COMPANY.nif && <Row label="NIF" value={COMPANY.nif} />}
          <Row label={tx("Siège", "Registered office")} value={`${COMPANY.city}, ${COMPANY.country}`} />
          {COMPANY_REGISTRATION_PENDING && (
            <p>
              {tx(
                "Société en cours d'immatriculation au Gabon. Les numéros RCCM et NIF seront publiés ici dès leur attribution.",
                "Company registration in progress in Gabon. The RCCM and NIF numbers will be published here as soon as they are issued.",
              )}
            </p>
          )}
        </Section>

        {COMPANY.publicationDirector && (
          <Section title={tx("Directeur de la publication", "Publication director")}>
            <p>{COMPANY.publicationDirector}</p>
          </Section>
        )}

        <Section title={tx("Contact", "Contact")}>
          <Row
            label={tx("E-mail", "Email")}
            value={<a href={`mailto:${COMPANY.email}`} className="text-primary hover:underline">{COMPANY.email}</a>}
          />
          <Row
            label={tx("Téléphone et WhatsApp", "Phone and WhatsApp")}
            value={<a href={`tel:${COMPANY.phoneE164}`} className="text-primary hover:underline tabular-nums">{COMPANY.phoneDisplay}</a>}
          />
          <Row label={tx("Ville", "City")} value={`${COMPANY.city}, ${COMPANY.country}`} />
        </Section>

        <Section title={tx("Hébergement", "Hosting")}>
          <p>
            {tx(
              "Le site est hébergé par Vercel Inc. (vercel.com). Les données de la plateforme (comptes, CV, fichiers) sont stockées chez Supabase (supabase.com).",
              "The website is hosted by Vercel Inc. (vercel.com). Platform data (accounts, CVs, files) is stored with Supabase (supabase.com).",
            )}
          </p>
        </Section>

        <Section title={tx("Propriété intellectuelle", "Intellectual property")}>
          <p>
            {tx(
              "Les textes, graphismes et logos propres à PorteCV sont protégés par le droit d'auteur. Toute reproduction sans autorisation écrite de PorteCV est interdite. Les contenus déposés par les utilisateurs (CV, photos, documents) restent leur propriété.",
              "Texts, graphics and logos specific to PorteCV are protected by copyright. Any reproduction without PorteCV's written consent is prohibited. Content uploaded by users (CVs, photos, documents) remains their property.",
            )}
          </p>
        </Section>

        <Section title={tx("Données personnelles et conditions", "Personal data and terms")}>
          <ul className="list-disc space-y-1 pl-6">
            <li><Link to="/privacy" className="text-primary hover:underline">{tx("Politique de confidentialité", "Privacy policy")}</Link></li>
            <li><Link to="/cgu" className="text-primary hover:underline">{tx("Conditions générales d'utilisation", "Terms of use")}</Link></li>
            <li><Link to="/cgv" className="text-primary hover:underline">{tx("Conditions générales de vente", "Terms of sale")}</Link></li>
          </ul>
        </Section>

        <Section title={tx("Crédits", "Credits")}>
          <p>{tx("Icônes : Lucide. Photos de démonstration : Unsplash.", "Icons: Lucide. Demo photos: Unsplash.")}</p>
        </Section>

        <p className="mt-6 text-sm text-muted-foreground">
          {tx("Dernière mise à jour : décembre 2026", "Last updated: December 2026")}
        </p>
      </div>
    </PageShell>
  );
};

export default MentionsLegales;
