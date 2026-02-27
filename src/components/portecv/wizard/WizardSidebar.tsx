import { cn } from "@/lib/utils";
import { Check, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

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
  const progressPercentage = Math.round((completedSteps.length / steps.length) * 100);

  return (
    <div className="bg-gradient-to-b from-secondary to-secondary/95 text-secondary-foreground rounded-2xl p-6 h-fit sticky top-24 hidden lg:block">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-bold mb-1">Créer mon PorteCV</h2>
        <p className="text-secondary-foreground/70 text-sm">7 étapes vers le succès</p>
      </div>

      {/* Progress circle */}
      <div className="flex items-center gap-4 mb-8 p-4 bg-white/10 rounded-xl">
        <div className="relative w-16 h-16">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-white/20"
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
              className="text-accent transition-all duration-500"
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">
            {progressPercentage}%
          </span>
        </div>
        <div>
          <p className="font-semibold">Progression</p>
          <p className="text-sm text-secondary-foreground/70">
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
              whileHover={isAccessible ? { x: 4 } : {}}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all",
                isCurrent && "bg-white/20",
                !isCurrent && isAccessible && "hover:bg-white/10",
                !isAccessible && "opacity-40 cursor-not-allowed"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 transition-all",
                isCurrent && "bg-accent text-accent-foreground",
                isCompleted && !isCurrent && "bg-green-500 text-white",
                !isCurrent && !isCompleted && "bg-white/20"
              )}>
                {isCompleted && !isCurrent ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span>{step.icon}</span>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "font-medium text-sm truncate",
                  isCurrent && "text-white",
                  !isCurrent && "text-secondary-foreground/80"
                )}>
                  {step.title}
                </p>
                {step.description && (
                  <p className="text-xs text-secondary-foreground/60 truncate">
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
          {progressPercentage < 25 && "🚀 Super début ! Continuez comme ça"}
          {progressPercentage >= 25 && progressPercentage < 50 && "💪 Excellent travail ! Vous y êtes presque"}
          {progressPercentage >= 50 && progressPercentage < 75 && "✨ Impressionnant ! Plus que quelques étapes"}
          {progressPercentage >= 75 && progressPercentage < 100 && "🎯 Dernière ligne droite !"}
          {progressPercentage === 100 && "🎉 Félicitations ! Votre PorteCV est prêt"}
        </p>
      </div>
    </div>
  );
};

export default WizardSidebar;
