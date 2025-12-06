import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, ChevronRight, Image, ListPlus, Clock, Settings, Link2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useOnboarding } from '@/hooks/useOnboarding';
import { cn } from '@/lib/utils';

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
  const [expandedStep, setExpandedStep] = useState<string | null>(
    steps[currentStepIndex]?.id || null
  );

  if (isLoading || isOnboardingComplete) {
    return null;
  }

  const completedCount = steps.filter(s => s.isComplete).length;

  return (
    <Card className="border border-border/60 shadow-sm bg-card overflow-hidden">
      <CardContent className="p-0">
        {steps.map((step, index) => {
          const Icon = stepIcons[step.id] || Image;
          const isActive = index === currentStepIndex;
          const isCompleted = step.isComplete;
          const isExpanded = expandedStep === step.id;
          const isPending = index > currentStepIndex;

          return (
            <Collapsible
              key={step.id}
              open={isExpanded && !isCompleted}
              onOpenChange={(open) => setExpandedStep(open ? step.id : null)}
            >
              <div className={cn(
                "border-b border-border/40 last:border-b-0",
                isCompleted && "bg-muted/30"
              )}>
                <CollapsibleTrigger 
                  className="w-full"
                  disabled={isCompleted}
                >
                  <div className={cn(
                    "flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors cursor-pointer",
                    isCompleted && "hover:bg-muted/30"
                  )}>
                    {/* Icon */}
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      isCompleted 
                        ? "bg-green-100 dark:bg-green-900/30" 
                        : isActive
                        ? "bg-blue-100 dark:bg-blue-900/30"
                        : "bg-muted"
                    )}>
                      {isCompleted ? (
                        <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <Icon className={cn(
                          "w-5 h-5",
                          isActive ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"
                        )} />
                      )}
                    </div>

                    {/* Text */}
                    <div className="flex-1 text-left min-w-0">
                      <h4 className={cn(
                        "font-medium text-sm",
                        isCompleted && "text-muted-foreground"
                      )}>
                        {step.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {step.description}
                      </p>
                    </div>

                    {/* Status / Chevron */}
                    <div className="shrink-0 flex items-center gap-2">
                      {isCompleted ? (
                        <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                          Completed
                        </span>
                      ) : (
                        <ChevronDown className={cn(
                          "w-5 h-5 text-muted-foreground transition-transform",
                          isExpanded && "rotate-180"
                        )} />
                      )}
                    </div>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="px-4 pb-4 pt-0">
                    <div className="ml-14 pl-0 border-l-2 border-blue-200 dark:border-blue-800">
                      <div className="pl-4">
                        <p className="text-sm text-muted-foreground mb-4">
                          {step.detailedInfo}
                        </p>
                        <Button
                          onClick={() => navigate(step.route)}
                          className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                          size="sm"
                        >
                          {isActive ? "Get Started" : "Continue"}
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          );
        })}

        {/* Progress footer */}
        <div className="p-3 bg-muted/30 border-t border-border/40">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {completedCount} of {steps.length} steps completed
            </span>
            <div className="flex gap-1">
              {steps.map((step, i) => (
                <div
                  key={step.id}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    step.isComplete
                      ? "bg-green-500"
                      : i === currentStepIndex
                      ? "bg-blue-500"
                      : "bg-muted-foreground/30"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
