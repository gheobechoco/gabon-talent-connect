import SchoolStats from "@/components/ecole/SchoolStats";
import { BarChart3 } from "lucide-react";

const EcoleStatistiques = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-3">
          <BarChart3 className="w-7 h-7" />
          Statistiques
        </h1>
        <p className="text-muted-foreground text-sm">Vue d'ensemble des performances de votre établissement</p>
      </div>
      <SchoolStats />
    </div>
  );
};

export default EcoleStatistiques;
