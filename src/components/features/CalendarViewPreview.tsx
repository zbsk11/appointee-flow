import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const CalendarViewPreview = () => {
  const events = [
    { time: "09:30", customer: "Emily Marti...", service: "Pedicure", price: "£48", color: "bg-purple-200 border-purple-400" },
    { time: "11:00", customer: "Emily Marti...", service: "Classic Manicure", price: "£20", color: "bg-amber-200 border-amber-400" },
  ];

  return (
    <div className="bg-background p-4 flex flex-col rounded-lg border border-border h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-foreground" />
          <span className="text-sm font-semibold text-foreground">Calendar</span>
          <Badge variant="secondary" className="text-[8px] px-1.5 py-0">LIVE</Badge>
        </div>
        <span className="text-xs text-muted-foreground">Nov 10 - 16, 2025</span>
      </div>

      {/* Week view header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Mon 10', 'Tue 11', 'Wed 12', 'Thu 13', 'Fri 14', 'Sat 15', 'Sun 16'].map((day, i) => (
          <div key={i} className="text-center">
            <div className="text-[9px] text-muted-foreground mb-1">{day.split(' ')[0]}</div>
            <div className="text-xs font-semibold text-foreground">{day.split(' ')[1]}</div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mb-3 text-[8px] text-muted-foreground pb-2 border-b border-border">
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

      {/* Events */}
      <div className="space-y-2 flex-1 overflow-hidden">
        {events.map((event, i) => (
          <div key={i} className={`${event.color} border-2 rounded-lg p-2`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-semibold">EM {event.customer}</span>
              <span className="text-[9px] font-bold">{event.price}</span>
            </div>
            <div className="text-[8px] text-muted-foreground mb-1">SERVICE</div>
            <div className="text-[9px] font-medium">{event.service}</div>
            <div className="text-[8px] text-muted-foreground mt-1">⏰ {event.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
