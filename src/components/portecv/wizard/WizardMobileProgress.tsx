import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  id: number;
  title: string;
  icon: string;
}

interface WizardMobileProgressProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  onStepClick: (step: number) => void;
}

const WizardMobileProgress = ({ steps, currentStep, completedSteps, onStepClick }: WizardMobileProgressProps) => {
  const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="lg:hidden mb-6">
      {/* Current step indicator */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{steps[currentStep - 1]?.icon}</span>
          <div>
            <p className="font-semibold">{steps[currentStep - 1]?.title}</p>
            <p className="text-sm text-muted-foreground">
              Étape {currentStep} sur {steps.length}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-primary">
            {Math.round((completedSteps.length / steps.length) * 100)}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
        <div 
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Step dots */}
      <div className="flex justify-between mt-2">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isAccessible = step.id <= currentStep || isCompleted;

          return (
            <button
              key={step.id}
              onClick={() => isAccessible && onStepClick(step.id)}
              disabled={!isAccessible}
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all",
                isCurrent && "bg-primary text-primary-foreground scale-110",
                isCompleted && !isCurrent && "bg-green-500 text-white",
                !isCurrent && !isCompleted && "bg-muted text-muted-foreground",
                !isAccessible && "opacity-40"
              )}
            >
              {isCompleted && !isCurrent ? (
                <Check className="w-3 h-3" />
              ) : (
                step.id
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WizardMobileProgress;
