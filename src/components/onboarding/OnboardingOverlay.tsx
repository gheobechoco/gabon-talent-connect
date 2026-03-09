import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface OnboardingStep {
  target: string; // CSS selector
  title: string;
  description: string;
  icon?: string;
  position?: "top" | "bottom" | "left" | "right";
}

interface OnboardingOverlayProps {
  steps: OnboardingStep[];
  storageKey: string;
  onComplete?: () => void;
}

const OnboardingOverlay = ({ steps, storageKey, onComplete }: OnboardingOverlayProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = localStorage.getItem(`onboarding_${storageKey}`);
    if (!seen) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!visible) return;
    const step = steps[currentStep];
    if (!step) return;
    const el = document.querySelector(step.target);
    if (el) {
      const rect = el.getBoundingClientRect();
      setSpotlightRect(rect);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      setSpotlightRect(null);
    }
  }, [currentStep, visible, steps]);

  const handleClose = () => {
    setVisible(false);
    localStorage.setItem(`onboarding_${storageKey}`, "true");
    onComplete?.();
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const getTooltipPosition = () => {
    if (!spotlightRect) return { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
    const step = steps[currentStep];
    const pos = step.position || "bottom";
    const padding = 16;

    switch (pos) {
      case "bottom":
        return {
          top: `${spotlightRect.bottom + padding}px`,
          left: `${spotlightRect.left + spotlightRect.width / 2}px`,
          transform: "translateX(-50%)",
        };
      case "top":
        return {
          top: `${spotlightRect.top - padding}px`,
          left: `${spotlightRect.left + spotlightRect.width / 2}px`,
          transform: "translate(-50%, -100%)",
        };
      case "right":
        return {
          top: `${spotlightRect.top + spotlightRect.height / 2}px`,
          left: `${spotlightRect.right + padding}px`,
          transform: "translateY(-50%)",
        };
      case "left":
        return {
          top: `${spotlightRect.top + spotlightRect.height / 2}px`,
          left: `${spotlightRect.left - padding}px`,
          transform: "translate(-100%, -50%)",
        };
      default:
        return {
          top: `${spotlightRect.bottom + padding}px`,
          left: `${spotlightRect.left + spotlightRect.width / 2}px`,
          transform: "translateX(-50%)",
        };
    }
  };

  if (!visible) return null;

  const step = steps[currentStep];
  const tooltipPos = getTooltipPosition();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999]"
      >
        {/* Dark overlay with spotlight cutout */}
        <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: "none" }}>
          <defs>
            <mask id="spotlight-mask">
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              {spotlightRect && (
                <rect
                  x={spotlightRect.left - 8}
                  y={spotlightRect.top - 8}
                  width={spotlightRect.width + 16}
                  height={spotlightRect.height + 16}
                  rx="12"
                  fill="black"
                />
              )}
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="rgba(0,0,0,0.65)"
            mask="url(#spotlight-mask)"
          />
        </svg>

        {/* Spotlight ring */}
        {spotlightRect && (
          <motion.div
            layoutId="spotlight-ring"
            className="absolute border-2 border-accent rounded-xl pointer-events-none"
            style={{
              top: spotlightRect.top - 8,
              left: spotlightRect.left - 8,
              width: spotlightRect.width + 16,
              height: spotlightRect.height + 16,
              boxShadow: "0 0 0 4px hsl(var(--accent) / 0.3), 0 0 30px hsl(var(--accent) / 0.2)",
            }}
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
        )}

        {/* Click blocker */}
        <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

        {/* Tooltip card */}
        <motion.div
          ref={tooltipRef}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          key={currentStep}
          className="absolute z-10 w-80 max-w-[90vw]"
          style={tooltipPos}
        >
          <div className="bg-card border border-border rounded-2xl shadow-2xl p-5 relative">
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              {step.icon && <span className="text-xl">{step.icon}</span>}
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-xs font-medium text-accent uppercase tracking-wider">
                Étape {currentStep + 1}/{steps.length}
              </span>
            </div>

            <h3 className="font-bold text-foreground text-base mb-1">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              {step.description}
            </p>

            {/* Progress dots */}
            <div className="flex items-center gap-1.5 mb-4">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === currentStep
                      ? "w-6 bg-accent"
                      : i < currentStep
                      ? "w-1.5 bg-accent/50"
                      : "w-1.5 bg-muted"
                  )}
                />
              ))}
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={handleClose}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Passer le guide
              </button>
              <div className="flex gap-2">
                {currentStep > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handlePrev}
                    className="h-8 rounded-lg gap-1"
                  >
                    <ChevronLeft className="w-3 h-3" />
                    Retour
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={handleNext}
                  className="h-8 rounded-lg bg-accent hover:bg-accent/90 text-accent-foreground gap-1"
                >
                  {currentStep < steps.length - 1 ? (
                    <>
                      Suivant <ChevronRight className="w-3 h-3" />
                    </>
                  ) : (
                    "Terminer ✨"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default OnboardingOverlay;
