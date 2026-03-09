import { ReactNode } from "react";
import { motion } from "framer-motion";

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
  animate?: boolean;
  delay?: number;
  onClick?: () => void;
  label?: string;
}

const gradients: Record<GlassIconColor, { from: string; to: string; shadow: string; iconColor: string }> = {
  blue: {
    from: "from-blue-400",
    to: "to-blue-600",
    shadow: "shadow-blue-500/25",
    iconColor: "text-white",
  },
  purple: {
    from: "from-purple-400",
    to: "to-purple-600",
    shadow: "shadow-purple-500/25",
    iconColor: "text-white",
  },
  red: {
    from: "from-rose-400",
    to: "to-red-500",
    shadow: "shadow-rose-500/25",
    iconColor: "text-white",
  },
  orange: {
    from: "from-orange-400",
    to: "to-amber-500",
    shadow: "shadow-orange-500/25",
    iconColor: "text-white",
  },
  green: {
    from: "from-emerald-400",
    to: "to-green-600",
    shadow: "shadow-emerald-500/25",
    iconColor: "text-white",
  },
  pink: {
    from: "from-pink-400",
    to: "to-fuchsia-500",
    shadow: "shadow-pink-500/25",
    iconColor: "text-white",
  },
  teal: {
    from: "from-teal-400",
    to: "to-cyan-600",
    shadow: "shadow-teal-500/25",
    iconColor: "text-white",
  },
  indigo: {
    from: "from-indigo-400",
    to: "to-violet-600",
    shadow: "shadow-indigo-500/25",
    iconColor: "text-white",
  },
  gold: {
    from: "from-amber-300",
    to: "to-yellow-500",
    shadow: "shadow-amber-400/25",
    iconColor: "text-white",
  },
  cyan: {
    from: "from-cyan-400",
    to: "to-sky-500",
    shadow: "shadow-cyan-500/25",
    iconColor: "text-white",
  },
};

const sizes = {
  sm: "w-10 h-10 rounded-xl [&>div>svg]:w-4 [&>div>svg]:h-4",
  md: "w-12 h-12 rounded-xl [&>div>svg]:w-5 [&>div>svg]:h-5",
  lg: "w-14 h-14 rounded-2xl [&>div>svg]:w-6 [&>div>svg]:h-6",
};

const GlassIcon = ({
  icon,
  color = "blue",
  size = "md",
  className = "",
  animate = true,
  delay = 0,
  onClick,
  label,
}: GlassIconProps) => {
  const g = gradients[color];

  const content = (
    <div
      className={`
        relative ${sizes[size]}
        bg-gradient-to-br ${g.from} ${g.to}
        ${g.shadow} shadow-lg
        flex items-center justify-center
        overflow-hidden
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
      onClick={onClick}
    >
      {/* Glass highlight overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
      
      {/* Icon */}
      <div className={`relative z-10 ${g.iconColor}`}>
        {icon}
      </div>
    </div>
  );

  if (!animate) {
    return label ? (
      <div className="flex flex-col items-center gap-1.5">
        {content}
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      </div>
    ) : content;
  }

  return (
    <motion.div
      className={label ? "flex flex-col items-center gap-1.5" : ""}
      initial={{ opacity: 0, scale: 0.5, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        delay,
        type: "spring",
        stiffness: 300,
        damping: 20,
      }}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      {content}
      {label && <span className="text-xs font-medium text-muted-foreground">{label}</span>}
    </motion.div>
  );
};

export default GlassIcon;
