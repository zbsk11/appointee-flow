import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

export const CalendarPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-1 md:p-4 h-[280px] md:h-[480px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-1 md:mb-4">
        <h3 className="text-[8px] md:text-base font-bold truncate">Calendar</h3>
        <Badge variant="secondary" className="bg-green-500/10 text-green-600 dark:text-green-400 text-[6px] md:text-[10px] whitespace-nowrap px-0.5 py-0 md:px-2 md:py-1">
          LIVE
        </Badge>
      </div>

      {/* Legend - Simplified */}
      <div className="flex items-center gap-0.5 md:gap-2 text-[6px] md:text-[10px] pb-1 md:pb-3 border-b border-border overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-0.5 md:gap-1">
          <div className="w-1 h-1 md:w-2 md:h-2 bg-orange-500 rounded flex-shrink-0" />
          <span className="text-muted-foreground">Pending</span>
        </div>
        <div className="flex items-center gap-0.5 md:gap-1">
          <div className="w-1 h-1 md:w-2 md:h-2 bg-purple-500 rounded flex-shrink-0" />
          <span className="text-muted-foreground">Confirmed</span>
        </div>
      </div>

      {/* Time slots - Compact */}
      <div className="flex-1 space-y-0 mt-1 md:mt-3 overflow-hidden">
        {["08:00", "08:30", "09:00"].map((time) => (
          <div key={time} className="flex items-center gap-0.5 md:gap-2 py-0.5 md:py-1.5 border-b border-border/50">
            <span className="text-[6px] md:text-xs text-muted-foreground w-6 md:w-10 flex-shrink-0">{time}</span>
            <span className="text-[6px] md:text-[10px] text-muted-foreground truncate">Available</span>
          </div>
        ))}
        
        {/* Booking card - Purple Confirmed */}
        <div className="flex items-start gap-0.5 md:gap-2 py-0.5 md:py-2">
          <span className="text-[6px] md:text-xs text-muted-foreground w-6 md:w-10 flex-shrink-0">09:30</span>
          <div className="flex-1 bg-purple-100 dark:bg-purple-950/30 border border-purple-400 dark:border-purple-600 rounded-lg p-0.5 md:p-2 min-w-0">
            <div className="flex items-center justify-between mb-0.5 md:mb-1.5">
              <div className="flex items-center gap-0.5 md:gap-1.5 min-w-0 flex-1">
                <Avatar className="h-2.5 w-2.5 md:h-5 md:w-5 flex-shrink-0">
                  <AvatarFallback className="bg-foreground text-background text-[5px] md:text-[8px] font-medium">
                    EM
                  </AvatarFallback>
                </Avatar>
                <span className="text-[6px] md:text-xs font-medium truncate">Emily Martinez</span>
              </div>
              <Badge variant="outline" className="text-[5px] md:text-[8px] border-purple-400 text-purple-700 dark:text-purple-300 flex-shrink-0 ml-0.5 md:ml-1 px-0.5 py-0">
                Confirmed
              </Badge>
            </div>
            
            <p className="font-semibold text-[6px] md:text-sm mb-0.5 md:mb-1 truncate">Pedicure</p>
            
            <div className="flex items-center justify-between text-[6px] md:text-[10px]">
              <div className="flex items-center gap-0.5 md:gap-1 text-purple-600 dark:text-purple-400 truncate">
                <Clock className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 flex-shrink-0" />
                <span className="truncate">09:3...</span>
              </div>
              <span className="text-[6px] md:text-sm font-bold text-purple-900 dark:text-purple-100 ml-0.5 md:ml-2 flex-shrink-0">£48</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-0.5 md:gap-2 py-0.5 md:py-1.5 border-b border-border/50">
          <span className="text-[6px] md:text-xs text-muted-foreground w-6 md:w-10 flex-shrink-0">10:30</span>
          <span className="text-[6px] md:text-[10px] text-muted-foreground truncate">Available</span>
        </div>
        
        {/* Booking card - Orange Pending */}
        <div className="flex items-start gap-0.5 md:gap-2 py-0.5 md:py-2">
          <span className="text-[6px] md:text-xs text-muted-foreground w-6 md:w-10 flex-shrink-0">11:00</span>
          <div className="flex-1 bg-orange-50 dark:bg-orange-950/30 border border-orange-400 dark:border-orange-600 rounded-lg p-0.5 md:p-2 min-w-0">
            <div className="flex items-center justify-between mb-0.5 md:mb-1.5">
              <div className="flex items-center gap-0.5 md:gap-1.5 min-w-0 flex-1">
                <Avatar className="h-2.5 w-2.5 md:h-5 md:w-5 flex-shrink-0">
                  <AvatarFallback className="bg-foreground text-background text-[5px] md:text-[8px] font-medium">
                    MJ
                  </AvatarFallback>
                </Avatar>
                <span className="text-[6px] md:text-xs font-medium truncate">Michael Johnson</span>
              </div>
              <Badge variant="outline" className="text-[5px] md:text-[8px] border-orange-400 text-orange-700 dark:text-orange-300 flex-shrink-0 ml-0.5 md:ml-1 px-0.5 py-0">
                Pending
              </Badge>
            </div>
            
            <p className="font-semibold text-[6px] md:text-sm mb-0.5 md:mb-1 truncate">Classic M...</p>
            
            <div className="flex items-center justify-between text-[6px] md:text-[10px]">
              <div className="flex items-center gap-0.5 md:gap-1 text-orange-600 dark:text-orange-400 truncate">
                <Clock className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 flex-shrink-0" />
                <span className="truncate">11:00...</span>
              </div>
              <span className="text-[6px] md:text-sm font-bold text-orange-900 dark:text-orange-100 ml-0.5 md:ml-2 flex-shrink-0">£20</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-0.5 md:gap-2 py-0.5 md:py-1.5 border-b border-border/50">
          <span className="text-[6px] md:text-xs text-muted-foreground w-6 md:w-10 flex-shrink-0">12:00</span>
          <span className="text-[6px] md:text-[10px] text-muted-foreground truncate">Available</span>
        </div>
      </div>
    </div>
  );
};
