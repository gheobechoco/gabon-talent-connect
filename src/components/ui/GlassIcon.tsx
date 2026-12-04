import { ReactNode } from "react";

/** Conservé pour compatibilité : la couleur n'est plus utilisée (une seule couleur d'accent par écran). */
export type GlassIconColor =
  | "blue"
  | "purple"
  | "red"
  | "orange"
  | "green"
  | "pink"
  | "teal"
  | "indigo"
  | "gold"
  | "cyan";

interface GlassIconProps {
  icon: ReactNode;
  color?: GlassIconColor;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Ignoré : plus d'animation d'apparition décorative */
  animate?: boolean;
  delay?: number;
  onClick?: () => void;
  label?: string;
}

const sizes = {
  sm: "h-9 w-9 [&_svg]:h-4 [&_svg]:w-4",
  md: "h-10 w-10 [&_svg]:h-[18px] [&_svg]:w-[18px]",
  lg: "h-12 w-12 [&_svg]:h-5 [&_svg]:w-5",
};

/**
 * Pastille d'icône sobre : fond teinté par la couleur d'accent, bordure de 1 px, sans dégradé
 * ni ombre colorée (règles anti « rendu IA » du CLAUDE.md).
 */
const GlassIcon = ({ icon, size = "md", className = "", onClick, label }: GlassIconProps) => {
  const tile = (
    <div
      className={`flex flex-none items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary ${sizes[size]} ${className}`}
      aria-hidden={label ? undefined : true}
    >
      {icon}
    </div>
  );

  const body = label ? (
    <div className="flex flex-col items-center gap-1.5">
      {tile}
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  ) : tile;

  if (!onClick) return body;
  return (
    <button type="button" onClick={onClick} className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {body}
    </button>
  );
};

export default GlassIcon;
