import { useNavigate } from 'react-router-dom';
import { X, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/hooks/useOnboarding';
import { cn } from '@/lib/utils';

interface OnboardingSetupMenuProps {
  open: boolean;
  onClose: () => void;
}

export default function OnboardingSetupMenu({ open, onClose }: OnboardingSetupMenuProps) {
  const navigate = useNavigate();
  const { steps, completeOnboarding } = useOnboarding();

  if (!open) return null;

  const handleStartStep = (route: string) => {
    onClose();
    navigate(route);
  };

  const handleSkip = async () => {
    await completeOnboarding();
    onClose();
  };

  const completedSteps = steps.filter(s => s.isComplete).length;
  const totalSteps = steps.length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col animate-fade-in">
      {/* Blue gradient header */}
      <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500 text-white">
        <div className="relative px-4 pb-8 pt-[calc(env(safe-area-inset-top,0px)+16px)]">
          <button
            onClick={onClose}
            className="absolute right-4 p-2 bg-white rounded-full shadow-md transition-colors hover:bg-gray-100"
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
          >
            <X className="w-5 h-5 text-gray-900" />
          </button>
          
          <div className="pt-8 pb-4">
            <p className="text-blue-100 text-sm font-medium mb-1">Setup superstar</p>
            <h2 className="text-2xl font-bold">Get ready to take client bookings</h2>
          </div>
        </div>
      </div>

      {/* Steps list */}
      <div className="flex-1 bg-background overflow-auto">
        <div className="p-4 space-y-3">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "flex items-center justify-between p-4 rounded-xl border transition-all",
                step.isComplete 
                  ? "bg-muted/30 border-border" 
                  : "bg-card border-border hover:border-blue-200 hover:shadow-sm"
              )}
            >
              <div className="flex-1">
                <h3 className={cn(
                  "font-medium",
                  step.isComplete ? "text-muted-foreground" : "text-foreground"
                )}>
                  {step.title}
                </h3>
                {!step.isComplete && (
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {step.description}
                  </p>
                )}
              </div>
              
              <div className="ml-4">
                {step.isComplete ? (
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStartStep(step.route)}
                    className="rounded-full px-4 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                  >
                    Start
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Skip link */}
        <div className="p-4 pt-2">
          <button
            onClick={handleSkip}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            Skip this guide
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
