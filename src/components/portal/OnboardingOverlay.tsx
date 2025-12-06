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
    completeOnboarding
  } = useOnboarding();

  const [isMinimized, setIsMinimized] = useState(false);
  const [stepComplete, setStepComplete] = useState(false);

  const currentStep = steps[currentStepIndex];
  const isOnCurrentStepPage = currentStep?.route === location.pathname;

  // Check if current step is complete whenever we're on the step's page
  useEffect(() => {
    if (currentStep) {
      setStepComplete(currentStep.isComplete);
    }
  }, [currentStep, steps]);

  // Refresh status when navigating to detect completion
  useEffect(() => {
    refreshStatus();
  }, [location.pathname, refreshStatus]);

  // Add highlight class to relevant elements
  useEffect(() => {
    if (isOnboardingComplete || isMinimized || !currentStep) return;

    // Remove any existing highlights
    document.querySelectorAll('.onboarding-highlight').forEach(el => {
      el.classList.remove('onboarding-highlight', 'onboarding-pulse');
    });

    // Add highlights based on current step
    const highlightSelectors: Record<string, string[]> = {
      'profile-images': ['[data-onboarding="logo-upload"]', '[data-onboarding="cover-upload"]', '[data-onboarding="image-upload"]'],
      'first-service': ['[data-onboarding="add-service"]'],
      'opening-hours': ['[data-onboarding="confirm-hours"]'],
      'booking-settings': ['[data-onboarding="confirm-settings"]'],
      'copy-link': ['[data-onboarding="copy-link"]'],
    };

    const selectors = highlightSelectors[currentStep.id] || [];
    selectors.forEach(selector => {
      const el = document.querySelector(selector);
      if (el) {
        el.classList.add('onboarding-highlight', 'onboarding-pulse');
      }
    });

    return () => {
      document.querySelectorAll('.onboarding-highlight').forEach(el => {
        el.classList.remove('onboarding-highlight', 'onboarding-pulse');
      });
    };
  }, [currentStep, isOnboardingComplete, isMinimized, location.pathname]);

  const handleNext = useCallback(async () => {
    if (!currentStep) return;

    // Mark current step complete if it has a dbField
    await markStepComplete(currentStep.id);

    // Navigate to next step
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
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105"
      >
        <Sparkles className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-blue-600 text-xs font-bold rounded-full flex items-center justify-center">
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
        .onboarding-highlight::after {
          content: '';
          position: absolute;
          inset: -4px;
          border: 2px solid hsl(217 91% 60%);
          border-radius: 12px;
          pointer-events: none;
          z-index: 41;
        }
        .onboarding-pulse::after {
          animation: onboarding-pulse 2s ease-in-out infinite;
        }
        @keyframes onboarding-pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 hsla(217, 91%, 60%, 0.4);
          }
          50% {
            box-shadow: 0 0 0 8px hsla(217, 91%, 60%, 0);
          }
        }
      `}</style>

      {/* Overlay Panel */}
      <div className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-48px)] animate-fade-in">
        <div className="bg-card border border-border shadow-2xl rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                <span className="font-semibold text-sm">Getting Started</span>
              </div>
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step indicators */}
            <div className="flex items-center justify-center gap-2">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                    step.isComplete
                      ? "bg-white text-blue-600"
                      : index === currentStepIndex
                      ? "bg-white text-blue-600 ring-2 ring-white/50 ring-offset-2 ring-offset-blue-600"
                      : "bg-blue-500/50 text-white/70"
                  )}
                >
                  {step.isComplete ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="mb-4">
              <h3 className="font-semibold text-foreground mb-1">
                {currentStep.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {currentStep.detailedInfo}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              {!isOnCurrentStepPage ? (
                <Button
                  onClick={handleGoToStep}
                  className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Go to this step
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : currentStep.isComplete ? (
                <Button
                  onClick={handleNext}
                  className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {currentStepIndex === steps.length - 1 ? 'Finish Setup' : 'Next Step'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  disabled
                  className="flex-1 gap-2 bg-muted text-muted-foreground cursor-not-allowed"
                >
                  Complete this step to continue
                </Button>
              )}
            </div>

            {/* Skip option */}
            <button
              onClick={() => setIsMinimized(true)}
              className="w-full mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors text-center"
            >
              I'll do this later
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
