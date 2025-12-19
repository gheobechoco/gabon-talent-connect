import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ValueCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  variant: "student" | "recruiter" | "school";
}

const ValueCard = ({ icon: Icon, title, subtitle, features, ctaLabel, ctaHref, variant }: ValueCardProps) => {
  const variantStyles = {
    student: {
      iconBg: "bg-info/10",
      iconColor: "text-info",
      accent: "border-info",
    },
    recruiter: {
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      accent: "border-primary",
    },
    school: {
      iconBg: "bg-success/10",
      iconColor: "text-success",
      accent: "border-success",
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className={`card-institutional p-6 lg:p-8 border-t-4 ${styles.accent} hover:shadow-lg transition-all duration-300 group`}>
      <div className={`w-14 h-14 rounded-xl ${styles.iconBg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
        <Icon className={`w-7 h-7 ${styles.iconColor}`} />
      </div>
      
      <h3 className="font-display font-bold text-xl text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-5">{subtitle}</p>
      
      <ul className="space-y-3 mb-6">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3 text-sm text-foreground">
            <span className={`w-1.5 h-1.5 rounded-full ${styles.iconBg} ${styles.iconColor} mt-2 flex-shrink-0`} 
                  style={{ backgroundColor: 'currentColor' }} />
            {feature}
          </li>
        ))}
      </ul>

      <Button variant="outline" className="w-full">
        {ctaLabel}
      </Button>
    </div>
  );
};

export default ValueCard;
