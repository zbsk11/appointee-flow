import { useState, useEffect } from "react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addDays, subDays, startOfMonth, endOfMonth, eachWeekOfInterval, addMonths, subMonths, addWeeks, subWeeks, isToday, isSameMonth, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, Check, Edit } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import QuickBookingDialog from "@/components/portal/QuickBookingDialog";
import { toast } from "sonner";
import { getBusinessAppointments, approveAppointment, rescheduleAppointment, getUserBusiness } from "@/lib/portal-queries";

type ViewType = "day" | "week" | "month";

interface Appointment {
  id: string;
  customer_id: string;
  service_id: string;
  start_at: string;
  end_at: string;
  status: string;
  total_price: number;
  customers: {
    full_name: string;
    email: string;
    phone: string | null;
  };
  services: {
    name: string;
    duration_min: number;
  };
  payments?: Array<{
    status: string;
    kind: string;
  }>;
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>("week");
  const [selectedBooking, setSelectedBooking] = useState<Appointment | null>(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingDate, setBookingDate] = useState<Date>(new Date());
  const [bookingTime, setBookingTime] = useState<string>("09:00");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [businessId, setBusinessId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleTime, setRescheduleTime] = useState("");

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const { business } = await getUserBusiness();
      setBusinessId(business.id);
      const data = await getBusinessAppointments(business.id, 100);
      setAppointments(data as Appointment[]);
    } catch (error) {
      console.error("Error loading appointments:", error);
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = Array.from({ length: 20 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8; // Start at 8 AM
    const minute = i % 2 === 0 ? "00" : "30";
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  });

  const getBookingsForDay = (date: Date) => {
    return appointments.filter(appointment => 
      isSameDay(parseISO(appointment.start_at), date)
    );
  };

  const getBookingsForTimeSlot = (date: Date, time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    const slotStart = new Date(date);
    slotStart.setHours(hour, minute, 0, 0);
    
    return appointments.filter(appointment => {
      const bookingStart = parseISO(appointment.start_at);
      const bookingEnd = parseISO(appointment.end_at);
      return isSameDay(bookingStart, date) && 
             bookingStart <= slotStart && 
             bookingEnd > slotStart;
    });
  };

  const getStatusColor = (appointment: Appointment) => {
    const hasFullPayment = appointment.payments?.some(p => p.status === 'succeeded' && p.kind === 'full');
    const hasDepositPayment = appointment.payments?.some(p => p.status === 'succeeded' && p.kind === 'deposit');
    
    if (hasFullPayment) return "bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900 dark:to-emerald-800 text-emerald-900 dark:text-emerald-100 border-emerald-300 dark:border-emerald-700";
    if (hasDepositPayment) return "bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 text-blue-900 dark:text-blue-100 border-blue-300 dark:border-blue-700";
    if (appointment.status === "pending") return "bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800 text-amber-900 dark:text-amber-100 border-amber-400 dark:border-amber-600";
    if (appointment.status === "confirmed") return "bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800 text-purple-900 dark:text-purple-100 border-purple-300 dark:border-purple-700";
    return "bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600";
  };

  const getStatusBorderStyle = (appointment: Appointment) => {
    if (appointment.status === "pending") return "border-2 border-amber-400 dark:border-amber-600 shadow-md";
    return "border border-current";
  };

  const getStatusLabel = (appointment: Appointment) => {
    const hasFullPayment = appointment.payments?.some(p => p.status === 'succeeded' && p.kind === 'full');
    const hasDepositPayment = appointment.payments?.some(p => p.status === 'succeeded' && p.kind === 'deposit');
    
    if (hasFullPayment) return "Paid in Full";
    if (hasDepositPayment) return "Deposit Paid";
    if (appointment.status === "pending") return "Pending";
    if (appointment.status === "confirmed") return "Confirmed";
    return appointment.status;
  };

  const getDurationInSlots = (appointment: Appointment) => {
    const start = parseISO(appointment.start_at);
    const end = parseISO(appointment.end_at);
    const durationMinutes = (end.getTime() - start.getTime()) / 60000;
    return Math.ceil(durationMinutes / 30); // 30-min slots
  };

  const handleApprove = async (appointmentId: string) => {
    try {
      await approveAppointment(appointmentId);
      await loadAppointments();
      toast.success("Booking approved successfully");
      setShowBookingDetails(false);
    } catch (error) {
      console.error("Error approving appointment:", error);
      toast.error("Failed to approve booking");
    }
  };

  const handleReschedule = async () => {
    if (!selectedBooking || !rescheduleTime) return;

    try {
      const appointmentDate = parseISO(selectedBooking.start_at);
      const [hours, minutes] = rescheduleTime.split(':').map(Number);
      
      const newStart = new Date(appointmentDate);
      newStart.setHours(hours, minutes, 0, 0);
      
      const duration = selectedBooking.services.duration_min;
      const newEnd = new Date(newStart);
      newEnd.setMinutes(newEnd.getMinutes() + duration);

      await rescheduleAppointment(
        selectedBooking.id,
        newStart.toISOString(),
        newEnd.toISOString(),
        businessId
      );

      await loadAppointments();
      toast.success("Booking rescheduled and customer notified");
      setShowReschedule(false);
      setShowBookingDetails(false);
    } catch (error) {
      console.error("Error rescheduling appointment:", error);
      toast.error("Failed to reschedule booking");
    }
  };

  const handleTimeSlotClick = (date: Date, time: string) => {
    const bookings = getBookingsForTimeSlot(date, time);
    if (bookings.length > 0) {
      setSelectedBooking(bookings[0]);
      setShowBookingDetails(true);
    } else {
      handleCreateBooking(date, time);
    }
  };

  const handleCreateBooking = (date: Date, time?: string) => {
    setBookingDate(date);
    if (time) setBookingTime(time);
    setShowBookingDialog(true);
    toast.success("Opening booking dialog...");
  };

  const renderDayView = () => {
    if (loading) return <div className="text-center py-8">Loading appointments...</div>;
    
    return (
      <div className="space-y-2">
        {timeSlots.map((time) => {
          const bookings = getBookingsForTimeSlot(currentDate, time);
          const hasBooking = bookings.length > 0;
          const booking = bookings[0];
          
          return (
            <div
              key={time}
              className={cn(
                "flex items-center p-4 rounded-lg border transition-colors cursor-pointer",
                hasBooking ? "border-primary/20 bg-primary/5 hover:bg-primary/10" : "border-muted hover:bg-muted/50"
              )}
              onClick={() => handleTimeSlotClick(currentDate, time)}
            >
              <div className="w-20 text-sm text-muted-foreground font-medium">
                {time}
              </div>
              {hasBooking ? (
                <div className="flex-1 flex items-center justify-between gap-3">
                  <div 
                    className={cn(
                      "flex-1 p-4 rounded-xl shadow-sm transition-all hover:shadow-lg hover:scale-[1.02] group relative",
                      getStatusColor(booking),
                      getStatusBorderStyle(booking)
                    )}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-bold text-base mb-0.5">{booking.services.name}</div>
                        <div className="text-sm font-medium opacity-80">{booking.customers.full_name}</div>
                      </div>
                      <Badge variant="outline" className="font-semibold border-current">
                        {getStatusLabel(booking)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-medium opacity-75">
                      <Clock className="w-3 h-3" />
                      {format(parseISO(booking.start_at), "HH:mm")} - {format(parseISO(booking.end_at), "HH:mm")} ({booking.services.duration_min}min)
                    </div>
                    {/* Hover tooltip */}
                    <div className="absolute left-0 top-full mt-2 hidden group-hover:block z-[100] bg-popover text-popover-foreground border rounded-lg shadow-xl p-3 min-w-[200px]">
                      <div className="text-xs space-y-1">
                        <div><span className="font-semibold">Email:</span> {booking.customers.email}</div>
                        {booking.customers.phone && <div><span className="font-semibold">Phone:</span> {booking.customers.phone}</div>}
                        <div><span className="font-semibold">Price:</span> £{booking.total_price}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 text-sm text-muted-foreground flex items-center">
                  <Plus className="w-4 h-4 mr-2" />
                  Available - Click to book
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    if (loading) return <div className="text-center py-8">Loading appointments...</div>;

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return (
      <div className="space-y-4">
        {/* Week header */}
        <div className="grid grid-cols-8 gap-2">
          <div className="w-16"></div>
          {weekDays.map((day) => (
            <div key={day.toISOString()} className="text-center px-2">
              <div className="text-xs text-muted-foreground mb-1">
                {format(day, "EEE")}
              </div>
              <div className={cn(
                "text-lg font-semibold",
                isToday(day) && "text-primary"
              )}>
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>

        {/* Time slots */}
        <div className="space-y-0 max-h-[600px] overflow-y-auto relative">
          {timeSlots.map((time, slotIndex) => (
            <div key={time} className="grid grid-cols-8 gap-2 items-start relative" style={{ minHeight: '64px' }}>
              <div className="w-16 text-xs text-muted-foreground font-medium text-right pr-2 pt-1">
                {time}
              </div>
              {weekDays.map((day) => {
                const bookings = getBookingsForTimeSlot(day, time);
                const hasBooking = bookings.length > 0;
                const booking = bookings[0];
                
                // Check if this slot is the start of the booking
                const isBookingStart = hasBooking && format(parseISO(booking.start_at), "HH:mm") === time;
                const durationSlots = hasBooking ? getDurationInSlots(booking) : 1;
                
                return (
                  <div
                    key={`${day.toISOString()}-${time}`}
                    className="relative"
                    style={{ minHeight: '64px' }}
                  >
                    {isBookingStart ? (
                      <div
                        className={cn(
                          "absolute inset-0 rounded-xl cursor-pointer transition-all flex flex-col items-start justify-center p-2 text-[10px] font-medium group",
                          getStatusColor(booking), 
                          getStatusBorderStyle(booking), 
                          "shadow-sm hover:shadow-lg hover:scale-[1.02] z-10"
                        )}
                        style={{ 
                          height: `${durationSlots * 64}px`,
                          zIndex: 10
                        }}
                        onClick={() => handleTimeSlotClick(day, time)}
                      >
                        <div className="font-bold truncate w-full leading-tight mb-0.5">{booking.services.name}</div>
                        <div className="truncate w-full opacity-80 text-[9px]">{booking.customers.full_name}</div>
                        <div className="text-[8px] opacity-70 mt-0.5">
                          {format(parseISO(booking.start_at), "HH:mm")} ({booking.services.duration_min}min)
                        </div>
                        {/* Hover tooltip */}
                        <div className="absolute left-0 top-full mt-2 hidden group-hover:block z-[100] bg-popover text-popover-foreground border rounded-lg shadow-xl p-2 min-w-[150px]">
                          <div className="text-[10px] space-y-0.5">
                            <div className="font-bold">{booking.services.name}</div>
                            <div>{booking.customers.full_name}</div>
                            <div className="text-muted-foreground">{booking.customers.email}</div>
                            <div className="font-semibold mt-1">£{booking.total_price} • {getStatusLabel(booking)}</div>
                          </div>
                        </div>
                      </div>
                    ) : !hasBooking ? (
                      <div
                        className="absolute inset-0 hover:bg-muted/50 border border-transparent hover:border-muted rounded-xl cursor-pointer transition-all"
                        onClick={() => handleTimeSlotClick(day, time)}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    if (loading) return <div className="text-center py-8">Loading appointments...</div>;

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const weeks = eachWeekOfInterval(
      { start: monthStart, end: monthEnd },
      { weekStartsOn: 1 }
    );

    return (
      <div className="space-y-2">
        {/* Month header */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div key={day} className="text-sm font-semibold text-muted-foreground text-center py-2">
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
            <div key={weekStart.toISOString()} className="grid grid-cols-7 gap-2">
              {weekDays.map((day) => {
                const dayBookings = getBookingsForDay(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "p-3 rounded-lg cursor-pointer transition-all min-h-[110px] border",
                      isCurrentMonth ? "hover:bg-muted/50 border-border hover:shadow-sm" : "opacity-40 border-transparent",
                      isToday(day) && "bg-primary/10 border-primary/30 shadow-sm"
                    )}
                    onClick={() => handleCreateBooking(day)}
                  >
                    <div className={cn(
                      "text-sm font-semibold mb-2",
                      isToday(day) && "text-primary"
                    )}>
                      {format(day, "d")}
                    </div>
                    <div className="space-y-1.5">
                      {dayBookings.slice(0, 3).map((booking) => (
                        <div
                          key={booking.id}
                          className={cn(
                            "text-[10px] px-2 py-1.5 rounded-lg shadow-sm font-medium transition-all hover:shadow-md hover:scale-105 cursor-pointer relative group",
                            getStatusColor(booking),
                            getStatusBorderStyle(booking)
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBooking(booking);
                            setShowBookingDetails(true);
                          }}
                        >
                          <div className="font-bold leading-tight">{booking.services.name}</div>
                          <div className="opacity-80 text-[9px] mt-0.5">
                            {format(parseISO(booking.start_at), "HH:mm")} • {booking.customers.full_name.split(' ')[0]}
                          </div>
                          {/* Hover tooltip */}
                          <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-[100] bg-popover text-popover-foreground border rounded-lg shadow-xl p-2 min-w-[180px]">
                            <div className="text-[10px] space-y-0.5">
                              <div className="font-bold">{booking.services.name}</div>
                              <div>{booking.customers.full_name}</div>
                              <div className="text-muted-foreground">{booking.customers.email}</div>
                              <div className="font-semibold mt-1">£{booking.total_price} • {getStatusLabel(booking)}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {dayBookings.length > 3 && (
                        <div className="text-[10px] text-muted-foreground font-medium px-2">
                          +{dayBookings.length - 3} more
                        </div>
                      )}
                    </div>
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
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-muted-foreground">Manage your bookings and availability</p>
        </div>
        <Button onClick={() => handleCreateBooking(new Date())}>
          <Plus className="w-4 h-4 mr-2" />
          New Booking
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-primary" />
                <span className="font-semibold">{getDateRangeText()}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date())}
              >
                Today
              </Button>
            </div>

            <div className="flex items-center space-x-4">
              {/* View Toggle */}
              <div className="flex space-x-1">
                {(["day", "week", "month"] as ViewType[]).map((viewType) => (
                  <Button
                    key={viewType}
                    variant={view === viewType ? "default" : "outline"}
                    size="sm"
                    onClick={() => setView(viewType)}
                  >
                    {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
                  </Button>
                ))}
              </div>

              {/* Navigation */}
              <div className="flex items-center space-x-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateDate("prev")}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateDate("next")}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Status Legend */}
          <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t">
            <span className="text-sm font-medium text-muted-foreground mr-2">Legend:</span>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-emerald-100 to-emerald-200 border border-emerald-300"></div>
              <span className="text-xs font-medium">Paid in Full</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-100 to-blue-200 border border-blue-300"></div>
              <span className="text-xs font-medium">Deposit Paid</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-amber-100 to-amber-200 border-2 border-amber-400"></div>
              <span className="text-xs font-medium">Pending</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-purple-100 to-purple-200 border border-purple-300"></div>
              <span className="text-xs font-medium">Confirmed (Unpaid)</span>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {view === "day" && renderDayView()}
          {view === "week" && renderWeekView()}
          {view === "month" && renderMonthView()}
        </CardContent>
      </Card>

      {/* Booking Details Dialog */}
      <Dialog open={showBookingDetails} onOpenChange={setShowBookingDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar className="w-14 h-14 ring-2 ring-primary/20">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-lg">
                      {selectedBooking.customers.full_name.split(' ').map((n: string) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg">{selectedBooking.customers.full_name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedBooking.customers.email}</p>
                    {selectedBooking.customers.phone && (
                      <p className="text-sm text-muted-foreground">{selectedBooking.customers.phone}</p>
                    )}
                  </div>
                </div>
                <Badge className="font-semibold" variant={
                  selectedBooking.payments?.some(p => p.status === 'succeeded') ? "default" : 
                  selectedBooking.status === "confirmed" ? "secondary" : "outline"
                }>
                  {getStatusLabel(selectedBooking)}
                </Badge>
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground text-xs">Service</Label>
                  <p className="font-semibold text-lg">{selectedBooking.services.name}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground text-xs">Date & Time</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4 text-primary" />
                      <div>
                        <p className="font-medium text-sm">
                          {format(parseISO(selectedBooking.start_at), "EEEE, MMM d")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(parseISO(selectedBooking.start_at), "h:mm a")} - {format(parseISO(selectedBooking.end_at), "h:mm a")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-xs">Duration & Price</Label>
                    <p className="font-medium text-sm mt-1">{selectedBooking.services.duration_min} minutes</p>
                    <p className="font-bold text-lg text-primary">£{selectedBooking.total_price}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex gap-2">
                {selectedBooking.status === 'pending' && (
                  <>
                    <Button 
                      onClick={() => handleApprove(selectedBooking.id)}
                      className="flex-1"
                      variant="default"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Approve Booking
                    </Button>
                    <Button 
                      onClick={() => {
                        setRescheduleTime(format(parseISO(selectedBooking.start_at), "HH:mm"));
                        setShowReschedule(true);
                      }}
                      className="flex-1"
                      variant="outline"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Reschedule
                    </Button>
                  </>
                )}
                {selectedBooking.status !== 'pending' && (
                  <Button variant="outline" className="flex-1">
                    View Full Details
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={showReschedule} onOpenChange={setShowReschedule}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule Booking</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Current Time</Label>
                <p className="text-sm text-muted-foreground">
                  {format(parseISO(selectedBooking.start_at), "EEEE, MMMM d 'at' h:mm a")}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-time">New Time (same day only)</Label>
                <Input
                  id="new-time"
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full"
                />
              </div>

              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  The customer will receive an automatic email notification about the rescheduled time.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowReschedule(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleReschedule}
                  disabled={!rescheduleTime}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Confirm Reschedule
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Quick Booking Dialog */}
      <QuickBookingDialog
        open={showBookingDialog}
        onOpenChange={setShowBookingDialog}
        initialDate={bookingDate}
        initialTime={bookingTime}
      />
    </div>
  );
}