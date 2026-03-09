import { ReactNode, useMemo } from "react";
import { motion } from "framer-motion";

interface GlassIconItem {
  icon: ReactNode;
  color: "blue" | "purple" | "red" | "indigo" | "orange" | "green" | "gold" | "teal" | "pink";
  label: string;
}

interface GlassIconsProps {
  items: GlassIconItem[];
  className?: string;
  colorful?: boolean;
}

const colorMap: Record<string, { bg: string; glow: string; text: string }> = {
  blue: {
    bg: "from-blue-500/20 to-blue-600/30",
    glow: "shadow-blue-500/30",
    text: "text-blue-500",
  },
  purple: {
    bg: "from-purple-500/20 to-purple-600/30",
    glow: "shadow-purple-500/30",
    text: "text-purple-500",
  },
  red: {
    bg: "from-red-500/20 to-red-600/30",
    glow: "shadow-red-500/30",
    text: "text-red-500",
  },
  indigo: {
    bg: "from-indigo-500/20 to-indigo-600/30",
    glow: "shadow-indigo-500/30",
    text: "text-indigo-500",
  },
  orange: {
    bg: "from-orange-500/20 to-orange-600/30",
    glow: "shadow-orange-500/30",
    text: "text-orange-500",
  },
  green: {
    bg: "from-emerald-500/20 to-emerald-600/30",
    glow: "shadow-emerald-500/30",
    text: "text-emerald-500",
  },
  gold: {
    bg: "from-amber-400/20 to-amber-500/30",
    glow: "shadow-amber-400/30",
    text: "text-amber-500",
  },
  teal: {
    bg: "from-teal-500/20 to-teal-600/30",
    glow: "shadow-teal-500/30",
    text: "text-teal-500",
  },
  pink: {
    bg: "from-pink-500/20 to-pink-600/30",
    glow: "shadow-pink-500/30",
    text: "text-pink-500",
  },
};

const GlassIcons = ({ items, className = "", colorful = true }: GlassIconsProps) => {
  const positions = useMemo(() => {
    // Distribute icons in a pleasing pattern
    const count = items.length;
    return items.map((_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 35 + Math.random() * 10;
      const x = 50 + Math.cos(angle) * radius;
      const y = 50 + Math.sin(angle) * radius;
      return { x: `${x}%`, y: `${y}%` };
    });
  }, [items.length]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      {items.map((item, index) => {
        const colors = colorful ? colorMap[item.color] : colorMap.blue;
        const pos = positions[index];

        return (
          <motion.div
            key={index}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: pos.x, top: pos.y }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: index * 0.1,
              type: "spring",
              stiffness: 260,
              damping: 20,
            }}
            whileHover={{ scale: 1.15, y: -5 }}
          >
            <div
              className={`
                group relative flex flex-col items-center gap-2 cursor-pointer
              `}
            >
              {/* Glass icon container */}
              <div
                className={`
                  relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl
                  bg-gradient-to-br ${colors.bg}
                  backdrop-blur-xl
                  border border-white/30
                  shadow-lg ${colors.glow}
                  flex items-center justify-center
                  transition-all duration-300
                  group-hover:shadow-xl group-hover:border-white/50
                  before:absolute before:inset-0 before:rounded-2xl
                  before:bg-gradient-to-br before:from-white/20 before:to-transparent
                  before:pointer-events-none
                  overflow-hidden
                `}
              >
                {/* Inner highlight */}
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent rounded-t-2xl" />
                
                {/* Icon */}
                <div className={`relative z-10 ${colors.text} [&>svg]:w-7 [&>svg]:h-7 sm:[&>svg]:w-8 sm:[&>svg]:h-8`}>
                  {item.icon}
                </div>
              </div>

              {/* Label */}
              <span
                className={`
                  text-xs sm:text-sm font-medium
                  text-foreground/80
                  opacity-0 group-hover:opacity-100
                  transition-opacity duration-200
                  whitespace-nowrap
                  bg-background/80 backdrop-blur-sm
                  px-2 py-1 rounded-lg
                  shadow-sm
                `}
              >
                {item.label}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default GlassIcons;
