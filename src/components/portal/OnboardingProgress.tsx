import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Sparkles, Image, ListPlus, Clock, Settings, Link2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useOnboarding } from '@/hooks/useOnboarding';

const stepIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'profile-images': Image,
  'first-service': ListPlus,
  'opening-hours': Clock,
  'booking-settings': Settings,
  'copy-link': Link2,
};

export default function OnboardingProgress() {
  const navigate = useNavigate();
  const { steps, currentStepIndex, isOnboardingComplete, isLoading } = useOnboarding();

  if (isLoading || isOnboardingComplete) {
    return null;
  }

  const completedCount = steps.filter(s => s.isComplete).length;
  const progressPercent = (completedCount / steps.length) * 100;
  const currentStep = steps[currentStepIndex];

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/10 shadow-lg overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/15 rounded-xl">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-base font-bold">Getting Started</h3>
              <p className="text-xs text-muted-foreground">
                {completedCount} of {steps.length} steps completed
              </p>
            </div>
          </div>
          {currentStep && (
            <Button
              size="sm"
              onClick={() => navigate(currentStep.route)}
              className="gap-1.5 shrink-0"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
        <Progress value={progressPercent} className="h-1.5 mt-3" />
      </CardHeader>
      
      <CardContent className="pt-2 pb-4">
        <div className="grid grid-cols-5 gap-1">
          {steps.map((step, index) => {
            const Icon = stepIcons[step.id] || Sparkles;
            const isActive = index === currentStepIndex;
            const isCompleted = step.isComplete;
            const isPending = index > currentStepIndex;

            return (
              <button
                key={step.id}
                onClick={() => !isPending && navigate(step.route)}
                disabled={isPending}
                className={`group relative flex flex-col items-center p-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-primary/10'
                    : isCompleted
                    ? 'hover:bg-muted/50 cursor-pointer'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 transition-all ${
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : isActive
                    ? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <span className={`text-[10px] font-medium text-center leading-tight ${
                  isActive ? 'text-primary' : isCompleted ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                  {step.title.split(' ').slice(0, 2).join(' ')}
                </span>
                
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Current step description */}
        {currentStep && (
          <div className="mt-3 p-3 bg-muted/50 rounded-lg border border-border/50">
            <div className="flex items-start gap-2">
              <div className="p-1.5 bg-primary/10 rounded">
                {(() => {
                  const Icon = stepIcons[currentStep.id] || Sparkles;
                  return <Icon className="w-4 h-4 text-primary" />;
                })()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{currentStep.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{currentStep.description}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
