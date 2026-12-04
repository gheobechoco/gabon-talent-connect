import SchoolStats from "@/components/ecole/SchoolStats";
import { useTx } from "@/contexts/LanguageContext";

const EcoleStatistiques = () => {
  const tx = useTx();
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-sans font-semibold text-foreground">{tx("Chiffres", "Statistics")}</h1>
        <p className="text-muted-foreground text-sm">{tx("Vos étudiants reliés, leurs PorteCV et leurs certifications", "Your linked students, their PorteCVs and certifications")}</p>
      </div>
      <SchoolStats />
    </div>
  );
};

export default EcoleStatistiques;
