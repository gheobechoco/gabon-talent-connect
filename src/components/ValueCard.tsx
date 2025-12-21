import { motion } from "framer-motion";
import { LucideIcon, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ValueCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  variant: "student" | "recruiter" | "school";
  index?: number;
}

const ValueCard = ({ icon: Icon, title, subtitle, features, ctaLabel, ctaHref, variant, index = 0 }: ValueCardProps) => {
  const variantStyles = {
    student: {
      iconBg: "bg-info/10",
      iconColor: "text-info",
      accent: "border-info",
      hoverShadow: "0 25px 50px -12px hsl(200 85% 50% / 0.25)",
    },
    recruiter: {
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-primary",
      hoverShadow: "0 25px 50px -12px hsl(345 75% 39% / 0.25)",
    },
    school: {
      iconBg: "bg-success/10",
      iconColor: "text-success",
      accent: "border-success",
      hoverShadow: "0 25px 50px -12px hsl(145 65% 42% / 0.25)",
    },
  };

  const styles = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.15, ease: "easeOut" }}
      whileHover={{ 
        y: -10,
        boxShadow: styles.hoverShadow,
        transition: { duration: 0.2 }
      }}
      className={`card-institutional p-6 lg:p-8 border-t-4 ${styles.accent} group cursor-pointer`}
    >
      <motion.div 
        className={`w-14 h-14 rounded-xl ${styles.iconBg} flex items-center justify-center mb-5`}
        whileHover={{ scale: 1.15, rotate: 5 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
      >
        <Icon className={`w-7 h-7 ${styles.iconColor}`} />
      </motion.div>
      
      <h3 className="font-display font-bold text-xl text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-5">{subtitle}</p>
      
      <ul className="space-y-3 mb-6">
        {features.map((feature, featureIndex) => (
          <motion.li 
            key={featureIndex} 
            className="flex items-start gap-3 text-sm text-foreground"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + featureIndex * 0.1, duration: 0.3 }}
          >
            <CheckCircle2 className={`w-4 h-4 ${styles.iconColor} mt-0.5 flex-shrink-0`} />
            {feature}
          </motion.li>
        ))}
      </ul>

      <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
        {ctaLabel}
      </Button>
    </motion.div>
  );
};

export default ValueCard;
