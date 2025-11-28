import { Crown, Zap, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface PlanBadgeProps {
  plan?: string;
  className?: string;
  isCollapsed?: boolean;
}

export default function PlanBadge({ plan = "free", className, isCollapsed = false }: PlanBadgeProps) {
  const navigate = useNavigate();
  
  // Normalize plan name
  const normalizedPlan = plan?.toLowerCase() || "free";
  
  // Determine plan tier
  const isPremium = normalizedPlan.includes("premium");
  const isStandard = normalizedPlan.includes("standard") || normalizedPlan.includes("advanced");
  const isBasic = !isPremium && !isStandard;

  // Plan display info
  const planInfo = {
    name: isPremium ? "Premium" : isStandard ? "Standard" : "Free",
    icon: isPremium ? Crown : isStandard ? Zap : Sparkles,
    bgColor: isPremium 
      ? "from-purple-500/10 via-purple-500/5 to-background border-purple-500/20" 
      : isStandard 
      ? "from-orange-500/10 via-orange-500/5 to-background border-orange-500/20" 
      : "from-blue-500/10 via-blue-500/5 to-background border-blue-500/20",
    textColor: isPremium 
      ? "text-purple-600 dark:text-purple-400" 
      : isStandard 
      ? "text-orange-600 dark:text-orange-400" 
      : "text-blue-600 dark:text-blue-400",
    iconColor: isPremium 
      ? "text-purple-500" 
      : isStandard 
      ? "text-orange-500" 
      : "text-blue-500",
  };

  const Icon = planInfo.icon;

  if (isCollapsed) {
    return (
      <div className="px-2 py-2 mb-2">
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center border bg-gradient-to-br",
          planInfo.bgColor
        )}>
          <Icon className={`w-5 h-5 ${planInfo.iconColor}`} />
        </div>
      </div>
    );
  }
  
  return (
    <Card className={cn("p-3 bg-gradient-to-r", 
      planInfo.bgColor,
      className
    )}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Badge className={cn(
            "text-xs border-0", 
            isPremium && "bg-[hsl(272.92deg_100%_92.46%)] text-purple-900 dark:text-purple-950",
            isStandard && "bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-400",
            isBasic && planInfo.bgColor + " text-white"
          )}>
            <Icon className="w-3 h-3 mr-1" />
            {planInfo.name}
          </Badge>
        </div>
        
        {!isPremium && (
          <>
            <p className="text-xs text-foreground/80 leading-relaxed">
              {isBasic 
                ? "Upgrade for advanced features" 
                : "Unlock premium benefits"}
            </p>
            <Button 
              size="sm" 
              className={cn(
                "w-full h-7 text-xs",
                isStandard 
                  ? "bg-white dark:bg-gray-900 text-black dark:text-white border-2 border-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/20"
                  : "bg-foreground text-background hover:bg-foreground/90"
              )}
              onClick={() => navigate("/portal/upgrade")}
            >
              <Crown className="w-3 h-3 mr-1" />
              Upgrade
            </Button>
          </>
        )}
        
        {isPremium && (
          <p className="text-xs text-foreground/80">
            All features unlocked. Thank you for your support!
          </p>
        )}
      </div>
    </Card>
  );
}