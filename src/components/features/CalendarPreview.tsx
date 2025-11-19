import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, RefreshCw, Plus, Clock } from "lucide-react";

export const CalendarPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold">Calendar</h2>
          <Badge variant="secondary" className="bg-green-500/10 text-green-600 dark:text-green-400 text-xs">
            🟢 LIVE
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button size="icon" className="h-8 w-8 bg-foreground text-background">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Date selector */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Wednesday, November 12, 2025</span>
        </div>
        <Button variant="outline" size="sm" className="text-xs">Today</Button>
      </div>

      {/* View tabs */}
      <div className="flex gap-2">
        <Button size="sm" className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-4">
          Day
        </Button>
        <Button variant="ghost" size="sm" className="rounded-full px-4">Week</Button>
        <Button variant="ghost" size="sm" className="rounded-full px-4">Month</Button>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs pb-3 border-b border-border">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-green-500 rounded" />
          <span className="text-muted-foreground">Paid in Full</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-yellow-500 rounded" />
          <span className="text-muted-foreground">Deposit Paid</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-orange-500 rounded" />
          <span className="text-muted-foreground">Pending</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-purple-500 rounded" />
          <span className="text-muted-foreground">Confirmed</span>
        </div>
      </div>

      {/* Time slots */}
      <div className="space-y-0">
        {["08:00", "08:30", "09:00"].map((time) => (
          <div key={time} className="flex items-center gap-4 py-2 border-b border-border/50">
            <span className="text-sm text-muted-foreground w-14">{time}</span>
            <span className="text-xs text-muted-foreground">+ Available - Click to book</span>
          </div>
        ))}
        
        {/* Booking card */}
        <div className="flex items-start gap-4 py-3 border-b border-border/50">
          <span className="text-sm text-muted-foreground w-14">09:30</span>
          <div className="flex-1 bg-purple-100 dark:bg-purple-950/30 border-2 border-purple-400 dark:border-purple-600 rounded-lg p-3">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="bg-foreground text-background text-[10px] font-medium">
                    EM
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">Emily Martinez</span>
              </div>
              <Badge variant="outline" className="text-xs border-purple-400 text-purple-700 dark:text-purple-300">
                Confirmed
              </Badge>
            </div>
            
            <p className="text-xs text-purple-600 dark:text-purple-400 mb-1 font-medium">SERVICE</p>
            <p className="font-semibold mb-2">Pedicure</p>
            
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-3 text-purple-600 dark:text-purple-400">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>09:30 - 10:20</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>50 min</span>
                </div>
              </div>
              <span className="text-lg font-bold text-purple-900 dark:text-purple-100">£48</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 py-2">
          <span className="text-sm text-muted-foreground w-14">10:30</span>
          <span className="text-xs text-muted-foreground">+ Available - Click to book</span>
        </div>
      </div>
    </div>
  );
};
