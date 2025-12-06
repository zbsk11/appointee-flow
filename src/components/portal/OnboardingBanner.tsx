import { ChevronRight, Rocket } from 'lucide-react';
import { useOnboarding } from '@/hooks/useOnboarding';

interface OnboardingBannerProps {
  onClick: () => void;
}

export default function OnboardingBanner({ onClick }: OnboardingBannerProps) {
  const { steps, currentStepIndex, isOnboardingComplete, isLoading } = useOnboarding();

  if (isLoading || isOnboardingComplete) {
    return null;
  }

  const completedSteps = steps.filter(s => s.isComplete).length;
  const totalSteps = steps.length;

  return (
    <button
      onClick={onClick}
      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <span className="text-white font-semibold text-sm">Continue setup</span>
            <span className="text-blue-100 text-xs ml-2">Step {completedSteps + 1} of {totalSteps}</span>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-white" />
      </div>
    </button>
  );
}
