import { useState, useEffect, useRef } from "react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addDays, subDays, startOfMonth, endOfMonth, eachWeekOfInterval, addMonths, subMonths, addWeeks, subWeeks, addMinutes, isToday, isSameMonth, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, Check, Edit, RefreshCw, Radio, Eye, X, GripVertical } from "lucide-react";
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
import { CalendarLoadingSkeleton } from "@/components/portal/CalendarLoadingSkeleton";
import { toast } from "sonner";
import { getBusinessAppointments, approveAppointment, rescheduleAppointment, getUserBusiness, getBusinessOpeningHours } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";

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
  const [openingHours, setOpeningHours] = useState<Array<{ weekday: number; start_time: string; end_time: string }>>([]);
  const [draggedAppointment, setDraggedAppointment] = useState<Appointment | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<{ date: Date; time: string } | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Mobile touch handling with proper hold-to-drag
  const [touchStartPos, setTouchStartPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingTouch, setIsDraggingTouch] = useState(false);
  const touchHoldTimer = useRef<NodeJS.Timeout | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  
  // Reschedule popup state (for click-to-reschedule flow)
  const [showReschedulePopup, setShowReschedulePopup] = useState(false);
  const [reschedulePopupBooking, setReschedulePopupBooking] = useState<Appointment | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const weekScrollRef = useRef<HTMLDivElement>(null);
  const dayScrollRef = useRef<HTMLDivElement>(null);

  // Helpers for week overlay lines
  const slotHeight = 64; // px per 30-min slot in week view
  const parseHM = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const minutesFromGridStart = (t: string) => {
    const startMinutes = parseHM(timeSlots[0]);
    return parseHM(t) - startMinutes;
  };
  const weekdayDbFromDate = (date: Date) => {
    // Convert JS Sunday(0)..Saturday(6) to DB Monday(1)..Sunday(7)
    return ((date.getDay() + 6) % 7) + 1;
  };
  const getOpenCloseForDate = (date: Date) => {
    const w = weekdayDbFromDate(date);
    const dayHours = openingHours.filter(h => h.weekday === w);
    if (dayHours.length === 0) return null;
    const open = dayHours.reduce((min, h) => (h.start_time < min ? h.start_time : min), dayHours[0].start_time);
    const close = dayHours.reduce((max, h) => (h.end_time > max ? h.end_time : max), dayHours[0].end_time);
    return { open, close };
  };
  
  useEffect(() => {
    loadAppointments();
  }, []);

  // Update current time every minute for the time indicator
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);

  // Real-time updates for appointments
  useEffect(() => {
    if (!businessId) return;

    const channel = supabase
      .channel('calendar-appointments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `business_id=eq.${businessId}`
        },
        async () => {
          console.log('Real-time update: Appointment changed');
          await loadAppointments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [businessId]);
  
  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setShowReschedulePopup(false);
        setReschedulePopupBooking(null);
      }
    };
    
    if (showReschedulePopup) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showReschedulePopup]);

  const loadAppointments = async () => {
    try {
      const { business } = await getUserBusiness();
      setBusinessId(business.id);
      const [data, hours] = await Promise.all([
        getBusinessAppointments(business.id, 100),
        getBusinessOpeningHours(business.id)
      ]);
      setAppointments(data as Appointment[]);
      setOpeningHours(hours as Array<{ weekday: number; start_time: string; end_time: string }>);
    } catch (error) {
      console.error("Error loading appointments:", error);
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAppointments();
    toast.success("Calendar refreshed");
  };

  // Calculate dynamic time range based on opening hours
  const getTimeRange = () => {
    if (openingHours.length === 0) {
      return { startHour: 9, endHour: 18 }; // Default 9am-6pm
    }
    
    let earliestStart = 24;
    let latestEnd = 0;
    
    openingHours.forEach(h => {
      const startHour = parseInt(h.start_time.split(':')[0]);
      const endHour = parseInt(h.end_time.split(':')[0]);
      const endMinutes = parseInt(h.end_time.split(':')[1] || '0');
      
      if (startHour < earliestStart) earliestStart = startHour;
      // Round up end hour if there are minutes
      const adjustedEnd = endMinutes > 0 ? endHour + 1 : endHour;
      if (adjustedEnd > latestEnd) latestEnd = adjustedEnd;
    });
    
    // Add 1 hour buffer before and after
    return { 
      startHour: Math.max(0, earliestStart - 1), 
      endHour: Math.min(24, latestEnd + 1) 
    };
  };

  const { startHour, endHour } = getTimeRange();
  
  const timeSlots = Array.from({ length: (endHour - startHour) * 2 }, (_, i) => {
    const hour = startHour + Math.floor(i / 2);
    const minute = i % 2 === 0 ? "00" : "30";
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  });

  // Auto-scroll to center current time when calendar loads
  useEffect(() => {
    if (loading || openingHours.length === 0) return;
    
    const scrollToCurrentTime = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTimeInMinutes = currentHour * 60 + currentMinute;
      const gridStartMinutes = startHour * 60;
      const gridEndMinutes = endHour * 60;
      
      // Only scroll if current time is within the grid
      if (currentTimeInMinutes >= gridStartMinutes && currentTimeInMinutes <= gridEndMinutes) {
        const offsetFromStart = currentTimeInMinutes - gridStartMinutes;
        const topPosition = (offsetFromStart / 30) * 48; // 48px per 30-min slot
        
        const scrollContainer = view === 'week' ? weekScrollRef.current : dayScrollRef.current;
        if (scrollContainer) {
          const containerHeight = scrollContainer.clientHeight;
          // Center the current time in the viewport
          const scrollPosition = topPosition - (containerHeight / 2);
          scrollContainer.scrollTo({ top: Math.max(0, scrollPosition), behavior: 'smooth' });
        }
      }
    };
    
    // Small delay to ensure DOM is ready
    const timer = setTimeout(scrollToCurrentTime, 100);
    return () => clearTimeout(timer);
  }, [loading, openingHours, view, startHour, endHour]);

  const getBookingsForDay = (date: Date) => {
    return appointments.filter(appointment => 
      isSameDay(parseISO(appointment.start_at), date)
    );
  };

  const getBookingsForTimeSlot = (date: Date, time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    const slotStart = new Date(date);
    slotStart.setHours(hour, minute, 0, 0);
    const slotEnd = addMinutes(slotStart, 30);
    
    return appointments.filter(appointment => {
      const bookingStart = parseISO(appointment.start_at);
      const bookingEnd = parseISO(appointment.end_at);
      return isSameDay(bookingStart, date) &&
             slotStart < bookingEnd &&
             slotEnd > bookingStart;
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
    
    // If duration is unreasonably long (>12 hours), use service duration instead
    if (durationMinutes > 720) {
      console.warn('Appointment has invalid duration, using service duration', {
        id: appointment.id,
        calculatedMinutes: durationMinutes,
        serviceDuration: appointment.services.duration_min
      });
      return Math.ceil(appointment.services.duration_min / 30);
    }
    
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

    setIsRescheduling(true);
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
    } finally {
      setIsRescheduling(false);
    }
  };

  // Check if booking can be rescheduled (pending or confirmed, no payments)
  const canReschedule = (appointment: Appointment) => {
    // Check if there's a payment - if paid (full or deposit), cannot reschedule
    if (appointment.payments && appointment.payments.length > 0) {
      const hasSuccessfulPayment = appointment.payments.some(p => p.status === 'succeeded');
      if (hasSuccessfulPayment) return false;
    }
    
    const appointmentDate = parseISO(appointment.start_at);
    const now = new Date();
    const isPast = appointmentDate < now;
    
    // Pending bookings can always be rescheduled (even in past - they weren't confirmed)
    if (appointment.status === 'pending') return true;
    
    // Confirmed bookings in the past cannot be rescheduled (already happened)
    if (appointment.status === 'confirmed' && isPast) return false;
    
    // Confirmed bookings in the future can be rescheduled
    if (appointment.status === 'confirmed') return true;
    
    return false;
  };
  
  // Check if booking has any payment (deposit or full)
  const hasPayment = (appointment: Appointment) => {
    return appointment.payments?.some(p => p.status === 'succeeded') ?? false;
  };

  // Handle clicking on a booking - open reschedule popup or details based on status
  const handleBookingClick = (booking: Appointment, event?: React.MouseEvent) => {
    event?.stopPropagation();
    
    if (isDraggingTouch || isHolding) return;
    
    if (canReschedule(booking)) {
      // Show reschedule popup for pending/confirmed without payment
      setReschedulePopupBooking(booking);
      setShowReschedulePopup(true);
    } else {
      // For paid bookings, show details directly
      setSelectedBooking(booking);
      setShowBookingDetails(true);
    }
  };

  const handleTimeSlotClick = (date: Date, time: string) => {
    const bookings = getBookingsForTimeSlot(date, time);
    if (bookings.length > 0) {
      handleBookingClick(bookings[0]);
    } else {
      handleCreateBooking(date, time);
    }
  };
  
  // Handle slot selection from reschedule popup
  const handleSlotSelectForReschedule = async (date: Date, time: string) => {
    if (!reschedulePopupBooking) return;
    
    // Check if same slot (no need to reschedule)
    const currentStart = parseISO(reschedulePopupBooking.start_at);
    const [h, m] = time.split(':').map(Number);
    const newSlotStart = new Date(date);
    newSlotStart.setHours(h, m, 0, 0);
    
    // Compare if it's the same slot
    if (isSameDay(currentStart, newSlotStart) && 
        currentStart.getHours() === newSlotStart.getHours() && 
        currentStart.getMinutes() === newSlotStart.getMinutes()) {
      toast.info("Same time slot selected - no changes made");
      setShowReschedulePopup(false);
      setReschedulePopupBooking(null);
      return;
    }
    
    // Perform reschedule
    await performReschedule(reschedulePopupBooking, date, time);
    setShowReschedulePopup(false);
    setReschedulePopupBooking(null);
  };

  const handleCreateBooking = (date: Date, time?: string) => {
    setBookingDate(date);
    if (time) setBookingTime(time);
    setShowBookingDialog(true);
    toast.success("Opening booking dialog...");
  };

  // Desktop drag handlers
  const handleDragStart = (e: React.DragEvent, appointment: Appointment) => {
    if (!canReschedule(appointment)) {
      e.preventDefault();
      return;
    }
    
    setDraggedAppointment(appointment);
    e.dataTransfer.effectAllowed = "move";
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.5";
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedAppointment(null);
    setDragOverSlot(null);
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
  };

  const handleDragOver = (e: React.DragEvent, date: Date, time: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverSlot({ date, time });
  };

  const handleDragLeave = () => {
    setDragOverSlot(null);
  };

  // Mobile touch handlers with proper hold-to-drag
  const handleTouchStart = (e: React.TouchEvent, appointment: Appointment) => {
    if (!canReschedule(appointment)) return;
    
    const touch = e.touches[0];
    setTouchStartPos({ x: touch.clientX, y: touch.clientY });
    setDraggedAppointment(appointment);
    
    // Start hold timer - need to hold for 400ms to start dragging
    touchHoldTimer.current = setTimeout(() => {
      setIsHolding(true);
      setIsDraggingTouch(true);
      // Haptic feedback if available
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
    }, 400);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggedAppointment || !touchStartPos) return;
    
    const touch = e.touches[0];
    const moveDistance = Math.sqrt(
      Math.pow(touch.clientX - touchStartPos.x, 2) + 
      Math.pow(touch.clientY - touchStartPos.y, 2)
    );
    
    // If moved too much before hold completes, cancel the hold
    if (!isHolding && moveDistance > 10) {
      if (touchHoldTimer.current) {
        clearTimeout(touchHoldTimer.current);
        touchHoldTimer.current = null;
      }
      setDraggedAppointment(null);
      setTouchStartPos(null);
      return;
    }
    
    // Only allow dragging after hold is complete
    if (!isHolding) return;
    
    e.preventDefault(); // Prevent scrolling while dragging
    
    // Find the element under the touch point
    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const timeSlot = elementBelow?.closest('[data-timeslot]');
    
    if (timeSlot) {
      const date = timeSlot.getAttribute('data-date');
      const time = timeSlot.getAttribute('data-time');
      if (date && time) {
        setDragOverSlot({ date: new Date(date), time });
      }
    }
  };

  const handleTouchEnd = async (e: React.TouchEvent) => {
    // Clear hold timer
    if (touchHoldTimer.current) {
      clearTimeout(touchHoldTimer.current);
      touchHoldTimer.current = null;
    }
    
    // If not in holding/dragging state, treat as click
    if (!isHolding && draggedAppointment) {
      handleBookingClick(draggedAppointment);
      setDraggedAppointment(null);
      setTouchStartPos(null);
      return;
    }
    
    if (!draggedAppointment || !dragOverSlot || !isHolding) {
      setDraggedAppointment(null);
      setDragOverSlot(null);
      setTouchStartPos(null);
      setIsDraggingTouch(false);
      setIsHolding(false);
      return;
    }

    const touch = e.changedTouches[0];
    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const timeSlot = elementBelow?.closest('[data-timeslot]');
    
    if (timeSlot) {
      const date = timeSlot.getAttribute('data-date');
      const time = timeSlot.getAttribute('data-time');
      
      if (date && time) {
        await performReschedule(draggedAppointment, new Date(date), time);
      }
    }
    
    setDraggedAppointment(null);
    setDragOverSlot(null);
    setTouchStartPos(null);
    setIsDraggingTouch(false);
    setIsHolding(false);
  };

  const performReschedule = async (appointment: Appointment, date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const newStart = new Date(date);
    newStart.setHours(hours, minutes, 0, 0);
    
    // Check if same slot - don't reschedule
    const currentStart = parseISO(appointment.start_at);
    if (isSameDay(currentStart, newStart) && 
        currentStart.getHours() === newStart.getHours() && 
        currentStart.getMinutes() === newStart.getMinutes()) {
      toast.info("Same time slot - no changes needed");
      return;
    }
    
    const duration = appointment.services.duration_min;
    const newEnd = new Date(newStart);
    newEnd.setMinutes(newEnd.getMinutes() + duration);

    // Check if there's a conflicting booking
    const conflictingBookings = appointments.filter(apt => {
      if (apt.id === appointment.id) return false;
      const aptStart = new Date(apt.start_at);
      const aptEnd = new Date(apt.end_at);
      return (
        isSameDay(aptStart, newStart) &&
        ((newStart >= aptStart && newStart < aptEnd) ||
         (newEnd > aptStart && newEnd <= aptEnd) ||
         (newStart <= aptStart && newEnd >= aptEnd))
      );
    });

    if (conflictingBookings.length > 0) {
      toast.error("Cannot reschedule: Time slot already has a booking");
      return;
    }

    setIsRescheduling(true);
    try {
      await rescheduleAppointment(
        appointment.id,
        newStart.toISOString(),
        newEnd.toISOString(),
        businessId
      );

      await loadAppointments();
      
      // Different message based on original status
      if (appointment.status === 'confirmed') {
        toast.success("Booking rescheduled - now pending customer confirmation");
      } else {
        toast.success("Booking rescheduled and customer notified");
      }
    } catch (error) {
      console.error("Error rescheduling appointment:", error);
      toast.error("Failed to reschedule booking");
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleDrop = async (e: React.DragEvent, date: Date, time: string) => {
    e.preventDefault();
    setDragOverSlot(null);
    
    if (!draggedAppointment) return;

    await performReschedule(draggedAppointment, date, time);
    setDraggedAppointment(null);
  };
  
  // Get available slots for reschedule popup (for same day as booking)
  const getAvailableSlotsForDay = (date: Date) => {
    return timeSlots.map(time => {
      const [h, m] = time.split(':').map(Number);
      const slotStart = new Date(date);
      slotStart.setHours(h, m, 0, 0);
      const slotEnd = addMinutes(slotStart, 30);
      
      const bookingsInSlot = appointments.filter(apt => {
        if (reschedulePopupBooking && apt.id === reschedulePopupBooking.id) return false;
        const bookingStart = parseISO(apt.start_at);
        const bookingEnd = parseISO(apt.end_at);
        return isSameDay(bookingStart, date) &&
               slotStart < bookingEnd &&
               slotEnd > bookingStart;
      });
      
      return {
        time,
        available: bookingsInSlot.length === 0,
        isCurrent: reschedulePopupBooking ? 
          isSameDay(parseISO(reschedulePopupBooking.start_at), date) && 
          format(parseISO(reschedulePopupBooking.start_at), 'HH:mm') === time : false
      };
    });
  };

  const renderDayView = () => {
    if (loading) return <CalendarLoadingSkeleton view="day" />;
    
    // Track which appointment IDs have been rendered to avoid duplicates
    const renderedAppointments = new Set<string>();
    
    return (
      <div ref={dayScrollRef} className="space-y-2 px-4 lg:px-0 max-h-[500px] lg:max-h-[600px] overflow-y-auto">
        {timeSlots.map((time) => {
          const bookings = getBookingsForTimeSlot(currentDate, time);
          const hasBooking = bookings.length > 0;
          const booking = bookings[0];
          
          // Check if this is the start time of the booking
          const bookingStartDate = hasBooking ? parseISO(booking.start_at) : null;
          const [h, m] = time.split(':').map(Number);
          const slotStart = new Date(currentDate);
          slotStart.setHours(h, m, 0, 0);
          const slotEnd = addMinutes(slotStart, 30);
          const isBookingStart = !!(hasBooking && bookingStartDate && bookingStartDate >= slotStart && bookingStartDate < slotEnd);
          
          // If this slot is covered by a previously rendered booking, render empty slot
          if (hasBooking && renderedAppointments.has(booking.id) && !isBookingStart) {
            return (
              <div key={time} className="h-0" />
            );
          }
          
          // If this is the start of a booking, mark it as rendered
          if (isBookingStart) {
            renderedAppointments.add(booking.id);
          }
          
          return (
            <div
              key={time}
              data-timeslot="true"
              data-date={currentDate.toISOString()}
              data-time={time}
              className={cn(
                "flex items-center p-2 lg:p-3 rounded-lg border transition-colors cursor-pointer",
                hasBooking && !isBookingStart && "hidden", // Hide non-start slots
                hasBooking && isBookingStart ? "border-primary/20 bg-primary/5 hover:bg-primary/10" : "border-muted hover:bg-muted/50",
                !hasBooking && dragOverSlot?.time === time && isSameDay(dragOverSlot.date, currentDate) && "ring-2 ring-primary bg-primary/10"
              )}
              onClick={() => !hasBooking && handleCreateBooking(currentDate, time)}
              onDragOver={(e) => handleDragOver(e, currentDate, time)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, currentDate, time)}
            >
              <div className="w-14 lg:w-20 text-xs lg:text-sm text-muted-foreground font-medium">
                {time}
              </div>
              {hasBooking && isBookingStart ? (
                <div className="flex-1 flex items-center justify-between gap-2 lg:gap-3">
                  <div 
                    draggable={canReschedule(booking)}
                    onDragStart={(e) => handleDragStart(e, booking)}
                    onDragEnd={handleDragEnd}
                    onTouchStart={(e) => handleTouchStart(e, booking)}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onClick={(e) => handleBookingClick(booking, e)}
                    className={cn(
                      "flex-1 p-3 lg:p-4 rounded-lg lg:rounded-xl shadow-sm lg:shadow-md transition-all hover:shadow-lg lg:hover:shadow-xl group relative border lg:border-2",
                      canReschedule(booking) ? "cursor-move" : "cursor-pointer",
                      getStatusColor(booking),
                      getStatusBorderStyle(booking),
                      draggedAppointment?.id === booking.id && "opacity-50",
                      isHolding && draggedAppointment?.id === booking.id && "scale-105 shadow-2xl"
                    )}
                  >
                    {/* Drag handle indicator for reschedulable bookings */}
                    {canReschedule(booking) && (
                      <div className="absolute top-1 right-1 opacity-40">
                        <GripVertical className="w-3 h-3" />
                      </div>
                    )}
                    
                    {/* Header with avatar and status */}
                    <div className="flex items-center justify-between mb-2 lg:mb-3">
                      <div className="flex items-center gap-1.5 lg:gap-2 min-w-0">
                        <Avatar className="h-7 w-7 lg:h-9 lg:w-9 border lg:border-2 border-background flex-shrink-0">
                          <AvatarFallback className="bg-background/60 text-foreground font-bold text-xs lg:text-sm">
                            {booking.customers.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold text-xs lg:text-sm truncate">{booking.customers.full_name}</span>
                      </div>
                      <Badge variant="outline" className="font-semibold border lg:border-2 border-current px-1.5 lg:px-2.5 py-0.5 text-[10px] lg:text-xs flex-shrink-0">
                        {getStatusLabel(booking)}
                      </Badge>
                    </div>

                    {/* Service section */}
                    <div className="mb-2 lg:mb-3">
                      <div className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wider opacity-70 mb-0.5">
                        SERVICE
                      </div>
                      <div className="font-bold text-sm lg:text-lg leading-tight">
                        {booking.services.name}
                      </div>
                    </div>

                    {/* Time, duration, and price */}
                    <div className="flex items-end justify-between">
                      <div className="flex gap-2 lg:gap-4">
                        <div className="flex items-center gap-1 lg:gap-1.5">
                          <Clock className="w-3 h-3 lg:w-4 lg:h-4 opacity-70" />
                          <div>
                            <div className="text-[9px] lg:text-[10px] uppercase tracking-wide opacity-60">TIME</div>
                            <div className="text-xs lg:text-sm font-semibold">
                              {format(parseISO(booking.start_at), "HH:mm")} - {format(parseISO(booking.end_at), "HH:mm")}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 lg:gap-1.5">
                          <CalendarIcon className="w-3 h-3 lg:w-4 lg:h-4 opacity-70" />
                          <div>
                            <div className="text-[9px] lg:text-[10px] uppercase tracking-wide opacity-60">DURATION</div>
                            <div className="text-xs lg:text-sm font-semibold">{booking.services.duration_min} min</div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg lg:text-2xl font-bold">£{booking.total_price}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : !hasBooking ? (
                <div className="flex-1 text-xs lg:text-sm text-muted-foreground flex items-center">
                  <Plus className="w-3 h-3 lg:w-4 lg:h-4 mr-2" />
                  Available - Click to book
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    if (loading) return <CalendarLoadingSkeleton view="week" />;

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return (
      <div className="space-y-2 lg:space-y-4">
        {/* Week header */}
        <div className="grid grid-cols-8 gap-0.5 lg:gap-2 px-4 lg:px-0">
          <div className="w-10 lg:w-16"></div>
          {weekDays.map((day) => (
            <div key={day.toISOString()} className="text-center px-0.5 lg:px-2">
              <div className="text-[10px] lg:text-sm text-muted-foreground mb-0.5 lg:mb-1">
                {format(day, "EEE")}
              </div>
              <div className={cn(
                "text-sm lg:text-xl font-semibold",
                isToday(day) && "text-primary"
              )}>
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>

        {/* Time slots */}
        <div ref={weekScrollRef} className="space-y-0 max-h-[500px] lg:max-h-[600px] overflow-y-auto relative">
          {/* Current time indicator */}
          {(() => {
            const currentHour = currentTime.getHours();
            const currentMinute = currentTime.getMinutes();
            const currentTimeInMinutes = currentHour * 60 + currentMinute;
            const gridStartMinutes = startHour * 60;
            const gridEndMinutes = endHour * 60;
            
            // Only show if current time is within the grid
            if (currentTimeInMinutes >= gridStartMinutes && currentTimeInMinutes <= gridEndMinutes) {
              const offsetFromStart = currentTimeInMinutes - gridStartMinutes;
              const topPosition = (offsetFromStart / 30) * 48; // 48px per 30-min slot
              
              return (
                <div 
                  className="absolute left-0 right-0 z-50 pointer-events-none flex items-center"
                  style={{ top: `${topPosition}px` }}
                >
                  {/* Circle indicator on the left */}
                  <div className="w-10 lg:w-16 flex justify-end pr-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-md" />
                  </div>
                  {/* Red line across all days */}
                  <div className="flex-1 h-0.5 bg-red-500 shadow-sm" />
                </div>
              );
            }
            return null;
          })()}
          {timeSlots.map((time, slotIndex) => (
            <div key={time} className="grid grid-cols-8 gap-0.5 lg:gap-2 items-start relative px-4 lg:px-0" style={{ minHeight: '48px' }}>
              <div className="w-10 lg:w-16 text-[10px] lg:text-xs text-muted-foreground font-medium text-right pr-1 lg:pr-2 pt-1">
                {time}
              </div>
              {weekDays.map((day) => {
                const bookings = getBookingsForTimeSlot(day, time);
                const hasBooking = bookings.length > 0;
                const booking = bookings[0];

                const bookingStartDate = hasBooking ? parseISO(booking.start_at) : null;
                const [h, m] = time.split(':').map(Number);
                const slotStart = new Date(day);
                slotStart.setHours(h, m, 0, 0);
                const slotEnd = addMinutes(slotStart, 30);
                const isBookingStart = !!(hasBooking && bookingStartDate && bookingStartDate >= slotStart && bookingStartDate < slotEnd);
                const durationSlots = hasBooking ? getDurationInSlots(booking) : 1;

                return (
                  <div
                    key={`${day.toISOString()}-${time}`}
                    data-timeslot="true"
                    data-date={day.toISOString()}
                    data-time={time}
                    className={cn(
                      "relative overflow-visible",
                      !hasBooking && dragOverSlot?.time === time && isSameDay(dragOverSlot.date, day) && "ring-2 ring-primary bg-primary/10"
                    )}
                    style={{ minHeight: '48px' }}
                    onDragOver={(e) => handleDragOver(e, day, time)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, day, time)}
                  >

                    {isBookingStart ? (
                      <div
                        draggable={canReschedule(booking)}
                        onDragStart={(e) => handleDragStart(e, booking)}
                        onDragEnd={handleDragEnd}
                        onTouchStart={(e) => handleTouchStart(e, booking)}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                        onClick={(e) => !isDraggingTouch && !isHolding && handleBookingClick(booking, e)}
                        className={cn(
                          "absolute inset-0 rounded-lg lg:rounded-xl transition-all flex flex-col p-1.5 lg:p-2.5 group bg-clip-padding border lg:border-2 overflow-visible justify-between touch-none select-none",
                          canReschedule(booking) ? "cursor-move" : "cursor-pointer",
                          getStatusColor(booking),
                          getStatusBorderStyle(booking),
                          "shadow-sm lg:shadow-md hover:shadow-lg lg:hover:shadow-xl hover:scale-[1.02] hover:z-[100]",
                          draggedAppointment?.id === booking.id && "opacity-50",
                          isHolding && draggedAppointment?.id === booking.id && "scale-105 shadow-2xl z-[200]"
                        )}
                        style={{
                          height: `${durationSlots * 48}px`,
                          zIndex: isHolding && draggedAppointment?.id === booking.id ? 200 : 10
                        }}
                      >
                        {/* Drag handle for mobile */}
                        {canReschedule(booking) && (
                          <div className="absolute top-0.5 right-0.5 opacity-40 lg:hidden">
                            <GripVertical className="w-2.5 h-2.5" />
                          </div>
                        )}
                        
                        {/* Top section */}
                        <div className="space-y-1 lg:space-y-2">
                          {/* Header with avatar and status - Desktop only */}
                          <div className="hidden lg:flex items-center justify-between">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Avatar className="h-6 w-6 border border-background flex-shrink-0">
                                <AvatarFallback className="bg-background/60 text-foreground font-bold text-[10px]">
                                  {booking.customers.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-semibold text-xs truncate">{booking.customers.full_name}</span>
                            </div>
                            <Badge variant="outline" className="text-[8px] px-1 py-0 font-semibold border border-current flex-shrink-0">
                              {(() => {
                                const hasFullPayment = booking.payments?.some(p => p.status === 'succeeded' && p.kind === 'full');
                                const hasDepositPayment = booking.payments?.some(p => p.status === 'succeeded' && p.kind === 'deposit');
                                if (hasFullPayment) return "✓";
                                if (hasDepositPayment) return "D";
                                if (booking.status === "pending") return "P";
                                if (booking.status === "confirmed") return "C";
                                return "?";
                              })()}
                            </Badge>
                          </div>

                          {/* Mobile: Service name + time in column */}
                          <div className="lg:hidden flex flex-col gap-0.5">
                            <div className="font-bold text-[10px] leading-tight line-clamp-2">
                              {booking.services.name}
                            </div>
                            <div className="text-[9px] opacity-80 font-semibold">
                              {format(parseISO(booking.start_at), "HH:mm")} • {booking.services.duration_min}m
                            </div>
                          </div>

                          {/* Desktop: Service */}
                          <div className="hidden lg:block">
                            <div className="text-[8px] font-bold uppercase tracking-wide opacity-60 leading-none">
                              SERVICE
                            </div>
                            <div className="font-bold text-[10px] leading-tight mt-0.5">
                              {booking.services.name}
                            </div>
                          </div>
                        </div>

                        {/* Bottom: time & price - Desktop only */}
                        <div className="hidden lg:flex items-end justify-between text-[8px] gap-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5 opacity-70" />
                            <span className="font-semibold">
                              {format(parseISO(booking.start_at), "HH:mm")}
                            </span>
                          </div>
                          <div className="font-bold">
                            £{booking.total_price}
                          </div>
                        </div>

                        {/* Overlay hours lines (opening and closing) */}
                        {(() => {
                          const times = getOpenCloseForDate(day);
                          if (!times) return null;
                          const openOffset = minutesFromGridStart(times.open);
                          const closeOffset = minutesFromGridStart(times.close);
                          const topOpen = (openOffset / 30) * 48;
                          const topClose = (closeOffset / 30) * 48;
                          const currentSlotTop = slotIndex * 48;
                          return (
                            <>
                              {topOpen > currentSlotTop && topOpen < currentSlotTop + (durationSlots * 48) && (
                                <div 
                                  className="absolute left-0 right-0 border-t-2 border-green-600 z-20 pointer-events-none"
                                  style={{ top: `${topOpen - currentSlotTop}px` }}
                                />
                              )}
                              {topClose > currentSlotTop && topClose < currentSlotTop + (durationSlots * 48) && (
                                <div 
                                  className="absolute left-0 right-0 border-t-2 border-red-600 z-20 pointer-events-none"
                                  style={{ top: `${topClose - currentSlotTop}px` }}
                                />
                              )}
                            </>
                          );
                        })()}
                      </div>
                    ) : (
                      <div
                        className="h-full border border-muted/50 rounded cursor-pointer hover:bg-muted/30 transition-colors"
                        onClick={() => handleTimeSlotClick(day, time)}
                      />
                    )}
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
    if (loading) return <CalendarLoadingSkeleton view="month" />;

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });

    return (
      <div className="space-y-1 lg:space-y-2 px-4 lg:px-0">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-0.5 lg:gap-1">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div key={day} className="text-center text-[10px] lg:text-xs font-medium text-muted-foreground py-1 lg:py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar weeks */}
        {weeks.map((weekStart) => {
          const weekDays = eachDayOfInterval({
            start: weekStart,
            end: addDays(weekStart, 6)
          });

          return (
            <div key={weekStart.toISOString()} className="grid grid-cols-7 gap-0.5 lg:gap-1">
              {weekDays.map((day) => {
                const dayBookings = getBookingsForDay(day);
                const hasBookings = dayBookings.length > 0;

                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "min-h-[60px] lg:min-h-[100px] p-1 lg:p-2 rounded-lg border transition-colors cursor-pointer",
                      !isSameMonth(day, currentDate) && "opacity-40",
                      isToday(day) && "border-primary bg-primary/5",
                      hasBookings ? "border-muted bg-muted/30" : "border-muted/50 hover:bg-muted/20"
                    )}
                    onClick={() => handleCreateBooking(day)}
                  >
                    <div className={cn(
                      "text-xs lg:text-sm font-medium mb-0.5 lg:mb-1",
                      isToday(day) && "text-primary"
                    )}>
                      {format(day, "d")}
                    </div>
                    <div className="space-y-0.5 lg:space-y-1">
                      {dayBookings.slice(0, 3).map((booking) => (
                        <div
                          key={booking.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookingClick(booking);
                          }}
                          className={cn(
                            "text-[9px] lg:text-xs p-0.5 lg:p-1 rounded truncate cursor-pointer hover:opacity-80",
                            getStatusColor(booking)
                          )}
                        >
                          <div className="font-medium truncate hidden lg:block">
                            {format(parseISO(booking.start_at), "HH:mm")} - {booking.services.name}
                          </div>
                          <div className="lg:hidden font-medium truncate">
                            {format(parseISO(booking.start_at), "HH:mm")}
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
    <div className="lg:p-6 space-y-4 lg:space-y-6 relative">
      {/* Loading Overlay */}
      {isRescheduling && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Card className="p-6 shadow-lg">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-sm font-medium">Rescheduling booking...</p>
            </div>
          </Card>
        </div>
      )}
      
      {/* Reschedule Popup */}
      {showReschedulePopup && reschedulePopupBooking && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div 
            ref={popupRef}
            className="bg-card border rounded-xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b bg-muted/30">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">Reschedule Booking</h3>
                  <p className="text-sm text-muted-foreground">
                    {reschedulePopupBooking.customers.full_name} • {reschedulePopupBooking.services.name}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowReschedulePopup(false);
                    setReschedulePopupBooking(null);
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <Badge variant="outline" className={cn(
                  "text-xs",
                  reschedulePopupBooking.status === 'pending' && "border-amber-500 text-amber-600",
                  reschedulePopupBooking.status === 'confirmed' && "border-purple-500 text-purple-600"
                )}>
                  {getStatusLabel(reschedulePopupBooking)}
                </Badge>
                <span className="text-muted-foreground">
                  Current: {format(parseISO(reschedulePopupBooking.start_at), "EEE, MMM d 'at' HH:mm")}
                </span>
              </div>
            </div>
            
            {/* Slot Selection */}
            <div className="p-4 overflow-y-auto max-h-[50vh]">
              <p className="text-sm font-medium mb-3">Select a new time slot for {format(parseISO(reschedulePopupBooking.start_at), "EEEE, MMMM d")}:</p>
              <div className="grid grid-cols-4 gap-2">
                {getAvailableSlotsForDay(parseISO(reschedulePopupBooking.start_at)).map(({ time, available, isCurrent }) => (
                  <button
                    key={time}
                    onClick={() => {
                      if (available || isCurrent) {
                        handleSlotSelectForReschedule(parseISO(reschedulePopupBooking.start_at), time);
                      }
                    }}
                    disabled={!available && !isCurrent}
                    className={cn(
                      "p-2 text-sm rounded-lg border transition-all",
                      isCurrent && "bg-primary text-primary-foreground border-primary",
                      available && !isCurrent && "hover:bg-muted hover:border-primary cursor-pointer",
                      !available && !isCurrent && "opacity-40 cursor-not-allowed bg-muted/50"
                    )}
                  >
                    {time}
                    {isCurrent && <div className="text-[10px] opacity-80">Current</div>}
                  </button>
                ))}
              </div>
              
              {reschedulePopupBooking.status === 'confirmed' && (
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>Note:</strong> Rescheduling a confirmed booking will change its status to pending and notify the customer.
                  </p>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="p-4 border-t bg-muted/30">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setShowReschedulePopup(false);
                  setSelectedBooking(reschedulePopupBooking);
                  setShowBookingDetails(true);
                  setReschedulePopupBooking(null);
                }}
              >
                <Eye className="w-4 h-4 mr-2" />
                View Full Details
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Header - Mobile optimized */}
      <div className="flex items-center justify-between px-4 pt-4 lg:px-0 lg:pt-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold">Calendar</h1>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <Radio className="w-3 h-3 text-green-600 dark:text-green-400 animate-pulse" />
              <span className="text-[10px] font-semibold text-green-600 dark:text-green-400">LIVE</span>
            </div>
          </div>
          <p className="text-xs lg:text-sm text-muted-foreground hidden lg:block">Manage your bookings and availability</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleRefresh} 
            size="sm" 
            variant="outline"
            disabled={isRefreshing}
            className="h-9"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button onClick={() => handleCreateBooking(new Date())} size="sm" className="lg:size-default bg-black text-white hover:bg-black/90">
            <Plus className="w-4 h-4 lg:mr-2" />
            <span className="hidden lg:inline">New Booking</span>
          </Button>
        </div>
      </div>

      {/* Calendar Container - No border/padding on mobile */}
      <div className="lg:border lg:rounded-lg lg:shadow-sm bg-card">
        {/* Controls Header */}
        <div className="px-4 py-3 lg:p-6 lg:pb-4 space-y-3">
          {/* Date and Today button */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 lg:w-5 lg:h-5 text-primary" />
              <span className="font-semibold text-sm lg:text-base">{getDateRangeText()}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
          </div>

          {/* View Toggle and Navigation - Mobile optimized */}
          <div className="flex items-center justify-between gap-2">
            {/* View Toggle */}
            <div className="flex gap-1">
              {(["day", "week", "month"] as ViewType[]).map((viewType) => (
                <Button
                  key={viewType}
                  variant={view === viewType ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView(viewType)}
                  className={view === viewType ? "text-xs lg:text-sm px-2 lg:px-4 bg-black text-white hover:bg-black/90" : "text-xs lg:text-sm px-2 lg:px-4"}
                >
                  {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
                </Button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateDate("prev")}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateDate("next")}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Status Legend - Compact on mobile */}
          <div className="flex flex-wrap items-center gap-2 lg:gap-3 pt-3 border-t text-[10px] lg:text-xs">
            <span className="font-medium text-muted-foreground">Legend:</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 lg:w-4 lg:h-4 rounded bg-gradient-to-br from-emerald-100 to-emerald-200 border border-emerald-300"></div>
              <span className="font-medium">Paid in Full</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 lg:w-4 lg:h-4 rounded bg-gradient-to-br from-blue-100 to-blue-200 border border-blue-300"></div>
              <span className="font-medium">Deposit Paid</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 lg:w-4 lg:h-4 rounded bg-gradient-to-br from-amber-100 to-amber-200 border-2 border-amber-400"></div>
              <span className="font-medium">Pending</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 lg:w-4 lg:h-4 rounded bg-gradient-to-br from-purple-100 to-purple-200 border border-purple-300"></div>
              <span className="font-medium">Confirmed</span>
            </div>
          </div>
        </div>

        {/* Calendar Content - Full width on mobile */}
        <div className="px-0 lg:px-6 pb-0 lg:pb-6">
          {view === "day" && renderDayView()}
          {view === "week" && renderWeekView()}
          {view === "month" && renderMonthView()}
        </div>
      </div>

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
                {canReschedule(selectedBooking) && (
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
                {!canReschedule(selectedBooking) && (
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
                  The customer will receive an email to confirm the new time. The booking will remain pending until they approve.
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
