import { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface Step {
  key: string;
  title: string;
}

interface EnrollmentLayoutProps {
  children: ReactNode;
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  steps: Step[];
}

export function EnrollmentLayout({ 
  children, 
  currentStep, 
  totalSteps, 
  stepTitle, 
  steps 
}: EnrollmentLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleBack = () => {
    if (currentStep > 0) {
      navigate(`/enroll/${steps[currentStep - 1].key}`);
    } else {
      navigate("/business-signin");
    }
  };

  const handleStepClick = (stepIndex: number) => {
    // Can only navigate to completed steps (previous steps)
    if (stepIndex < currentStep) {
      navigate(`/enroll/${steps[stepIndex].key}`);
    }
  };

  const canGoBack = currentStep > 0 || location.pathname !== "/enroll/basics";

  return (
    <div className="min-h-screen font-poppins relative flex flex-col">
      {/* Sticky Top Header with Step Indicator */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border/30">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            {/* Left: Branding */}
            <Link to="/" className="flex items-center space-x-1.5 md:space-x-2">
              <span className="text-base md:text-xl font-bold text-brand-primary">Reservet</span>
              <span className="text-[10px] md:text-sm text-muted-foreground font-medium">Business</span>
            </Link>
            
            {/* Right: Step Indicators */}
            <div className="flex items-center">
              {steps.map((step, index) => {
                const isCompleted = index < currentStep;
                const isCurrent = index === currentStep;
                const isFuture = index > currentStep;
                
                return (
                  <div key={step.key} className="flex items-center">
                    {/* Step Circle */}
                    <button
                      onClick={() => handleStepClick(index)}
                      disabled={isFuture}
                      className={cn(
                        "relative flex items-center justify-center rounded-full transition-all duration-200",
                        "w-6 h-6 md:w-8 md:h-8 text-xs md:text-sm font-medium",
                        isCompleted && "bg-brand-primary text-white cursor-pointer hover:bg-brand-primary/90",
                        isCurrent && "bg-brand-primary text-white ring-2 ring-brand-primary/30 ring-offset-2",
                        isFuture && "bg-muted text-muted-foreground cursor-not-allowed"
                      )}
                      title={step.title}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3 md:h-4 md:w-4" />
                      ) : (
                        index + 1
                      )}
                    </button>
                    
                    {/* Tracking Line */}
                    {index < steps.length - 1 && (
                      <div 
                        className={cn(
                          "w-4 md:w-8 h-0.5 mx-0.5 md:mx-1 transition-colors duration-200",
                          index < currentStep ? "bg-brand-primary" : "bg-muted"
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 md:px-6 py-4 md:py-10 pb-28 md:pb-10">
        {children}
      </div>

      {/* Sticky Bottom Bar - Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-border/30 px-4 py-3 safe-area-inset-bottom">
        <div className="flex items-center gap-3">
          {canGoBack && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleBack}
              className="rounded-full h-10 px-4 border-border/50 hover:bg-muted/50 flex-shrink-0"
            >
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back
            </Button>
          )}
          <Button 
            type="submit"
            form="enrollment-form"
            className="flex-1 bg-brand-primary text-white hover:bg-brand-primary/90 rounded-full h-10 text-sm font-medium shadow-lg"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
