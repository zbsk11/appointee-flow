import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const SmartPricingPreview = () => {
  const days = [
    { date: 12, day: "Wed" },
    { date: 13, day: "Thu" },
    { date: 14, day: "Fri", selected: true },
    { date: 15, day: "Sat" },
    { date: 16, day: "Sun" },
  ];

  const normalTimes = ["14:15", "14:30", "14:45"];
  const pricedTimes = ["15:00", "15:15", "15:30"];

  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-4 aspect-square flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-bold truncate">Select Time</h3>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium flex-shrink-0",
                step === 3
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {step}
            </div>
          ))}
        </div>
      </div>

      {/* Month selector */}
      <div className="flex items-center justify-center gap-2 mb-3">
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <ChevronLeft className="h-3 w-3" />
        </Button>
        <h3 className="text-xs font-medium text-muted-foreground whitespace-nowrap">November 2025</h3>
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <ChevronRight className="h-3 w-3" />
        </Button>
      </div>

      {/* Calendar dates */}
      <div className="flex items-center justify-center gap-1.5 mb-4">
        {days.map((day) => (
          <button
            key={day.date}
            className={cn(
              "flex flex-col items-center justify-center rounded-lg p-1.5 min-w-[36px]",
              day.selected
                ? "bg-foreground text-background"
                : "bg-muted/50 text-muted-foreground"
            )}
          >
            <span className="text-sm font-semibold">{day.date}</span>
            <span className="text-[8px]">{day.day}</span>
          </button>
        ))}
      </div>

      {/* Time slots */}
      <div className="grid grid-cols-3 gap-2 flex-1">
        {normalTimes.map((time) => (
          <button
            key={time}
            className="py-2 px-2 text-xs rounded-lg border border-border bg-background transition-colors whitespace-nowrap"
          >
            {time}
          </button>
        ))}
        
        {pricedTimes.map((time) => (
          <button
            key={time}
            className="relative py-2 px-2 text-xs rounded-lg border-2 border-orange-500 bg-background transition-colors whitespace-nowrap"
          >
            {time}
            <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap">
              £48
            </span>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-border mt-3">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-muted-foreground truncate">2 items • 60 mins</span>
          <span className="text-lg font-bold ml-2 flex-shrink-0">£32.00</span>
        </div>
        
        <Button className="w-full bg-muted hover:bg-muted/80 text-foreground text-xs h-8">
          Continue
        </Button>
      </div>
    </div>
  );
};
