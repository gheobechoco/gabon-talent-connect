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
      whileHover={{ scale: 1.03, boxShadow: "0 20px 40px -20px hsl(345 75% 39% / 0.2)" }}
      className="text-center p-6 bg-card rounded-xl border border-border cursor-default group"
    >
      {/* Main value */}
      <div className="font-display text-4xl lg:text-5xl font-bold text-primary mb-1">
        <AnimatedCounter value={value} />
      </div>

      <motion.div
        className="text-foreground font-medium"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 + index * 0.1 }}
      >
        {label}
      </motion.div>

      {sublabel && (
        <motion.div
          className="text-sm text-muted-foreground mt-0.5"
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
          className="mt-3 pt-3 border-t border-border/60"
        >
          {/* Spark bars */}
          {preview.sparkData && preview.sparkData.length > 0 && (
            <div className="flex items-end justify-center gap-1 h-8 mb-2">
              {preview.sparkData.map((d, i) => {
                const heightPct = Math.max(8, Math.round((d.value / maxVal) * 100));
                const isLast = i === preview.sparkData!.length - 1;
                return (
                  <div key={i} className="flex flex-col items-center gap-0.5 flex-1">
                    <div
                      className={`w-full rounded-sm transition-all ${isLast ? "bg-primary" : "bg-primary/25"}`}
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
          <div className={`flex items-center justify-center gap-1 mt-1 text-[10px] font-medium ${trendColor}`}>
            <TrendIcon className="w-3 h-3" />
            <span>{preview.trendLabel}</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default StatCard;
