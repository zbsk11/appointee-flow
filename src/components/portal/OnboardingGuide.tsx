import { Lightbulb, CheckCircle2, ArrowRight } from 'lucide-react';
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
  confirmButtonText = "Confirm & Continue"
}: OnboardingGuideProps) {
  const { steps, markStepComplete, isOnboardingComplete } = useOnboarding();
  
  const step = steps.find(s => s.id === stepId);
  const isCurrentStep = steps.findIndex(s => !s.isComplete) === steps.findIndex(s => s.id === stepId);
  
  if (!step || step.isComplete || isOnboardingComplete || !isCurrentStep) {
    return null;
  }

  const handleComplete = async () => {
    await markStepComplete(stepId);
    onComplete?.();
  };

  return (
    <Card className="border-l-4 border-l-primary border-t-0 border-r-0 border-b-0 bg-gradient-to-r from-primary/5 to-transparent mb-4 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/10 rounded-lg shrink-0">
            <Lightbulb className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold text-primary uppercase tracking-wide">
                Setup Step {steps.findIndex(s => s.id === stepId) + 1} of {steps.length}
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
                className="mt-3 gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {confirmButtonText}
                <ArrowRight className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
