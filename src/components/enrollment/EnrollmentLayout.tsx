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
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              {canGoBack && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBack}
                  className="rounded-full"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
              )}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-black rounded-md flex items-center justify-center">
                  <span className="text-white font-bold text-sm">R</span>
                </div>
                <span className="text-lg font-semibold">Reservet Business</span>
              </div>
            </div>
            
            <Link 
              to="/business-signin"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Already have an account? Sign in
            </Link>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold">
                Step {currentStep + 1} of {totalSteps}: {stepTitle}
              </h1>
              <span className="text-sm text-muted-foreground">
                {Math.round(progress)}% complete
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border p-8">
          {children}
        </div>
      </div>
    </div>
  );
}