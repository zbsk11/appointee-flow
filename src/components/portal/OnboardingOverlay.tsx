import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Check, X, Sparkles, MousePointer2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/hooks/useOnboarding';
import { cn } from '@/lib/utils';

interface TooltipPosition {
  top: number;
  left: number;
  arrowDirection: 'top' | 'bottom' | 'left' | 'right';
}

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
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const currentStep = steps[currentStepIndex];
  const isOnCurrentStepPage = currentStep?.route === location.pathname;

  // Refresh status when navigating to detect completion
  useEffect(() => {
    refreshStatus();
  }, [location.pathname, refreshStatus]);

  // Get tooltip instructions for each step
  const getStepInstruction = (stepId: string): string => {
    const instructions: Record<string, string> = {
      'profile-images': 'Upload your logo and cover image',
      'first-service': 'Add your first service',
      'opening-hours': 'Confirm your business hours',
      'booking-settings': 'Review your booking settings',
      'copy-link': 'Copy your booking link',
    };
    return instructions[stepId] || 'Complete this step';
  };

  // Position and show tooltip near target element
  const positionTooltip = useCallback(() => {
    if (!currentStep || !isOnCurrentStepPage || currentStep.isComplete) {
      setShowTooltip(false);
      return;
    }

    const highlightSelectors: Record<string, string> = {
      'profile-images': '[data-onboarding="logo-upload"]',
      'first-service': '[data-onboarding="add-service"]',
      'opening-hours': '[data-onboarding="confirm-hours"]',
      'booking-settings': '[data-onboarding="confirm-settings"]',
      'copy-link': '[data-onboarding="copy-link"]',
    };

    const selector = highlightSelectors[currentStep.id];
    if (!selector) return;

    const el = document.querySelector(selector);
    if (!el) {
      setShowTooltip(false);
      return;
    }

    const rect = el.getBoundingClientRect();
    const tooltipWidth = 280;
    const tooltipHeight = 80;
    const padding = 16;

    let top = rect.bottom + padding;
    let left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
    let arrowDirection: 'top' | 'bottom' | 'left' | 'right' = 'top';

    // Adjust if tooltip goes off screen
    if (left < padding) left = padding;
    if (left + tooltipWidth > window.innerWidth - padding) {
      left = window.innerWidth - tooltipWidth - padding;
    }

    // If below viewport, show above
    if (top + tooltipHeight > window.innerHeight - 100) {
      top = rect.top - tooltipHeight - padding;
      arrowDirection = 'bottom';
    }

    setTooltipPosition({ top, left, arrowDirection });
    setShowTooltip(true);
  }, [currentStep, isOnCurrentStepPage]);

  // Add highlight and position tooltip
  useEffect(() => {
    if (isOnboardingComplete || isMinimized || !currentStep) return;

    // Remove any existing highlights
    document.querySelectorAll('.onboarding-highlight').forEach(el => {
      el.classList.remove('onboarding-highlight', 'onboarding-pulse', 'onboarding-glow');
    });

    if (!isOnCurrentStepPage) {
      setShowTooltip(false);
      return;
    }

    // Add highlights based on current step
    const highlightSelectors: Record<string, string[]> = {
      'profile-images': ['[data-onboarding="logo-upload"]', '[data-onboarding="cover-upload"]', '[data-onboarding="image-upload"]'],
      'first-service': ['[data-onboarding="add-service"]'],
      'opening-hours': ['[data-onboarding="confirm-hours"]'],
      'booking-settings': ['[data-onboarding="confirm-settings"]'],
      'copy-link': ['[data-onboarding="copy-link"]'],
    };

    const selectors = highlightSelectors[currentStep.id] || [];
    
    // Small delay to let page render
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
      positionTooltip();
    }, 300);

    // Reposition on scroll/resize
    const handleReposition = () => positionTooltip();
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
      document.querySelectorAll('.onboarding-highlight').forEach(el => {
        el.classList.remove('onboarding-highlight', 'onboarding-pulse', 'onboarding-glow');
      });
    };
  }, [currentStep, isOnboardingComplete, isMinimized, location.pathname, isOnCurrentStepPage, positionTooltip]);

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
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105"
      >
        <Sparkles className="w-6 h-6" />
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
        
        .tooltip-arrow-top::before {
          content: '';
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%);
          border-width: 0 8px 8px 8px;
          border-style: solid;
          border-color: transparent transparent hsl(217 91% 60%) transparent;
        }
        .tooltip-arrow-bottom::before {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          border-width: 8px 8px 0 8px;
          border-style: solid;
          border-color: hsl(217 91% 60%) transparent transparent transparent;
        }
      `}</style>

      {/* Floating instruction tooltip */}
      {showTooltip && tooltipPosition && isOnCurrentStepPage && !currentStep.isComplete && (
        <div
          ref={tooltipRef}
          className={cn(
            "fixed z-[60] animate-fade-in",
            tooltipPosition.arrowDirection === 'top' && 'tooltip-arrow-top',
            tooltipPosition.arrowDirection === 'bottom' && 'tooltip-arrow-bottom'
          )}
          style={{ top: tooltipPosition.top, left: tooltipPosition.left, width: 280 }}
        >
          <div className="bg-primary text-primary-foreground rounded-xl p-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center flex-shrink-0">
                <MousePointer2 className="w-5 h-5 animate-bounce" />
              </div>
              <p className="text-sm font-medium leading-snug">
                {getStepInstruction(currentStep.id)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom panel */}
      <div className="fixed bottom-6 right-6 z-50 w-[320px] max-w-[calc(100vw-48px)] animate-fade-in">
        <div className="bg-card border border-border shadow-2xl rounded-2xl overflow-hidden">
          {/* Header with step indicators */}
          <div className="bg-primary text-primary-foreground p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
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
            <div className="flex items-center justify-center gap-2">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                    step.isComplete
                      ? "bg-primary-foreground text-primary"
                      : index === currentStepIndex
                      ? "bg-primary-foreground text-primary ring-2 ring-primary-foreground/50 ring-offset-2 ring-offset-primary scale-110"
                      : "bg-primary-foreground/30 text-primary-foreground/60"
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

          {/* Action buttons */}
          <div className="p-4">
            <div className="flex gap-2">
              {!isOnCurrentStepPage ? (
                <Button
                  onClick={handleGoToStep}
                  className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Go to Step {currentStepIndex + 1}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : currentStep.isComplete ? (
                <Button
                  onClick={handleNext}
                  className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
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
