import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X } from "lucide-react";
import { useState, useEffect } from "react";

interface ShoutoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  businessLogo?: string;
  businessName: string;
  durationSeconds: number;
  isReplay?: boolean;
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
}: ShoutoutModalProps) => {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [canClose, setCanClose] = useState(isReplay);

  useEffect(() => {
    if (!isOpen || isReplay) return;

    setTimeLeft(durationSeconds);
    setCanClose(false);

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
  }, [isOpen, durationSeconds, isReplay]);

  const progressValue = isReplay ? 0 : ((durationSeconds - timeLeft) / durationSeconds) * 100;

  const handleClose = () => {
    if (canClose) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={canClose ? onClose : undefined}>
      <DialogContent 
        className="max-w-md"
        onPointerDownOutside={(e) => !canClose && e.preventDefault()}
        onEscapeKeyDown={(e) => !canClose && e.preventDefault()}
      >
        <div className="flex flex-col items-center gap-4 py-4">
          {canClose && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-4"
              onClick={handleClose}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          
          <DialogTitle className="sr-only">
            {isReplay ? "Shoutout Replay" : "Important Message"}
          </DialogTitle>

          {businessLogo && (
            <img
              src={businessLogo}
              alt={`${businessName} logo`}
              className="w-24 h-24 object-contain rounded-lg border-2 border-border"
            />
          )}

          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-foreground">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground font-medium">
              {businessName}
            </p>
            <p className="text-base text-foreground whitespace-pre-wrap">
              {message}
            </p>
          </div>

          {!isReplay && (
            <div className="w-full space-y-2">
              <Progress value={progressValue} className="w-full" />
              <p className="text-sm text-muted-foreground text-center">
                {timeLeft > 0 ? (
                  <>
                    Closing in {timeLeft} second{timeLeft !== 1 ? "s" : ""}
                  </>
                ) : (
                  "You can now close this message"
                )}
              </p>
            </div>
          )}

          {canClose && !isReplay && (
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
