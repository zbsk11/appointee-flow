import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const loadingSteps = [
  "Setting up your business portal...",
  "Creating your dashboard...",
  "Configuring your services...",
  "Setting up booking system...",
  "Preparing your calendar...",
  "Finalizing your profile...",
  "Almost ready...",
  "Welcome to Reservet!"
];

export default function BusinessPortalLoading() {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Redirect to home if not authenticated
    if (!loading && !user) {
      navigate("/");
      return;
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    // Only start the loading process if user is authenticated
    if (!user) return;
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1500);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 100) {
          return prev + 1;
        }
        return prev;
      });
    }, 120);

    // Navigate to portal after 12 seconds
    const navigationTimeout = setTimeout(() => {
      navigate("/portal/dashboard");
    }, 12000);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
      clearTimeout(navigationTimeout);
    };
  }, [navigate, user]);

  // Show loading screen while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-[hsl(213_100%_98%)] to-[hsl(220_91%_96%)] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render loading screen if not authenticated (will be redirected)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-[hsl(213_100%_98%)] to-[hsl(220_91%_96%)] flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full">
          <div className="w-96 h-96 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl animate-pulse" />
        </div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full">
          <div className="w-96 h-96 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-3xl animate-pulse animation-delay-1000" />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-8">
        {/* Logo/Brand */}
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-primary rounded-2xl flex items-center justify-center mb-6">
            <span className="text-2xl font-bold text-primary-foreground">R</span>
          </div>
          <h1 className="text-2xl font-bold text-brand-primary">Reservet</h1>
        </div>

        {/* Modern Loader */}
        <div className="space-y-6">
          <div className="relative">
            <div className="w-20 h-20 mx-auto relative">
              <Loader2 className="w-20 h-20 text-primary animate-spin" />
              <div className="absolute inset-0 w-20 h-20">
                <div className="w-full h-full border-4 border-primary/20 rounded-full" />
                <div 
                  className="absolute inset-0 w-full h-full border-4 border-transparent border-t-primary rounded-full transition-transform duration-300"
                  style={{ transform: `rotate(${progress * 3.6}deg)` }}
                />
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-blue-600 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Progress Percentage */}
          <div className="text-sm text-muted-foreground font-medium">
            {progress}%
          </div>
        </div>

        {/* Loading Steps */}
        <div className="space-y-4">
          <div className="h-6 flex items-center justify-center">
            <p className="text-lg font-medium text-brand-primary animate-fade-in">
              {loadingSteps[currentStep]}
            </p>
          </div>
          
          {/* Step Indicators */}
          <div className="flex justify-center space-x-2">
            {loadingSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index <= currentStep 
                    ? "bg-primary" 
                    : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Subtle hint */}
        <p className="text-sm text-muted-foreground">
          This will only take a moment...
        </p>
      </div>
    </div>
  );
}