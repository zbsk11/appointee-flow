import { useState } from "react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addDays, subDays, startOfMonth, endOfMonth, eachWeekOfInterval, addMonths, subMonths, addWeeks, subWeeks, isToday, isSameMonth } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, Eye } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type ViewType = "day" | "week" | "month";

// Hardcoded bookings for visualization
const mockBookings = [
  {
    id: "1",
    customerName: "Sarah Johnson",
    serviceName: "Hair Cut & Style",
    startTime: new Date(2024, 11, 27, 10, 0), // Dec 27, 2024 10:00 AM
    endTime: new Date(2024, 11, 27, 11, 0),
    price: 45,
    status: "confirmed" as const,
    color: "bg-blue-500"
  },
  {
    id: "2", 
    customerName: "Mike Chen",
    serviceName: "Beard Trim",
    startTime: new Date(2024, 11, 27, 14, 30), // Dec 27, 2024 2:30 PM
    endTime: new Date(2024, 11, 27, 15, 0),
    price: 15,
    status: "pending" as const,
    color: "bg-yellow-500"
  },
  {
    id: "3",
    customerName: "Emma Wilson", 
    serviceName: "Full Color",
    startTime: new Date(2024, 11, 28, 11, 0), // Dec 28, 2024 11:00 AM
    endTime: new Date(2024, 11, 28, 13, 0),
    price: 85,
    status: "confirmed" as const,
    color: "bg-green-500"
  },
  {
    id: "4",
    customerName: "James Brown",
    serviceName: "Men's Cut", 
    startTime: new Date(2024, 11, 29, 15, 0), // Dec 29, 2024 3:00 PM
    endTime: new Date(2024, 11, 29, 15, 45),
    price: 25,
    status: "confirmed" as const,
    color: "bg-purple-500"
  }
];

interface CalendarSidebarProps {
  onCreateBooking?: (date: Date, time?: string) => void;
}

