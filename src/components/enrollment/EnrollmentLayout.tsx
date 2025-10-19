import { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";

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
  
  const progress = ((currentStep + 1) / totalSteps) * 100;
  
  const handleBack = () => {
    if (currentStep > 0) {
      navigate(`/enroll/${steps[currentStep - 1].key}`);
    } else {
      navigate("/business-signin");
    }
  };

  const canGoBack = currentStep > 0 || location.pathname !== "/enroll/basics";

  return (
    <div className="min-h-screen">
      {/* Sticky Progress Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-3 md:px-4 py-2 md:py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-0 mb-3 md:mb-4">
            <div className="flex items-center justify-between md:justify-start md:space-x-4">
              <div className="flex items-center space-x-2 md:space-x-4">
                {canGoBack && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBack}
                    className="rounded-full h-8 px-2 md:h-9 md:px-3"
                  >
                    <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 md:mr-1" />
                    <span className="hidden md:inline">Back</span>
                  </Button>
                )}
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-black rounded-md flex items-center justify-center">
                    <span className="text-white font-bold text-xs md:text-sm">R</span>
                  </div>
                  <span className="text-sm md:text-lg font-semibold hidden md:inline">Reservet Business</span>
                </div>
              </div>
            </div>
            
            <Link 
              to="/business-signin"
              className="text-xs md:text-sm text-muted-foreground hover:text-foreground hidden md:inline"
            >
              Already have an account? Sign in
            </Link>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h1 className="text-sm md:text-lg font-semibold">
                <span className="md:hidden">Step {currentStep + 1}/{totalSteps}</span>
                <span className="hidden md:inline">Step {currentStep + 1} of {totalSteps}: {stepTitle}</span>
              </h1>
              <span className="text-xs md:text-sm text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-1.5 md:h-2" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-4 md:py-8">
        {children}
      </div>
    </div>
  );
}