import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Check, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/hooks/useOnboarding';
import { cn } from '@/lib/utils';

export default function OnboardingOverlay() {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    steps, 
    currentStepIndex, 
    isOnboardingComplete, 
    isLoading,
    refreshStatus,
    markStepComplete,
  } = useOnboarding();

  const [isMinimized, setIsMinimized] = useState(false);

  const currentStep = steps[currentStepIndex];
  const isOnCurrentStepPage = currentStep?.route === location.pathname;

  // Refresh status when navigating to detect completion
  useEffect(() => {
    refreshStatus();
  }, [location.pathname, refreshStatus]);

  // Get instruction for each step
  const getStepInstruction = (stepId: string): string => {
    const instructions: Record<string, string> = {
      'profile-images': 'Upload your logo and cover image to personalize your booking page',
      'first-service': 'Add your first service so customers know what you offer',
      'opening-hours': 'Confirm your business hours are correct',
      'booking-settings': 'Review and confirm your booking settings',
      'copy-link': 'Copy your booking link to share with customers',
    };
    return instructions[stepId] || 'Complete this step';
  };

  // Add highlight to target elements
  useEffect(() => {
    if (isOnboardingComplete || isMinimized || !currentStep) return;

    // Remove any existing highlights
    document.querySelectorAll('.onboarding-highlight').forEach(el => {
      el.classList.remove('onboarding-highlight', 'onboarding-pulse', 'onboarding-glow');
    });

    if (!isOnCurrentStepPage || currentStep.isComplete) {
      return;
    }

    const highlightSelectors: Record<string, string[]> = {
      'profile-images': ['[data-onboarding="logo-upload"]', '[data-onboarding="cover-upload"]', '[data-onboarding="image-upload"]'],
      'first-service': ['[data-onboarding="add-service"]'],
      'opening-hours': ['[data-onboarding="confirm-hours"]'],
      'booking-settings': ['[data-onboarding="confirm-settings"]'],
      'copy-link': ['[data-onboarding="copy-link"]'],
    };

    const selectors = highlightSelectors[currentStep.id] || [];
    
    const timeout = setTimeout(() => {
      selectors.forEach((selector, index) => {
        const el = document.querySelector(selector);
        if (el) {
          el.classList.add('onboarding-highlight', 'onboarding-glow');
          if (index === 0) {
            el.classList.add('onboarding-pulse');
          }
        }
      });
    }, 300);

    return () => {
      clearTimeout(timeout);
      document.querySelectorAll('.onboarding-highlight').forEach(el => {
        el.classList.remove('onboarding-highlight', 'onboarding-pulse', 'onboarding-glow');
      });
    };
  }, [currentStep, isOnboardingComplete, isMinimized, location.pathname, isOnCurrentStepPage]);

  const handleNext = useCallback(async () => {
    if (!currentStep) return;

    await markStepComplete(currentStep.id);

    const nextStep = steps[currentStepIndex + 1];
    if (nextStep) {
      navigate(nextStep.route);
    }
  }, [currentStep, currentStepIndex, steps, markStepComplete, navigate]);

  const handleGoToStep = useCallback(() => {
    if (currentStep && !isOnCurrentStepPage) {
      navigate(currentStep.route);
    }
  }, [currentStep, isOnCurrentStepPage, navigate]);

  if (isLoading || isOnboardingComplete || !currentStep) {
    return null;
  }

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 w-12 h-12 md:w-14 md:h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105"
      >
        <Sparkles className="w-5 h-5 md:w-6 md:h-6" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-card text-primary text-xs font-bold rounded-full flex items-center justify-center border border-border">
          {currentStepIndex + 1}
        </span>
      </button>
    );
  }

  return (
    <>
      {/* Global styles for highlights */}
      <style>{`
        .onboarding-highlight {
          position: relative;
          z-index: 40;
        }
        .onboarding-glow::before {
          content: '';
          position: absolute;
          inset: -8px;
          border-radius: 16px;
          background: linear-gradient(135deg, hsl(217 91% 60% / 0.2), hsl(217 91% 60% / 0.1));
          pointer-events: none;
          z-index: -1;
        }
        .onboarding-highlight::after {
          content: '';
          position: absolute;
          inset: -4px;
          border: 2px solid hsl(217 91% 60%);
          border-radius: 12px;
          pointer-events: none;
          z-index: 41;
          box-shadow: 0 0 20px 4px hsl(217 91% 60% / 0.3);
        }
        .onboarding-pulse::after {
          animation: onboarding-ring-pulse 2s ease-out infinite;
        }
        @keyframes onboarding-ring-pulse {
          0% {
            box-shadow: 0 0 0 0 hsl(217 91% 60% / 0.5), 0 0 20px 4px hsl(217 91% 60% / 0.3);
          }
          70% {
            box-shadow: 0 0 0 12px hsl(217 91% 60% / 0), 0 0 20px 4px hsl(217 91% 60% / 0.3);
          }
          100% {
            box-shadow: 0 0 0 0 hsl(217 91% 60% / 0), 0 0 20px 4px hsl(217 91% 60% / 0.3);
          }
        }
      `}</style>

      {/* Setup Guide Panel - positioned above mobile nav */}
      <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 left-4 md:left-auto z-50 md:w-[340px] animate-fade-in">
        <div className="bg-card border border-border shadow-2xl rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-primary text-primary-foreground p-3 md:p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
                <span className="font-semibold text-sm">Setup Guide</span>
              </div>
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1 hover:bg-primary-foreground/20 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step indicators */}
            <div className="flex items-center justify-center gap-1.5 md:gap-2">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className={cn(
                    "w-7 h-7 md:w-9 md:h-9 rounded-full flex items-center justify-center text-xs md:text-sm font-semibold transition-all duration-300",
                    step.isComplete
                      ? "bg-primary-foreground text-primary"
                      : index === currentStepIndex
                      ? "bg-primary-foreground text-primary ring-2 ring-primary-foreground/50 ring-offset-1 md:ring-offset-2 ring-offset-primary scale-110"
                      : "bg-primary-foreground/30 text-primary-foreground/60"
                  )}
                >
                  {step.isComplete ? (
                    <Check className="w-3 h-3 md:w-4 md:h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-3 md:p-4">
            {/* Step instruction */}
            <div className="mb-3 p-3 bg-muted/50 rounded-xl border border-border">
              <p className="text-sm text-foreground leading-relaxed">
                {getStepInstruction(currentStep.id)}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              {!isOnCurrentStepPage ? (
                <Button
                  onClick={handleGoToStep}
                  className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground h-10"
                >
                  Go to Step {currentStepIndex + 1}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : currentStep.isComplete ? (
                <Button
                  onClick={handleNext}
                  className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground h-10"
                >
                  {currentStepIndex === steps.length - 1 ? 'Finish' : 'Next Step'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <div className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-muted text-muted-foreground rounded-md text-sm">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  Waiting for action...
                </div>
              )}
            </div>

            <button
              onClick={() => setIsMinimized(true)}
              className="w-full mt-2 md:mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors text-center py-1"
            >
              I'll do this later
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