export default function CalendarSidebar({ onCreateBooking }: CalendarSidebarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>("month");
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);

  const timeSlots = Array.from({ length: 20 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8; // Start at 8 AM
    const minute = i % 2 === 0 ? "00" : "30";
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  });

  const getBookingsForDay = (date: Date) => {
    return mockBookings.filter(booking => 
      isSameDay(booking.startTime, date)
    );
  };

  const getBookingsForTimeSlot = (date: Date, time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    const slotStart = new Date(date);
    slotStart.setHours(hour, minute, 0, 0);
    
    return mockBookings.filter(booking => {
      const bookingStart = booking.startTime;
      const bookingEnd = booking.endTime;
      return isSameDay(bookingStart, date) && 
             bookingStart <= slotStart && 
             bookingEnd > slotStart;
    });
  };

  const handleTimeSlotClick = (date: Date, time: string) => {
    const bookings = getBookingsForTimeSlot(date, time);
    if (bookings.length > 0) {
      setSelectedBooking(bookings[0]);
      setShowBookingDetails(true);
    } else {
      onCreateBooking?.(date, time);
    }
  };

  const renderDayView = () => {
    const dayBookings = getBookingsForDay(currentDate);
    
    return (
      <div className="space-y-1">
        {timeSlots.map((time) => {
          const bookings = getBookingsForTimeSlot(currentDate, time);
          const hasBooking = bookings.length > 0;
          const booking = bookings[0];
          
          return (
            <div
              key={time}
              className={cn(
                "flex items-center p-2 rounded-lg border transition-colors cursor-pointer",
                hasBooking ? "border-primary/20 bg-primary/5" : "border-muted hover:bg-muted/50"
              )}
              onClick={() => handleTimeSlotClick(currentDate, time)}
            >
              <div className="w-12 text-xs text-muted-foreground font-mono">
                {time}
              </div>
              {hasBooking ? (
                <div className={cn("flex-1 p-2 rounded text-white text-xs", booking.color)}>
                  <div className="font-medium">{booking.customerName}</div>
                  <div className="opacity-90">{booking.serviceName}</div>
                </div>
              ) : (
                <div className="flex-1 text-xs text-muted-foreground flex items-center">
                  <Plus className="w-3 h-3 mr-1" />
                  Available
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return (
      <div className="space-y-1">
        {/* Week header */}
        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {weekDays.map((day) => (
            <div key={day.toISOString()} className="text-center">
              <div className="text-[10px] text-muted-foreground">
                {format(day, "EEE")}
              </div>
              <div className={cn(
                "text-xs font-medium",
                isToday(day) && "text-primary font-bold"
              )}>
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>

        {/* Simplified time slots */}
        <div className="space-y-0.5 max-h-[200px] overflow-y-auto">
          {timeSlots.slice(0, 10).map((time) => (
            <div key={time} className="flex items-center space-x-1">
              <div className="w-8 text-[10px] text-muted-foreground font-mono">
                {time}
              </div>
              <div className="flex-1 grid grid-cols-7 gap-0.5">
                {weekDays.map((day) => {
                  const bookings = getBookingsForTimeSlot(day, time);
                  const hasBooking = bookings.length > 0;
                  const booking = bookings[0];
                  
                  return (
                    <div
                      key={`${day.toISOString()}-${time}`}
                      className={cn(
                        "h-4 rounded cursor-pointer transition-colors text-xs flex items-center justify-center",
                        hasBooking 
                          ? cn(booking.color, "text-white") 
                          : "hover:bg-muted/50 border border-transparent hover:border-muted"
                      )}
                      onClick={() => handleTimeSlotClick(day, time)}
                    >
                      {hasBooking ? "•" : ""}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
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
            <div key={index} className="text-[10px] text-muted-foreground text-center py-0.5">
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
                      "p-0.5 rounded cursor-pointer transition-colors min-h-[24px] text-center",
                      isCurrentMonth ? "hover:bg-muted/50" : "opacity-50",
                      isToday(day) && "bg-primary/10 border border-primary/20"
                    )}
                    onClick={() => onCreateBooking?.(day)}
                  >
                    <div className={cn(
                      "text-[10px] font-medium",
                      isToday(day) && "text-primary font-bold"
                    )}>
                      {format(day, "d")}
                    </div>
                    {dayBookings.length > 0 && (
                      <div className="flex justify-center space-x-0.5 mt-0.5">
                        {dayBookings.slice(0, 3).map((booking, idx) => (
                          <div
                            key={booking.id}
                            className={cn(
                              "w-1 h-1 rounded-full",
                              booking.color
                            )}
                          />
                        ))}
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

  const navigateDate = (direction: "prev" | "next") => {
    switch (view) {
      case "day":
        setCurrentDate(direction === "next" ? addDays(currentDate, 1) : subDays(currentDate, 1));
        break;
      case "week":
        setCurrentDate(direction === "next" ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
        break;
      case "month":
        setCurrentDate(direction === "next" ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
        break;
    }
  };

  const getDateRangeText = () => {
    switch (view) {
      case "day":
        return format(currentDate, "EEEE, MMMM d, yyyy");
      case "week":
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
        return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`;
      case "month":
        return format(currentDate, "MMMM yyyy");
    }
  };

  return (
    <>
      <div className="bg-card border border-card-border rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-3 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-1">
              <CalendarIcon className="w-3 h-3 text-primary" />
              <span className="font-medium text-xs">Calendar</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
              className="text-xs h-5 px-1"
            >
              Today
            </Button>
          </div>

          {/* View Toggle - Simplified */}
          <div className="flex space-x-1 mb-2">
            {(["week", "month"] as ViewType[]).map((viewType) => (
              <Button
                key={viewType}
                variant={view === viewType ? "default" : "ghost"}
                size="sm"
                onClick={() => setView(viewType)}
                className="text-xs h-5 px-2"
              >
                {viewType === "week" ? "W" : "M"}
              </Button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateDate("prev")}
              className="h-5 w-5 p-0"
            >
              <ChevronLeft className="w-3 h-3" />
            </Button>
            <div className="text-xs font-medium text-center flex-1 px-1">
              {getDateRangeText()}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateDate("next")}
              className="h-5 w-5 p-0"
            >
              <ChevronRight className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Calendar Content */}
        <div className="p-2">
          {view === "week" && renderWeekView()}
          {view === "month" && renderMonthView()}
        </div>
      </div>

      {/* Booking Details Dialog */}
      <Dialog open={showBookingDetails} onOpenChange={setShowBookingDetails}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {selectedBooking.customerName.split(' ').map((n: string) => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{selectedBooking.customerName}</h3>
                  <p className="text-sm text-muted-foreground">{selectedBooking.serviceName}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>
                    {format(selectedBooking.startTime, "EEEE, MMMM d")} at {format(selectedBooking.startTime, "h:mm a")} - {format(selectedBooking.endTime, "h:mm a")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Price:</span>
                  <span className="font-medium">£{selectedBooking.price}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant={selectedBooking.status === "confirmed" ? "default" : "secondary"}>
                    {selectedBooking.status}
                  </Badge>
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <Button variant="outline" className="flex-1">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
                <Button className="flex-1">
                  Edit Booking
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}