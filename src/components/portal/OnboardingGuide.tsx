import { CheckCircle2, ArrowRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/hooks/useOnboarding';
import { cn } from '@/lib/utils';

interface OnboardingGuideProps {
  stepId: string;
  children?: React.ReactNode;
  onComplete?: () => void;
  showConfirmButton?: boolean;
  confirmButtonText?: string;
}

export default function OnboardingGuide({ 
  stepId, 
  children, 
  onComplete,
  showConfirmButton = false,
  confirmButtonText = "Confirm & Continue"
}: OnboardingGuideProps) {
  const { steps, markStepComplete, isOnboardingComplete } = useOnboarding();
  
  const step = steps.find(s => s.id === stepId);
  const stepIndex = steps.findIndex(s => s.id === stepId);
  const isCurrentStep = steps.findIndex(s => !s.isComplete) === stepIndex;
  
  if (!step || step.isComplete || isOnboardingComplete || !isCurrentStep) {
    return null;
  }

  const handleComplete = async () => {
    await markStepComplete(stepId);
    onComplete?.();
  };

  return (
    <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg shrink-0">
          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded">
              Step {stepIndex + 1} of {steps.length}
            </span>
          </div>
          <h3 className="font-semibold text-foreground text-sm">
            {step.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {step.detailedInfo}
          </p>
          
          {children && (
            <div className="mt-2 text-xs text-muted-foreground">
              {children}
            </div>
          )}

          {showConfirmButton && (
            <Button
              onClick={handleComplete}
              size="sm"
              className="mt-3 gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <CheckCircle2 className="w-4 h-4" />
              {confirmButtonText}
              <ArrowRight className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
