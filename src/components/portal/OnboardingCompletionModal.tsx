import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/hooks/useOnboarding';

export default function OnboardingCompletionModal() {
  const { showCompletionModal, completeOnboarding } = useOnboarding();

  if (!showCompletionModal) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center animate-fade-in">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-blue-500 to-cyan-400" />
      
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute bottom-40 right-10 w-40 h-40 bg-cyan-300/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-8 text-center">
        {/* Badge icon */}
        <div className="mb-8 relative">
          <div className="w-32 h-32 bg-gradient-to-br from-white/30 to-white/10 rounded-[2rem] rotate-45 flex items-center justify-center shadow-2xl border-4 border-white/40">
            <div className="-rotate-45">
              <Star className="w-14 h-14 text-white fill-white" />
            </div>
          </div>
          
          {/* Glow effect */}
          <div className="absolute inset-0 w-32 h-32 bg-white/20 rounded-[2rem] rotate-45 blur-xl -z-10" />
        </div>

        {/* Text */}
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
          Well done! You're now
        </h1>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">
          a Setup Superstar
        </h2>

        {/* Continue button */}
        <Button
          onClick={completeOnboarding}
          variant="outline"
          size="lg"
          className="bg-white hover:bg-white/90 text-blue-600 border-0 rounded-full px-10 py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
