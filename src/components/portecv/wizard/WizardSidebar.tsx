import { cn } from "@/lib/utils";
import { Check, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useTx } from "@/contexts/LanguageContext";

interface Step {
  id: number;
  title: string;
  icon: string;
  description?: string;
}

interface WizardSidebarProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  onStepClick: (step: number) => void;
}

const WizardSidebar = ({ steps, currentStep, completedSteps, onStepClick }: WizardSidebarProps) => {
  const tx = useTx();
  const progressPercentage = Math.round((completedSteps.length / steps.length) * 100);

  return (
    <div className="bg-card border text-foreground rounded-lg p-5 h-fit sticky top-24 hidden lg:block">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-base font-semibold mb-1">Créer mon PorteCV</h2>
        <p className="text-muted-foreground text-sm">{steps.length} étapes, aperçu en direct</p>
      </div>

      {/* Progress circle */}
      <div className="flex items-center gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
        <div className="relative w-16 h-16">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-muted"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 28}`}
              strokeDashoffset={`${2 * Math.PI * 28 * (1 - progressPercentage / 100)}`}
              className="text-primary transition-all duration-500 motion-reduce:transition-none"
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">
            {progressPercentage}%
          </span>
        </div>
        <div>
          <p className="font-semibold">Progression</p>
          <p className="text-sm text-muted-foreground">
            {completedSteps.length} / {steps.length} complétées
          </p>
        </div>
      </div>

      {/* Steps list */}
      <div className="space-y-2">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isAccessible = step.id <= currentStep || isCompleted;

          return (
            <motion.button
              key={step.id}
              onClick={() => isAccessible && onStepClick(step.id)}
              disabled={!isAccessible}
              className={cn(
                "w-full flex items-center gap-3 p-2.5 rounded-md text-left transition-colors",
                isCurrent && "bg-muted",
                !isCurrent && isAccessible && "hover:bg-muted/60",
                !isAccessible && "opacity-40 cursor-not-allowed"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold tabular-nums shrink-0",
                isCurrent && "bg-primary text-primary-foreground",
                isCompleted && !isCurrent && "bg-emerald-600 text-white",
                !isCurrent && !isCompleted && "bg-muted text-muted-foreground"
              )}>
                {isCompleted && !isCurrent ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span>{step.icon}</span>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "font-medium text-sm truncate",
                  isCurrent && "text-foreground",
                  !isCurrent && "text-muted-foreground"
                )}>
                  {step.title}
                </p>
                {step.description && (
                  <p className="text-xs text-muted-foreground truncate">
                    {step.description}
                  </p>
                )}
              </div>

              {isCurrent && (
                <ChevronRight className="w-4 h-4 text-accent shrink-0" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Encouragement messages */}
      <div className="mt-6 p-4 bg-accent/20 rounded-xl border border-accent/30">
        <p className="text-sm">
          {progressPercentage < 25 && tx("Bon début, continuez comme ça", "Good start, keep going")}
          {progressPercentage >= 25 && progressPercentage < 50 && tx("Vous avancez bien", "You are making good progress")}
          {progressPercentage >= 50 && progressPercentage < 75 && tx("Plus que quelques étapes", "Just a few steps left")}
          {progressPercentage >= 75 && progressPercentage < 100 && tx("Dernière étape", "Last step")}
          {progressPercentage === 100 && tx("Votre PorteCV est prêt", "Your PorteCV is ready")}
        </p>
      </div>
    </div>
  );
};

export default WizardSidebar;
