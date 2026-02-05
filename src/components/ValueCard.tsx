import { motion } from "framer-motion";
import { LucideIcon, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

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
      iconBg: "bg-sky-50 dark:bg-sky-900/30",
      iconColor: "text-sky-500",
      borderColor: "border-l-sky-500",
      buttonBg: "hover:bg-sky-500 hover:text-white hover:border-sky-500",
      hoverShadow: "0 25px 50px -12px hsl(200 85% 50% / 0.2)",
    },
    recruiter: {
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
      borderColor: "border-l-accent",
      buttonBg: "hover:bg-accent hover:text-white hover:border-accent",
      hoverShadow: "0 25px 50px -12px hsl(0 84% 60% / 0.2)",
    },
    school: {
      iconBg: "bg-emerald-50 dark:bg-emerald-900/30",
      iconColor: "text-emerald-500",
      borderColor: "border-l-emerald-500",
      buttonBg: "hover:bg-emerald-500 hover:text-white hover:border-emerald-500",
      hoverShadow: "0 25px 50px -12px hsl(145 65% 42% / 0.2)",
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
      className={`bg-card rounded-xl p-6 lg:p-8 border border-border border-l-4 ${styles.borderColor} group cursor-pointer shadow-sm`}
    >
      <motion.div 
        className={`w-12 h-12 rounded-xl ${styles.iconBg} flex items-center justify-center mb-5`}
        whileHover={{ scale: 1.1 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        <Icon className={`w-6 h-6 ${styles.iconColor}`} />
      </motion.div>
      
      <h3 className="font-bold text-xl text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6">{subtitle}</p>
      
      <ul className="space-y-3 mb-8">
        {features.map((feature, featureIndex) => (
          <motion.li 
            key={featureIndex} 
            className="flex items-start gap-3 text-sm text-muted-foreground"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + featureIndex * 0.1, duration: 0.3 }}
          >
            <CheckCircle2 className={`w-5 h-5 ${styles.iconColor} mt-0.5 flex-shrink-0`} />
            {feature}
          </motion.li>
        ))}
      </ul>

      <Link to={ctaHref}>
        <Button 
          variant="outline" 
          className={`w-full border-2 font-medium transition-all duration-300 ${styles.buttonBg}`}
        >
          {ctaLabel}
        </Button>
      </Link>
    </motion.div>
  );
};

export default ValueCard;
