import { Crown, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PlanBadgeProps {
  plan?: string;
  className?: string;
}

export default function PlanBadge({ plan = "free", className }: PlanBadgeProps) {
  const isPaid = plan !== "free";
  
  return (
    <Card className={cn("p-3 bg-gradient-to-r", 
      isPaid 
        ? "from-primary/10 via-primary/5 to-background border-primary/20" 
        : "from-muted/50 to-background border-border/50",
      className
    )}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Badge variant={isPaid ? "default" : "secondary"} className="text-xs">
            {isPaid ? (
              <>
                <Crown className="w-3 h-3 mr-1" />
                {plan === "pro" ? "Pro Plan" : "Premium"}
              </>
            ) : (
              <>
                <Zap className="w-3 h-3 mr-1" />
                Free Plan
              </>
            )}
          </Badge>
        </div>
        
        {!isPaid && (
          <>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Unlock unlimited bookings, advanced features & priority support
            </p>
            <Button size="sm" className="w-full h-7 text-xs">
              Upgrade Now
            </Button>
          </>
        )}
        
        {isPaid && (
          <p className="text-xs text-muted-foreground">
            All features unlocked. Thank you for your support!
          </p>
        )}
      </div>
    </Card>
  );
}