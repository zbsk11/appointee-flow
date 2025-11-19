import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const CalendarViewPreview = () => {
  const events = [
    { time: "09:00", customer: "Emily Martinez", service: "Pedicure", price: "£48", color: "bg-purple-200/40 border-purple-400/60", slot: 0 },
    { time: "09:30", customer: "Sarah Johnson", service: "Hair Cut", price: "£35", color: "bg-amber-200/40 border-amber-400/60", slot: 1 },
    { time: "11:00", customer: "Emily Martinez", service: "Classic Manicure", price: "£20", color: "bg-amber-200/40 border-amber-400/60", slot: 3 },
    { time: "13:30", customer: "Lisa Brown", service: "Hair Color", price: "£85", color: "bg-purple-200/40 border-purple-400/60", slot: 7 },
    { time: "15:00", customer: "Anna Smith", service: "Facial Treatment", price: "£60", color: "bg-green-200/40 border-green-400/60", slot: 10 },
  ];

  const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

  return (
    <div className="bg-background p-3 md:p-4 h-full flex flex-col rounded-lg border border-border overflow-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-foreground" />
          <span className="text-sm font-semibold text-foreground">Calendar</span>
          <Badge variant="secondary" className="text-[8px] px-1.5 py-0">LIVE</Badge>
        </div>
        <span className="text-[10px] md:text-xs text-muted-foreground">Nov 10 - 16, 2025</span>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mb-3 text-[8px] text-muted-foreground pb-2 border-b border-border flex-shrink-0 flex-wrap">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>Deposit Paid</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
          <span>Pending</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-purple-500"></div>
          <span>Confirmed</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex gap-2 flex-1 min-h-0 overflow-auto">
        {/* Time slots */}
        <div className="flex flex-col gap-1 flex-shrink-0">
          {timeSlots.map((time, i) => (
            <div key={i} className="h-12 flex items-center">
              <span className="text-[9px] md:text-[10px] text-muted-foreground">{time}</span>
            </div>
          ))}
        </div>

        {/* Events area */}
        <div className="flex-1 relative min-w-0">
          <div className="space-y-1">
            {timeSlots.map((time, i) => (
              <div key={i} className="h-12 border-b border-border/30" />
            ))}
          </div>
          
          {/* Positioned events */}
          <div className="absolute inset-0">
            {events.map((event, i) => (
              <div 
                key={i} 
                className={`${event.color} border-2 rounded-lg p-1.5 md:p-2 absolute left-0 right-0`}
                style={{ top: `${event.slot * 3}rem`, height: '2.75rem' }}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[8px] md:text-[9px] font-semibold truncate">{event.customer}</span>
                  <span className="text-[8px] md:text-[9px] font-bold flex-shrink-0 ml-1">{event.price}</span>
                </div>
                <div className="text-[8px] md:text-[9px] font-medium truncate">{event.service}</div>
                <div className="text-[7px] md:text-[8px] text-muted-foreground">{event.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
