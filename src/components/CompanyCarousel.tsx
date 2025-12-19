import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const companies = [
  { name: "Africashore", logo: "A" },
  { name: "Grid Energies", logo: "G" },
  { name: "Talents Afrique", logo: "T" },
  { name: "Ndougou Services", logo: "N" },
  { name: "La Régina", logo: "R" },
  { name: "Humanis", logo: "H" },
];

const CompanyCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % companies.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + companies.length) % companies.length);
  };

  const visibleCompanies = [...companies, ...companies].slice(currentIndex, currentIndex + 5);

  return (
    <div className="relative">
      {/* Featured company */}
      <div className="absolute -left-4 top-0 z-10">
        <div className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full">
          L'entreprise à la une
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={prev}
          className="p-2 rounded-full border border-border hover:bg-muted transition-colors"
          aria-label="Previous"
        >
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>

        <div className="flex-1 overflow-hidden">
          <div className="flex gap-4 transition-transform duration-300">
            {visibleCompanies.map((company, index) => (
              <div
                key={`${company.name}-${index}`}
                className={`
                  flex-shrink-0 w-32 h-24 rounded-lg border-2 flex items-center justify-center
                  transition-all duration-300 cursor-pointer hover:shadow-md
                  ${index === 0 ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"}
                `}
              >
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto rounded-lg flex items-center justify-center text-xl font-bold ${
                    index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {company.logo}
                  </div>
                  <span className="text-xs text-muted-foreground mt-1 block truncate px-2">
                    {company.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={next}
          className="p-2 rounded-full border border-border hover:bg-muted transition-colors"
          aria-label="Next"
        >
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};

export default CompanyCarousel;
