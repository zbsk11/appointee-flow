import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Sparkles, Rocket, PartyPopper } from 'lucide-react';
import { useOnboarding } from '@/hooks/useOnboarding';

export default function OnboardingCompletionModal() {
  const { showCompletionModal, completeOnboarding } = useOnboarding();

  return (
    <Dialog open={showCompletionModal} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" hideCloseButton>
        <div className="flex flex-col items-center text-center py-4">
          {/* Celebration Icon */}
          <div className="relative mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center animate-bounce">
              <PartyPopper className="w-4 h-4 text-amber-900" />
            </div>
            <div className="absolute -bottom-1 -left-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-primary-foreground" />
            </div>
          </div>

          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl font-bold text-foreground">
              Congratulations! 🎉
            </DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              You've completed your business setup
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 mb-6 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3 text-left">
              <Rocket className="w-8 h-8 text-primary shrink-0" />
              <div>
                <p className="font-medium text-foreground">You're ready to take bookings!</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Share your booking link with customers and start growing your business.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 w-full">
            <Button onClick={completeOnboarding} className="w-full" size="lg">
              <Sparkles className="w-4 h-4 mr-2" />
              Let's Go!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
