import { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface Step {
  key: string;
  title: string;
  shortTitle: string;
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
      {/* Sticky Top Header - Black */}
      <div className="sticky top-0 z-50 bg-[#161617] pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-3 md:px-6 py-2.5 md:py-3">
          <div className="flex items-center justify-between">
            {/* Left: Branding - Silver */}
            <Link to="/" className="flex items-center gap-1.5">
              <img 
                src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg" 
                alt="Reservet Logo" 
                className="h-5 md:h-6 w-auto brightness-0 invert"
              />
              <span className="text-sm md:text-lg font-bold bg-gradient-to-b from-[#F5F5F5] via-[#E0E0E0] to-[#D0D0D0] bg-clip-text text-transparent">
                Reservet
              </span>
              <span className="hidden md:inline text-xs bg-gradient-to-b from-[#F5F5F5] via-[#E0E0E0] to-[#D0D0D0] bg-clip-text text-transparent font-medium">
                Business
              </span>
            </Link>
            
            {/* Right: Step Indicators */}
            <div className="flex items-center gap-0.5 md:gap-1">
              {steps.map((step, index) => {
                const isCompleted = index < currentStep;
                const isCurrent = index === currentStep;
                const isFuture = index > currentStep;
                
                return (
                  <div key={step.key} className="flex items-center">
                    {/* Step Indicator */}
                    <button
                      onClick={() => handleStepClick(index)}
                      disabled={isFuture}
                      className={cn(
                        "flex items-center gap-1 md:gap-1.5 transition-all duration-200",
                        isCompleted && "cursor-pointer",
                        isFuture && "cursor-not-allowed opacity-50"
                      )}
                      title={step.title}
                    >
                      {/* Circle */}
                      <div
                        className={cn(
                          "flex items-center justify-center rounded-full transition-all duration-200",
                          "w-5 h-5 md:w-5 md:h-5 text-[10px] md:text-xs font-medium",
                          isCompleted && "bg-blue-500 text-white",
                          isCurrent && "border-2 border-gray-400 bg-transparent text-white",
                          isFuture && "border border-gray-600 bg-transparent text-gray-500"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="h-3 w-3" strokeWidth={3} />
                        ) : (
                          <span className="md:hidden">{index + 1}</span>
                        )}
                      </div>
                      
                      {/* Step Name - Desktop only */}
                      <span
                        className={cn(
                          "hidden md:inline text-[11px] font-medium whitespace-nowrap",
                          isCompleted && "text-gray-300",
                          isCurrent && "text-white",
                          isFuture && "text-gray-500"
                        )}
                      >
                        {step.title}
                      </span>
                    </button>
                    
                    {/* Connector - Line on mobile, Chevron on desktop */}
                    {index < steps.length - 1 && (
                      <>
                        <div 
                          className={cn(
                            "md:hidden w-3 h-0.5 mx-0.5",
                            index < currentStep ? "bg-blue-500" : "bg-gray-600"
                          )}
                        />
                        <ChevronRight 
                          className={cn(
                            "hidden md:block h-3 w-3 mx-1 flex-shrink-0",
                            index < currentStep ? "text-gray-400" : "text-gray-600"
                          )}
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 md:px-6 py-4 md:py-8 pb-24 md:pb-8">
        {children}
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-border/30 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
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
