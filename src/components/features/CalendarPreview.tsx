import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

export const CalendarPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-4 h-[480px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold truncate">Calendar</h3>
        <Badge variant="secondary" className="bg-green-500/10 text-green-600 dark:text-green-400 text-[10px] whitespace-nowrap">
          LIVE
        </Badge>
      </div>

      {/* Legend - Simplified */}
      <div className="flex items-center gap-2 text-[10px] pb-3 border-b border-border overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-yellow-500 rounded flex-shrink-0" />
          <span className="text-muted-foreground">Deposit Paid</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-orange-500 rounded flex-shrink-0" />
          <span className="text-muted-foreground">Pending</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-purple-500 rounded flex-shrink-0" />
          <span className="text-muted-foreground">Confirmed</span>
        </div>
      </div>

      {/* Time slots - Compact */}
      <div className="flex-1 space-y-0 mt-3 overflow-hidden">
        {["08:00", "08:30", "09:00"].map((time) => (
          <div key={time} className="flex items-center gap-2 py-1.5 border-b border-border/50">
            <span className="text-xs text-muted-foreground w-10 flex-shrink-0">{time}</span>
            <span className="text-[10px] text-muted-foreground truncate">Available</span>
          </div>
        ))}
        
        {/* Booking card - Purple Confirmed */}
        <div className="flex items-start gap-2 py-2">
          <span className="text-xs text-muted-foreground w-10 flex-shrink-0">09:30</span>
          <div className="flex-1 bg-purple-100 dark:bg-purple-950/30 border-2 border-purple-400 dark:border-purple-600 rounded-lg p-2 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Avatar className="h-5 w-5 flex-shrink-0">
                  <AvatarFallback className="bg-foreground text-background text-[8px] font-medium">
                    EM
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium truncate">Emily Martinez</span>
              </div>
              <Badge variant="outline" className="text-[8px] border-purple-400 text-purple-700 dark:text-purple-300 flex-shrink-0 ml-1">
                Confirmed
              </Badge>
            </div>
            
            <p className="font-semibold text-sm mb-1 truncate">Pedicure</p>
            
            <div className="flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 truncate">
                <Clock className="h-2.5 w-2.5 flex-shrink-0" />
                <span className="truncate">09:30 - 10:20</span>
              </div>
              <span className="text-sm font-bold text-purple-900 dark:text-purple-100 ml-2 flex-shrink-0">£48</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 py-1.5 border-b border-border/50">
          <span className="text-xs text-muted-foreground w-10 flex-shrink-0">10:30</span>
          <span className="text-[10px] text-muted-foreground truncate">Available</span>
        </div>
        
        {/* Booking card - Orange Pending */}
        <div className="flex items-start gap-2 py-2">
          <span className="text-xs text-muted-foreground w-10 flex-shrink-0">11:00</span>
          <div className="flex-1 bg-orange-100 dark:bg-orange-950/30 border-2 border-orange-400 dark:border-orange-600 rounded-lg p-2 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Avatar className="h-5 w-5 flex-shrink-0">
                  <AvatarFallback className="bg-foreground text-background text-[8px] font-medium">
                    SM
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium truncate">Sarah Miller</span>
              </div>
              <Badge variant="outline" className="text-[8px] border-orange-400 text-orange-700 dark:text-orange-300 flex-shrink-0 ml-1">
                Pending
              </Badge>
            </div>
            
            <p className="font-semibold text-sm mb-1 truncate">Classic Manicure</p>
            
            <div className="flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400 truncate">
                <Clock className="h-2.5 w-2.5 flex-shrink-0" />
                <span className="truncate">11:00 - 11:30</span>
              </div>
              <span className="text-sm font-bold text-orange-900 dark:text-orange-100 ml-2 flex-shrink-0">£20</span>
            </div>
          </div>
        </div>
        
        {["12:00", "12:30", "13:00"].map((time) => (
          <div key={time} className="flex items-center gap-2 py-1.5 border-b border-border/50">
            <span className="text-xs text-muted-foreground w-10 flex-shrink-0">{time}</span>
            <span className="text-[10px] text-muted-foreground truncate">Available</span>
          </div>
        ))}
      </div>
    </div>
  );
};
