import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, PartyPopper, ArrowRight, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useConfetti } from "@/hooks/useConfetti";
import { useNavigate } from "react-router-dom";

interface CTA {
  label: string;
  href: string;
  variant?: "default" | "outline" | "secondary" | "gold";
  icon?: React.ReactNode;
  primary?: boolean;
}

interface SuccessCelebrationProps {
  title: string;
  subtitle: string;
  description?: string;
  ctas: CTA[];
  autoRedirect?: { url: string; delay: number };
  confettiType?: "full" | "side" | "stars" | "success";
}

const SuccessCelebration = ({
  title,
  subtitle,
  description,
  ctas,
  autoRedirect,
  confettiType = "full",
}: SuccessCelebrationProps) => {
  const { fireConfetti, fireSideConfetti, fireStars, fireSuccess } = useConfetti();
  const navigate = useNavigate();

  useEffect(() => {
    // Fire confetti on mount
    switch (confettiType) {
      case "full":
        fireConfetti();
        setTimeout(() => fireSideConfetti(), 300);
        break;
      case "side":
        fireSideConfetti();
        break;
      case "stars":
        fireStars();
        break;
      case "success":
        fireSuccess();
        break;
    }

    // Auto redirect if configured
    if (autoRedirect) {
      const timer = setTimeout(() => {
        navigate(autoRedirect.url);
      }, autoRedirect.delay);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="text-center max-w-lg w-full"
      >
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-28 h-28 mx-auto mb-8 relative"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-accent via-accent/80 to-primary rounded-full animate-pulse" />
          <div className="absolute inset-1 bg-gradient-to-br from-accent to-accent/90 rounded-full flex items-center justify-center shadow-2xl">
            <CheckCircle2 className="w-14 h-14 text-accent-foreground" />
          </div>
          {/* Sparkle decorations */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute -top-2 -right-2"
          >
            <Sparkles className="w-6 h-6 text-accent" />
          </motion.div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.7 }}
            className="absolute -bottom-1 -left-3"
          >
            <Sparkles className="w-5 h-5 text-primary" />
          </motion.div>
        </motion.div>

        {/* Title with Party Popper */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl md:text-4xl font-bold text-foreground mb-3 flex items-center justify-center gap-3"
        >
          <PartyPopper className="w-8 h-8 text-accent" />
          {title}
          <PartyPopper className="w-8 h-8 text-accent transform scale-x-[-1]" />
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl text-primary font-semibold mb-2"
        >
          {subtitle}
        </motion.p>

        {/* Description */}
        {description && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-muted-foreground mb-8"
          >
            {description}
          </motion.p>
        )}

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8"
        >
          {ctas.map((cta, index) => (
            <Button
              key={index}
              variant={cta.variant || (cta.primary ? "default" : "outline")}
              size="lg"
              onClick={() => navigate(cta.href)}
              className={`gap-2 ${cta.primary ? "shadow-lg hover:shadow-xl" : ""}`}
            >
              {cta.icon}
              {cta.label}
              {cta.primary && <ArrowRight className="w-4 h-4" />}
            </Button>
          ))}
        </motion.div>

        {/* Auto redirect indicator */}
        {autoRedirect && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-sm text-muted-foreground mt-6 flex items-center justify-center gap-2"
          >
            <span className="inline-block w-2 h-2 bg-accent rounded-full animate-pulse" />
            Redirection automatique dans {Math.round(autoRedirect.delay / 1000)}s...
          </motion.p>
        )}
      </motion.div>
    </div>
  );
};

export default SuccessCelebration;
