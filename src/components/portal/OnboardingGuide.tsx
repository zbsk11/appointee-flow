import { X, Lightbulb, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useOnboarding } from '@/hooks/useOnboarding';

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
  confirmButtonText = "I've completed this step"
}: OnboardingGuideProps) {
  const { steps, markStepComplete, isOnboardingComplete } = useOnboarding();
  
  const step = steps.find(s => s.id === stepId);
  const isCurrentStep = steps.findIndex(s => !s.isComplete) === steps.findIndex(s => s.id === stepId);
  
  if (!step || step.isComplete || isOnboardingComplete || !isCurrentStep) {
    return null;
  }

  const handleComplete = () => {
    markStepComplete(stepId);
    onComplete?.();
  };

  return (
    <Card className="border-amber-200 dark:border-amber-800 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/20 mb-4 shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg shrink-0">
            <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-amber-900 dark:text-amber-100">
                  {step.title}
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  {step.detailedInfo}
                </p>
              </div>
            </div>
            
            {children && (
              <div className="mt-3 text-sm text-amber-800 dark:text-amber-200">
                {children}
              </div>
            )}

            {showConfirmButton && (
              <Button
                onClick={handleComplete}
                size="sm"
                className="mt-3 bg-amber-600 hover:bg-amber-700 text-white"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {confirmButtonText}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
