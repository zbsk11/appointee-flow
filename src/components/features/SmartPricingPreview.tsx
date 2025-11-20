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

  const allTimes = [
    "14:00", "14:15", "14:30",
    "14:45", "15:00", "15:15",
    "15:30", "15:45", "16:00",
    "16:15", "16:30", "16:45"
  ];
  
  const pricedTimes = ["15:00", "15:15", "15:30"];

  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-1 md:p-4 h-[280px] md:h-[480px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-1.5 md:mb-3">
        <h3 className="text-[8px] md:text-base font-bold truncate">Select Time</h3>
        <div className="flex items-center gap-0.5 md:gap-1">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={cn(
                "w-3 h-3 md:w-6 md:h-6 rounded-full flex items-center justify-center text-[6px] md:text-[10px] font-medium flex-shrink-0",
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
      <div className="flex items-center justify-center gap-1 md:gap-2 mb-1.5 md:mb-3">
        <Button variant="ghost" size="icon" className="h-3 w-3 md:h-6 md:w-6">
          <ChevronLeft className="h-2 w-2 md:h-3 md:w-3" />
        </Button>
        <h3 className="text-[7px] md:text-xs font-medium text-muted-foreground whitespace-nowrap">November 2025</h3>
        <Button variant="ghost" size="icon" className="h-3 w-3 md:h-6 md:w-6">
          <ChevronRight className="h-2 w-2 md:h-3 md:w-3" />
        </Button>
      </div>

      {/* Calendar dates */}
      <div className="flex items-center justify-center gap-1 md:gap-1.5 mb-2 md:mb-4">
        {days.map((day) => (
          <button
            key={day.date}
            className={cn(
              "flex flex-col items-center justify-center rounded-lg p-0.5 md:p-1.5 min-w-[20px] md:min-w-[36px]",
              day.selected
                ? "bg-foreground text-background"
                : "bg-muted/50 text-muted-foreground"
            )}
          >
            <span className="text-[7px] md:text-sm font-semibold">{day.date}</span>
            <span className="text-[5px] md:text-[8px]">{day.day}</span>
          </button>
        ))}
      </div>

      {/* Time slots */}
      <div className="grid grid-cols-3 gap-1 md:gap-2 flex-1 overflow-y-auto">
        {allTimes.map((time) => {
          const isPriced = pricedTimes.includes(time);
          return (
            <button
              key={time}
              className={cn(
                "py-1 px-1 md:py-2 md:px-2 text-[7px] md:text-xs rounded-lg transition-colors whitespace-nowrap relative",
                isPriced
                  ? "border-2 border-orange-500 bg-background"
                  : "border border-border bg-background"
              )}
            >
              {time}
              {isPriced && (
                <span className="absolute -top-1 -right-1 md:-top-1.5 md:-right-1.5 bg-orange-500 text-white text-[5px] md:text-[8px] font-bold px-0.5 md:px-1.5 py-0 md:py-0.5 rounded-full whitespace-nowrap">
                  £48
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="pt-1.5 md:pt-3 border-t border-border mt-1.5 md:mt-3">
        <div className="flex items-center justify-between text-[7px] md:text-xs mb-1 md:mb-2">
          <span className="text-muted-foreground truncate">2 items • 60 mins</span>
          <span className="text-[10px] md:text-lg font-bold ml-1 md:ml-2 flex-shrink-0">£32.00</span>
        </div>
        
        <Button className="w-full bg-muted hover:bg-muted/80 text-foreground text-[7px] md:text-xs h-5 md:h-8">
          Continue
        </Button>
      </div>
    </div>
  );
};
