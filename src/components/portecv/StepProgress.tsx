import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  id: number;
  title: string;
  icon: string;
}

interface StepProgressProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  onStepClick: (step: number) => void;
}

const StepProgress = ({ steps, currentStep, completedSteps, onStepClick }: StepProgressProps) => {
  const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="relative mb-8">
        <div className="absolute top-5 left-0 w-full h-1 bg-muted rounded-full">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        {/* Step circles */}
        <div className="relative flex justify-between">
          {steps.map((step) => {
            const isCompleted = completedSteps.includes(step.id);
            const isCurrent = currentStep === step.id;
            
            return (
              <button
                key={step.id}
                onClick={() => onStepClick(step.id)}
                className={cn(
                  "flex flex-col items-center gap-2 group transition-all",
                  step.id <= currentStep || isCompleted ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                )}
                disabled={step.id > currentStep && !isCompleted}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-300 border-2",
                  isCurrent && "bg-primary border-primary text-primary-foreground scale-110 shadow-lg",
                  isCompleted && !isCurrent && "bg-primary/20 border-primary text-primary",
                  !isCurrent && !isCompleted && "bg-muted border-muted-foreground/30 text-muted-foreground"
                )}>
                  {isCompleted && !isCurrent ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span>{step.icon}</span>
                  )}
                </div>
                <span className={cn(
                  "text-xs font-medium hidden md:block transition-colors",
                  isCurrent && "text-primary",
                  !isCurrent && "text-muted-foreground group-hover:text-foreground"
                )}>
                  {step.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Completion percentage */}
      <div className="text-center text-sm text-muted-foreground">
        Étape {currentStep} sur {steps.length}
      </div>
    </div>
  );
};

export default StepProgress;
