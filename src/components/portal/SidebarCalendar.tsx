import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachWeekOfInterval, eachDayOfInterval, endOfWeek, isSameMonth, isToday, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Hardcoded bookings for visualization
const mockBookings = [
  {
    id: "1",
    startTime: new Date(2024, 11, 27, 10, 0),
    color: "bg-blue-500"
  },
  {
    id: "2", 
    startTime: new Date(2024, 11, 27, 14, 30),
    color: "bg-yellow-500"
  },
  {
    id: "3",
    startTime: new Date(2024, 11, 28, 11, 0),
    color: "bg-green-500"
  },
  {
    id: "4",
    startTime: new Date(2024, 11, 29, 15, 0),
    color: "bg-purple-500"
  }
];

interface SidebarCalendarProps {
  onDateSelect?: (date: Date) => void;
}

export default function SidebarCalendar({ onDateSelect }: SidebarCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getBookingsForDay = (date: Date) => {
    return mockBookings.filter(booking => 
      booking.startTime.getDate() === date.getDate() &&
      booking.startTime.getMonth() === date.getMonth() &&
      booking.startTime.getFullYear() === date.getFullYear()
    );
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const weeks = eachWeekOfInterval(
      { start: monthStart, end: monthEnd },
      { weekStartsOn: 1 }
    );

    return (
      <div className="space-y-0.5">
        {/* Month header */}
        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
            <div key={index} className="text-[10px] text-muted-foreground text-center py-0.5 font-medium">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        {weeks.map((weekStart) => {
          const weekDays = eachDayOfInterval({
            start: weekStart,
            end: endOfWeek(weekStart, { weekStartsOn: 1 })
          });

          return (
            <div key={weekStart.toISOString()} className="grid grid-cols-7 gap-0.5">
              {weekDays.map((day) => {
                const dayBookings = getBookingsForDay(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "p-0.5 rounded cursor-pointer transition-colors min-h-[20px] text-center relative",
                      isCurrentMonth ? "hover:bg-muted/50" : "opacity-30",
                      isToday(day) && "bg-primary/10 border border-primary/20"
                    )}
                    onClick={() => onDateSelect?.(day)}
                  >
                    <div className={cn(
                      "text-[10px] font-medium",
                      isToday(day) && "text-primary font-bold"
                    )}>
                      {format(day, "d")}
                    </div>
                    {dayBookings.length > 0 && (
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                        <div className="w-1 h-1 rounded-full bg-primary"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-card border border-card-border rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-2 border-b border-border">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="h-5 w-5 p-0"
          >
            <ChevronLeft className="w-3 h-3" />
          </Button>
          <div className="text-xs font-medium text-center flex-1 px-1">
            {format(currentDate, "MMM yyyy")}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="h-5 w-5 p-0"
          >
            <ChevronRight className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Calendar Content */}
      <div className="p-2">
        {renderMonthView()}
      </div>
    </div>
  );
}