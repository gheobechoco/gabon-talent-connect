import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Briefcase, ChevronDown } from "lucide-react";

interface SearchBarProps {
  variant?: "hero" | "default";
}

const SearchBar = ({ variant = "default" }: SearchBarProps) => {
  const [keyword, setKeyword] = useState("");
  const [region, setRegion] = useState("");
  const [secteur, setSecteur] = useState("");

  const regions = [
    "Toutes les régions",
    "Libreville",
    "Port-Gentil",
    "Franceville",
    "Oyem",
    "Moanda",
    "Lambaréné",
  ];

  const secteurs = [
    "Tous les secteurs",
    "Informatique, IT",
    "Commercial, vente",
    "Finance, comptabilité",
    "Management",
    "Marketing",
    "BTP, Construction",
  ];

  const isHero = variant === "hero";

  return (
    <div
      className={`
        ${isHero ? "bg-primary rounded-2xl p-6 lg:p-8 shadow-burgundy" : "bg-card rounded-xl p-4 border border-border shadow-md"}
      `}
    >
      {isHero && (
        <h2 className="text-primary-foreground font-display text-xl lg:text-2xl font-semibold mb-6 text-center">
          Trouvez votre futur talent parmi nos profils certifiés
        </h2>
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Keyword input */}
        <div className="flex-1 relative">
          <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isHero ? "text-muted-foreground" : "text-muted-foreground"}`} />
          <input
            type="text"
            placeholder="Mots-clés, compétences, formation..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full h-12 pl-12 pr-4 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        {/* Region select */}
        <div className="lg:w-48 relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
          >
            {regions.map((r) => (
              <option key={r} value={r === "Toutes les régions" ? "" : r}>
                {r}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Secteur select */}
        <div className="lg:w-52 relative">
          <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select
            value={secteur}
            onChange={(e) => setSecteur(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
          >
            {secteurs.map((s) => (
              <option key={s} value={s === "Tous les secteurs" ? "" : s}>
                {s}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Search button */}
        <Button variant={isHero ? "gold" : "default"} size="lg" className="lg:w-auto gap-2">
          <Search className="w-5 h-5" />
          Rechercher
        </Button>
      </div>
    </div>
  );
};

export default SearchBar;
