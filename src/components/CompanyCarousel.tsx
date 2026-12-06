/**
 * Logos d'entreprises présentes au Gabon, cités comme exemples de secteurs qui recrutent des jeunes diplômés.
 * Ce ne sont pas des clientes de PorteCV : pas de lien vers une page d'entreprise ni de nombre d'offres.
 * La liste des entreprises réellement inscrites est sur /entreprises.
 */
import airFrance from "@/assets/Air-France.jpg";
import assalaGabon from "@/assets/Assala-Gabon.png";
import gabonaiseChimie from "@/assets/Gabonaise-chimie.png";
import ortecGroup from "@/assets/Ortec-Group.png";
import sogara from "@/assets/Sogara.png";
import speGabon from "@/assets/SPE-Gabon.png";
import { useTx } from "@/contexts/LanguageContext";

const companies = [
  { name: "Air France", logo: airFrance, sector: "Transport", sectorEn: "Transport" },
  { name: "Assala Gabon", logo: assalaGabon, sector: "Énergie", sectorEn: "Energy" },
  { name: "Gabonaise Chimie", logo: gabonaiseChimie, sector: "Industrie", sectorEn: "Industry" },
  { name: "Ortec Group", logo: ortecGroup, sector: "Services", sectorEn: "Services" },
  { name: "Sogara", logo: sogara, sector: "Énergie", sectorEn: "Energy" },
  { name: "SPE Gabon", logo: speGabon, sector: "Énergie", sectorEn: "Energy" },
];

const CompanyCarousel = () => {
  const tx = useTx();
  return (
    <div className="w-full">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {companies.map((company) => (
          <li key={company.name} className="flex flex-col items-center rounded-lg border bg-card p-4 text-center">
            <div className="mb-2 h-14 w-14 overflow-hidden rounded-md bg-white p-1.5">
              <img
                src={company.logo}
                alt={company.name}
                className="h-full w-full object-contain"
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
            </div>
            <p className="text-sm font-medium">{company.name}</p>
            <p className="text-xs text-muted-foreground">{tx(company.sector, company.sectorEn)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        {tx(
          "Entreprises présentes au Gabon, citées comme exemples de secteurs qui recrutent des jeunes diplômés. Elles ne sont pas forcément inscrites sur PorteCV.",
          "Companies operating in Gabon, shown as examples of sectors that hire young graduates. They are not necessarily registered on PorteCV.",
        )}
      </p>
    </div>
  );
};

export default CompanyCarousel;
