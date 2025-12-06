import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X, Megaphone } from "lucide-react";
import { useState, useEffect, useCallback } from "react";

interface ShoutoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  businessLogo?: string;
  businessName: string;
  durationSeconds: number;
  isReplay?: boolean;
  forceWaitTimer?: boolean;
}

export const ShoutoutModal = ({
  isOpen,
  onClose,
  title,
  message,
  businessLogo,
  businessName,
  durationSeconds,
  isReplay = false,
  forceWaitTimer = true,
}: ShoutoutModalProps) => {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  // If forceWaitTimer is false, allow closing immediately
  const [canClose, setCanClose] = useState(isReplay || !forceWaitTimer);

  // Reset state when modal opens
  useEffect(() => {
    if (!isOpen) return;
    
    if (isReplay || !forceWaitTimer) {
      setCanClose(true);
      setTimeLeft(forceWaitTimer ? 0 : durationSeconds);
    } else {
      setTimeLeft(durationSeconds);
      setCanClose(false);
    }
  }, [isOpen, durationSeconds, isReplay, forceWaitTimer]);

  // Countdown timer - only run if forceWaitTimer is true
  useEffect(() => {
    if (!isOpen || isReplay || canClose || !forceWaitTimer) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setCanClose(true);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isReplay, canClose, forceWaitTimer]);

  const progressValue = isReplay || canClose || !forceWaitTimer ? 100 : ((durationSeconds - timeLeft) / durationSeconds) * 100;

  const handleClose = useCallback(() => {
    if (canClose) {
      onClose();
    }
  }, [canClose, onClose]);

  // Handle click outside
  const handlePointerDownOutside = useCallback((e: Event) => {
    if (!canClose) {
      e.preventDefault();
    }
  }, [canClose]);

  // Handle escape key
  const handleEscapeKeyDown = useCallback((e: KeyboardEvent) => {
    if (!canClose) {
      e.preventDefault();
    }
  }, [canClose]);

  return (
    <Dialog open={isOpen} onOpenChange={canClose ? handleClose : undefined}>
      <DialogContent 
        className="sm:max-w-md p-0 overflow-hidden border-0 shadow-2xl rounded-2xl"
        onPointerDownOutside={handlePointerDownOutside}
        onEscapeKeyDown={handleEscapeKeyDown}
        hideCloseButton
      >
        {/* Header with gradient */}
        <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-background pt-8 pb-6 px-6">
          {/* Close button - always visible but disabled until timer completes */}
          <button
            onClick={handleClose}
            disabled={!canClose}
            className={`absolute top-4 right-4 p-2 rounded-full transition-all ${
              canClose 
                ? 'bg-background/80 hover:bg-background text-foreground cursor-pointer' 
                : 'bg-muted/50 text-muted-foreground cursor-not-allowed'
            }`}
            aria-label="Close announcement"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Announcement icon */}
          <div className="absolute top-4 left-4">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 rounded-full">
              <Megaphone className="h-3 w-3 text-primary" />
              <span className="text-[10px] font-semibold text-primary uppercase tracking-wide">Announcement</span>
            </div>
          </div>

          <DialogTitle className="sr-only">
            {isReplay ? "Shoutout Replay" : "Important Announcement from " + businessName}
          </DialogTitle>

          {/* Business branding */}
          <div className="flex flex-col items-center gap-4 mt-4">
            {businessLogo ? (
              <img
                src={businessLogo}
                alt={`${businessName} logo`}
                className="w-20 h-20 object-cover rounded-2xl border-4 border-background shadow-lg"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center border-4 border-background shadow-lg">
                <Megaphone className="h-8 w-8 text-primary" />
              </div>
            )}
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">{businessName}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-4">
          <div className="text-center space-y-3">
            <h2 className="text-xl font-bold text-foreground">
              {title}
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {message}
            </p>
          </div>
        </div>

        {/* Footer with timer or close button */}
        <div className="px-6 pb-6 space-y-3">
          {!isReplay && !canClose && forceWaitTimer && (
            <div className="space-y-2">
              <Progress value={progressValue} className="w-full h-2" />
              <p className="text-xs text-muted-foreground text-center">
                Please wait {timeLeft} second{timeLeft !== 1 ? "s" : ""} to close
              </p>
            </div>
          )}

          {canClose && (
            <Button 
              onClick={handleClose} 
              className="w-full"
              size="lg"
            >
              {isReplay ? "Close" : "Got it, thanks!"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
