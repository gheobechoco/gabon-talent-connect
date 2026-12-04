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
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold tabular-nums text-primary-foreground">{currentStep}</span>
          <div>
            <p className="font-semibold">{steps[currentStep - 1]?.title}</p>
            <p className="text-sm text-muted-foreground">
              Étape {currentStep} sur {steps.length}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-lg font-semibold tabular-nums text-primary">
            {Math.round((completedSteps.length / steps.length) * 100)}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
        <div 
          className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-500 motion-reduce:transition-none"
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
              aria-label={`Étape ${step.id} : ${step.title}`}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all",
                isCurrent && "bg-primary text-primary-foreground",
                isCompleted && !isCurrent && "bg-emerald-600 text-white",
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
