import { motion } from "framer-motion";
import AnimatedCounter from "./AnimatedCounter";

interface StatCardProps {
  value: string;
  label: string;
  sublabel?: string;
  index?: number;
}

const StatCard = ({ value, label, sublabel, index = 0 }: StatCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      whileHover={{ 
        scale: 1.03, 
        boxShadow: "0 20px 40px -20px hsl(345 75% 39% / 0.2)"
      }}
      className="text-center p-6 bg-card rounded-xl border border-border cursor-default"
    >
      <div className="font-display text-4xl lg:text-5xl font-bold text-primary mb-2">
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
          className="text-sm text-muted-foreground mt-1"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 + index * 0.1 }}
        >
          {sublabel}
        </motion.div>
      )}
    </motion.div>
  );
};

export default StatCard;
