import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const CalendarPreview = () => {
  const days = ["Mon", "Tue", "Wed"];
  const timeSlots = [
    { time: "10:30", booked: false },
    { time: "10:45", booked: false },
    { time: "10:45", booked: false },
    { time: "12:15", booked: false },
    { time: "13:10", booked: false },
    { time: "10:35", booked: false },
    { time: "10:30", booked: false },
    { time: "10:45", price: "£48", booked: true },
    { time: "14:45", booked: false },
    { time: "10:35", price: "148", booked: true },
    { time: "13:10", booked: false },
    { time: "14:45", booked: false },
  ];

  return (
    <div className="bg-background border border-border rounded-lg p-6 shadow-sm">
      {/* Day tabs */}
      <div className="flex gap-2 mb-6">
        {days.map((day, index) => (
          <button
            key={day}
            className={cn(
              "flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors",
              index === 0
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Time slots grid */}
      <div className="grid grid-cols-3 gap-3">
        {timeSlots.map((slot, index) => (
          <button
            key={index}
            className={cn(
              "py-3 px-2 text-sm rounded-md transition-all",
              slot.booked && slot.price
                ? "border-2 border-primary text-primary font-medium"
                : slot.booked
                ? "border-2 border-orange-400 text-orange-600 font-medium"
                : "border border-border hover:border-primary/50 text-foreground"
            )}
          >
            {slot.price || slot.time}
          </button>
        ))}
      </div>
    </div>
  );
};
