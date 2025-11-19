import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export const SmartPricingPreview = () => {
  const days = [
    { date: 10, day: "Mon" },
    { date: 11, day: "Tue" },
    { date: 12, day: "Wed" },
    { date: 13, day: "Thu" },
    { date: 14, day: "Fri", selected: true },
    { date: 15, day: "Sat" },
    { date: 16, day: "Sun" },
  ];

  const normalTimes = ["14:15", "14:30", "14:45"];
  const pricedTimes = ["15:00", "15:15", "15:30", "15:45", "16:00", "16:15"];

  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                step === 3
                  ? "bg-foreground text-background"
                  : step < 3
                  ? "bg-muted text-muted-foreground"
                  : "bg-muted/50 text-muted-foreground/50"
              )}
            >
              {step}
            </div>
          ))}
        </div>
      </div>

      {/* Month selector */}
      <div className="flex items-center justify-center gap-4 pb-4">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-base font-medium text-muted-foreground">November 2025</h3>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar dates */}
      <div className="flex items-center justify-center gap-2">
        {days.map((day) => (
          <button
            key={day.date}
            className={cn(
              "flex flex-col items-center justify-center rounded-lg p-2 min-w-[48px]",
              day.selected
                ? "bg-foreground text-background"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            )}
          >
            <span className="text-lg font-semibold">{day.date}</span>
            <span className="text-[10px]">{day.day}</span>
          </button>
        ))}
      </div>

      {/* Time slots */}
      <div className="grid grid-cols-3 gap-3">
        {normalTimes.map((time) => (
          <button
            key={time}
            className="py-3 px-4 text-sm rounded-lg border border-border bg-background hover:border-primary/50 transition-colors"
          >
            {time}
          </button>
        ))}
        
        {pricedTimes.map((time) => (
          <button
            key={time}
            className="relative py-3 px-4 text-sm rounded-lg border-2 border-orange-500 bg-background hover:bg-orange-50 dark:hover:bg-orange-950/20 transition-colors"
          >
            {time}
            <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              £48
            </span>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-border space-y-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 text-muted-foreground">
            <span>2 items</span>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>60 mins</span>
            </div>
          </div>
          <span className="text-2xl font-bold">£32.00</span>
        </div>
        
        <Button className="w-full bg-muted hover:bg-muted/80 text-foreground" size="lg">
          Continue
        </Button>
      </div>
    </div>
  );
};
