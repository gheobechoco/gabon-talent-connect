import { Button } from "@/components/ui/button";
import { Check, X, Info, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTx } from "@/contexts/LanguageContext";

interface PricingCardProps {
  name: string;
  description: string;
  /** Prix hors taxes */
  priceFCFA?: number;
  isFree?: boolean;
  features: { text: string; included: boolean }[];
  ctaLabel: string;
  popular?: boolean;
  onAddToCart?: () => void;
  onInfoClick?: (feature: string) => void; // Pour gérer le clic sur Info
}

const PricingCard = ({
  name,
  description,
  priceFCFA,
  isFree = false,
  features,
  ctaLabel,
  popular = false,
  onAddToCart,
  onInfoClick,
}: PricingCardProps) => {
  const tx = useTx();
  return (
    <div
      className={cn(
        "relative bg-card rounded-lg border overflow-hidden transition-colors",
        popular
          ? "border-accent ring-1 ring-accent"
          : "border-border hover:border-primary/30"
      )}
    >
      {popular && (
        <div className="absolute top-0 left-0 right-0 bg-accent text-accent-foreground text-center py-2 text-sm font-semibold flex items-center justify-center gap-1">
          {tx("Le plus choisi", "Most popular")}
        </div>
      )}

      <div className={cn("p-6", popular && "pt-12")}>
        {/* Header */}
        <h3 className="font-display text-2xl font-bold text-primary text-center mb-2">
          {name}
        </h3>
        <p className="text-muted-foreground text-center text-sm mb-6">
          {description}
        </p>

        {/* Price */}
        <div className="text-center mb-6">
          {isFree ? (
            <div className="text-4xl font-bold text-success">{tx("Gratuit", "Free")}</div>
          ) : (
            <>
              <div className="text-3xl font-bold text-primary tabular-nums">
                {priceFCFA?.toLocaleString("fr-FR")} FCFA
              </div>
              <div className="text-sm text-muted-foreground mt-1">{tx("HT, TVA 18 % en sus", "Excl. tax, plus 18% VAT")}</div>
            </>
          )}
        </div>

        {/* CTA */}
        <Button
          variant={popular ? "default" : isFree ? "outline" : "default"}
          size="lg"
          className={cn(
            "w-full gap-2 mb-6",
            popular && "bg-accent hover:bg-accent/90 text-accent-foreground"
          )}
          onClick={onAddToCart}
        >
          {!isFree && <ShoppingCart className="w-4 h-4" />}
          {ctaLabel}
        </Button>

        {/* Features */}
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3 group">
              {feature.included ? (
                <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
              ) : (
                <X className="w-5 h-5 text-destructive/50 flex-shrink-0 mt-0.5" />
              )}
              <span
                className={cn(
                  "text-sm flex-1",
                  feature.included ? "text-foreground" : "text-muted-foreground line-through"
                )}
              >
                {feature.text}
              </span>
              <button
                onClick={() => onInfoClick?.(feature.text)}
                className="opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                aria-label={tx("Plus d'informations", "More information")}
              >
                <Info className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default PricingCard;