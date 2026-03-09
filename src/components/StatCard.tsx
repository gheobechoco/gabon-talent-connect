import { motion } from "framer-motion";
import AnimatedCounter from "./AnimatedCounter";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MonthlyData {
  label: string;
  value: number;
}

interface StatCardProps {
  value: string;
  label: string;
  sublabel?: string;
  index?: number;
  // Optional micro-preview data
  preview?: {
    thisMonth: string;
    lastMonth: string;
    trend: "up" | "down" | "neutral";
    trendLabel: string;
    sparkData?: MonthlyData[]; // up to 6 month mini bars
  };
}

const StatCard = ({ value, label, sublabel, index = 0, preview }: StatCardProps) => {
  const trendColor =
    preview?.trend === "up" ? "text-success" :
    preview?.trend === "down" ? "text-destructive" :
    "text-muted-foreground";

  const TrendIcon = preview?.trend === "down" ? TrendingDown : TrendingUp;

  // Normalise spark bar heights (0–100%)
  const maxVal = preview?.sparkData ? Math.max(...preview.sparkData.map(d => d.value)) : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      whileHover={{ scale: 1.05, boxShadow: "0 25px 60px -10px hsl(var(--primary) / 0.25)" }}
      className="relative p-8 rounded-2xl cursor-default group overflow-hidden backdrop-blur-xl border border-white/20 shadow-2xl"
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.06) 100%)",
        boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15), inset 0 1px 1px rgba(255,255,255,0.25)"
      }}
    >
      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-accent/8 rounded-2xl" />
      
      {/* Main content */}
      <div className="relative z-10 text-center space-y-3">
        {/* Value with gradient text */}
        <div className="font-display text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
          <AnimatedCounter value={value} />
        </div>

        {/* Label */}
        <motion.div
          className="text-foreground font-semibold text-lg tracking-wide"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + index * 0.1 }}
        >
          {label}
        </motion.div>

        {/* Sublabel */}
        {sublabel && (
          <motion.div
            className="text-sm text-muted-foreground font-medium"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 + index * 0.1 }}
          >
            {sublabel}
          </motion.div>
        )}

        {/* Micro-preview: monthly insight */}
        {preview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            whileInView={{ opacity: 1, height: "auto" }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
            className="mt-4 pt-4 border-t border-white/20 space-y-3"
          >
            {/* Spark bars */}
            {preview.sparkData && preview.sparkData.length > 0 && (
              <div className="flex items-end justify-center gap-1 h-8">
                {preview.sparkData.map((d, i) => {
                  const heightPct = Math.max(8, Math.round((d.value / maxVal) * 100));
                  const isLast = i === preview.sparkData!.length - 1;
                  return (
                    <div key={i} className="flex flex-col items-center gap-0.5 flex-1">
                      <div
                        className={`w-full rounded-sm transition-all backdrop-blur-sm ${
                          isLast 
                            ? "bg-gradient-to-t from-primary to-primary/80 shadow-lg" 
                            : "bg-primary/20"
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${d.label}: ${d.value}`}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* This month vs last month */}
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>Ce mois : <span className="font-semibold text-foreground">{preview.thisMonth}</span></span>
              <span>vs mois dernier : <span className="font-medium">{preview.lastMonth}</span></span>
            </div>

            {/* Trend indicator */}
            <div className={`flex items-center justify-center gap-1 text-[10px] font-semibold ${trendColor}`}>
              <TrendIcon className="w-3 h-3" />
              <span>{preview.trendLabel}</span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
