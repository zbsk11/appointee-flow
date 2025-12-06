import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Sparkles, Image, ListPlus, Clock, Settings, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/10 shadow-lg overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/15 rounded-xl">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg font-bold">Complete Your Setup</CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">
              {completedCount} of {steps.length} steps completed
            </p>
          </div>
        </div>
        <Progress value={progressPercent} className="h-2 mt-3" />
      </CardHeader>
      <CardContent className="pt-0 pb-4">
        <div className="space-y-2">
          {steps.map((step, index) => {
            const Icon = stepIcons[step.id] || Sparkles;
            const isActive = index === currentStepIndex;
            const isCompleted = step.isComplete;

            return (
              <div
                key={step.id}
                className={`flex items-start gap-3 p-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-primary/10 border border-primary/30'
                    : isCompleted
                    ? 'bg-muted/50 opacity-70'
                    : 'bg-muted/30'
                }`}
              >
                {/* Step indicator */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted-foreground/20 text-muted-foreground'
                }`}>
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0">
                  <h4 className={`font-semibold text-sm ${
                    isCompleted ? 'line-through text-muted-foreground' : ''
                  }`}>
                    {step.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {step.description}
                  </p>
                </div>

                {/* Action button */}
                {isActive && (
                  <Button
                    size="sm"
                    onClick={() => navigate(step.route)}
                    className="shrink-0 gap-1"
                  >
                    Start
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                )}
                {isCompleted && (
                  <div className="shrink-0 px-2 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded text-xs font-medium">
                    Done
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
