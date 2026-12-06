import { cn } from "@/lib/utils";

/**
 * Symbole PorteCV « Le seuil » (brand/logo-maitre.svg) : porte en arche entrouverte,
 * lumière jaune, seuil vert. Grille 100, cadré serré (viewBox 20 10 60 82).
 *
 * tone :
 *  - "color" : cadre et battant bleus, sur fond clair ou sombre ;
 *  - "onBlue" : cadre et battant blancs, à poser sur le bleu PorteCV ;
 *  - "mono" : une seule couleur (currentColor), la lumière devient le vide.
 */
export const LogoMark = ({
  tone = "color",
  className,
  title,
}: {
  tone?: "color" | "onBlue" | "mono";
  className?: string;
  title?: string;
}) => {
  const ink = tone === "color" ? "#136AD5" : tone === "onBlue" ? "#FFFFFF" : "currentColor";
  return (
    <svg
      viewBox="20 10 60 82"
      className={cn("h-9 w-auto flex-none", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {tone !== "mono" && <path d="M30.5 90V40a19.5 19.5 0 0 1 39 0v50z" fill="#FCD116" />}
      <rect x="30.5" y="84" width="39" height="6" fill={tone === "mono" ? "currentColor" : "#009E60"} />
      <polygon points="34.5,42 58,47 58,80 34.5,84" fill={ink} />
      <path d="M26 90V40a24 24 0 0 1 48 0v50" fill="none" stroke={ink} strokeWidth={9} />
    </svg>
  );
};

/** Nom « PorteCV » en DM Sans 700, CV en bleu */
export const Wordmark = ({ className, cvClassName }: { className?: string; cvClassName?: string }) => (
  <span className={cn("font-['DM_Sans',sans-serif] text-xl font-bold tracking-tight", className)}>
    Porte<span className={cn("text-[#136AD5]", cvClassName)}>CV</span>
  </span>
);

export default LogoMark;
