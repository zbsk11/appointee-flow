import { useState, useEffect } from "react";
import { format, parseISO, isSameDay, addDays, startOfWeek, addMinutes, isBefore, startOfDay, isWithinInterval } from "date-fns";
import { ChevronLeft, ChevronRight, Check, Loader2, Zap, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface TimeSlot {
  time: string;
  available: boolean;
  smartPricing?: {
    modifier: number;
    type: 'percentage' | 'fixed';
  };
}

interface TimeOff {
  id: string;
  starts_at: string;
  ends_at: string;
  type: string | null;
  is_recurring?: boolean;
  recurrence_day?: number;
}

interface OpeningHour {
  weekday: number;
  start_time: string;
  end_time: string;
}

interface Appointment {
  id: string;
  start_at: string;
  end_at: string;
  status: string;
  total_price: number;
  services: {
    name: string;
    duration_min: number;
    price?: number;
  };
  customers: {
    full_name: string;
    email: string;
    phone: string | null;
  };
}

interface RescheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Appointment | null;
  businessId: string;
  bookingSlotMin: number;
  openingHours: OpeningHour[];
  appointments: Appointment[];
  onReschedule: (newStart: string, newEnd: string) => Promise<void>;
  isRescheduling?: boolean;
}

export function RescheduleModal({
  open,
  onOpenChange,
  booking,
  businessId,
  bookingSlotMin,
  openingHours,
  appointments,
  onReschedule,
  isRescheduling = false,
}: RescheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeOffs, setTimeOffs] = useState<TimeOff[]>([]);
  const [pricingRules, setPricingRules] = useState<any[]>([]);
  const [originalHadSmartPricing, setOriginalHadSmartPricing] = useState<boolean | null>(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open && booking) {
      const bookingDate = parseISO(booking.start_at);
      setSelectedDate(bookingDate);
      setWeekStart(startOfWeek(bookingDate, { weekStartsOn: 1 }));
      setSelectedTime("");
      
      // Determine if original booking was in smart pricing hours
      checkOriginalSmartPricing(booking);
    } else {
      setSelectedDate(null);
      setSelectedTime("");
      setTimeSlots([]);
      setOriginalHadSmartPricing(null);
    }
  }, [open, booking]);

  // Load time offs and pricing rules
  useEffect(() => {
    if (open && businessId) {
      loadTimeOffsAndPricingRules();
    }
  }, [open, businessId]);

  // Generate slots when date changes
  useEffect(() => {
    if (selectedDate && booking) {
      generateTimeSlots(selectedDate);
    }
  }, [selectedDate, appointments, timeOffs, pricingRules, originalHadSmartPricing]);

  const loadTimeOffsAndPricingRules = async () => {
    try {
      const [timeOffResult, rulesResult] = await Promise.all([
        supabase
          .from('provider_time_off')
          .select('*')
          .eq('business_id', businessId),
        supabase
          .from('pricing_rules')
          .select('*')
          .eq('business_id', businessId)
          .eq('active', true)
      ]);

      if (timeOffResult.data) setTimeOffs(timeOffResult.data);
      if (rulesResult.data) setPricingRules(rulesResult.data);
    } catch (error) {
      console.error('Error loading time offs and pricing rules:', error);
    }
  };

  const checkOriginalSmartPricing = async (appointment: Appointment) => {
    try {
      const { data: rules } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('business_id', businessId)
        .eq('active', true);

      if (!rules || rules.length === 0) {
        setOriginalHadSmartPricing(false);
        return;
      }

      const appointmentDate = parseISO(appointment.start_at);
      const appointmentTime = format(appointmentDate, 'HH:mm');
      const dayOfWeek = ((appointmentDate.getDay() + 6) % 7) + 1; // Convert to 1-7 (Mon-Sun)

      const hadSmartPricing = rules.some(rule => {
        // Check day of week
        if (rule.day_of_week !== null && rule.day_of_week !== dayOfWeek) return false;

        // Check date range
        if (rule.start_date || rule.end_date) {
          const ruleStart = rule.start_date ? new Date(rule.start_date) : null;
          const ruleEnd = rule.end_date ? new Date(rule.end_date) : null;
          const dateOnly = startOfDay(appointmentDate);
          
          if (ruleStart && dateOnly < ruleStart) return false;
          if (ruleEnd && dateOnly > ruleEnd) return false;
        }

        // Check time range
        if (rule.start_time && rule.end_time) {
          if (appointmentTime < rule.start_time || appointmentTime >= rule.end_time) return false;
        }

        return true;
      });

      setOriginalHadSmartPricing(hadSmartPricing);
    } catch (error) {
      console.error('Error checking original smart pricing:', error);
      setOriginalHadSmartPricing(false);
    }
  };

  const weekdayDbFromDate = (date: Date) => {
    return ((date.getDay() + 6) % 7) + 1;
  };

  const isDateInTimeOff = (date: Date) => {
    return timeOffs.some(to => {
      // Handle recurring time off
      if (to.is_recurring && to.recurrence_day !== null) {
        const dayOfWeek = weekdayDbFromDate(date);
        return to.recurrence_day === dayOfWeek;
      }
      
      // Handle non-recurring time off
      const start = parseISO(to.starts_at);
      const end = parseISO(to.ends_at);
      return isWithinInterval(date, { start: startOfDay(start), end: startOfDay(end) });
    });
  };

  const getOpeningHoursForDate = (date: Date) => {
    const dayOfWeek = weekdayDbFromDate(date);
    return openingHours.filter(h => h.weekday === dayOfWeek);
  };

  const generateTimeSlots = async (date: Date) => {
    if (!booking) return;
    
    setLoadingSlots(true);
    try {
      const dayHours = getOpeningHoursForDate(date);
      
      if (dayHours.length === 0) {
        setTimeSlots([]);
        setLoadingSlots(false);
        return;
      }

      const openTime = dayHours.reduce((min, h) => (h.start_time < min ? h.start_time : min), dayHours[0].start_time);
      const closeTime = dayHours.reduce((max, h) => (h.end_time > max ? h.end_time : max), dayHours[0].end_time);

      const [openHour, openMin] = openTime.split(':').map(Number);
      const [closeHour, closeMin] = closeTime.split(':').map(Number);
      
      const openMinutes = openHour * 60 + openMin;
      const closeMinutes = closeHour * 60 + closeMin;
      
      const serviceDuration = booking.services.duration_min;
      const dayOfWeek = weekdayDbFromDate(date);
      
      // Get other bookings for this day (excluding current booking)
      const otherBookings = appointments.filter(a => 
        a.id !== booking.id && 
        isSameDay(parseISO(a.start_at), date) &&
        (a.status === 'pending' || a.status === 'confirmed')
      );

      // Get time offs for this day
      const dayTimeOffs = timeOffs.filter(to => {
        if (to.is_recurring && to.recurrence_day !== null) {
          return to.recurrence_day === dayOfWeek;
        }
        const start = parseISO(to.starts_at);
        const end = parseISO(to.ends_at);
        return isSameDay(start, date) || isSameDay(end, date) || 
               (date > start && date < end);
      });

      const slots: TimeSlot[] = [];
      const now = new Date();
      
      for (let minutes = openMinutes; minutes <= closeMinutes - serviceDuration; minutes += bookingSlotMin) {
        const slotStart = minutes;
        const slotEnd = minutes + serviceDuration;
        
        // Check if slot ends within opening hours
        if (slotEnd > closeMinutes) continue;

        const hour = Math.floor(minutes / 60);
        const min = minutes % 60;
        const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        
        let available = true;
        let smartPricing: { modifier: number; type: 'percentage' | 'fixed' } | undefined;

        // Check if slot is in the past
        const slotDateTime = new Date(date);
        slotDateTime.setHours(hour, min, 0, 0);
        if (isBefore(slotDateTime, now)) {
          available = false;
        }

        // Check for conflicts with other bookings
        if (available) {
          for (const otherBooking of otherBookings) {
            const bookingStart = parseISO(otherBooking.start_at);
            const bookingEnd = parseISO(otherBooking.end_at);
            const bookingStartMinutes = bookingStart.getHours() * 60 + bookingStart.getMinutes();
            const bookingEndMinutes = bookingEnd.getHours() * 60 + bookingEnd.getMinutes();
            
            if (slotStart < bookingEndMinutes && slotEnd > bookingStartMinutes) {
              available = false;
              break;
            }
          }
        }

        // Check for time off conflicts
        if (available) {
          for (const timeOff of dayTimeOffs) {
            const toStart = parseISO(timeOff.starts_at);
            const toEnd = parseISO(timeOff.ends_at);
            
            let toStartMinutes: number;
            let toEndMinutes: number;
            
            if (timeOff.is_recurring) {
              // For recurring, use time portion only
              toStartMinutes = toStart.getHours() * 60 + toStart.getMinutes();
              toEndMinutes = toEnd.getHours() * 60 + toEnd.getMinutes();
            } else {
              // For non-recurring, check full overlap
              if (isSameDay(toStart, date)) {
                toStartMinutes = toStart.getHours() * 60 + toStart.getMinutes();
              } else {
                toStartMinutes = 0;
              }
              if (isSameDay(toEnd, date)) {
                toEndMinutes = toEnd.getHours() * 60 + toEnd.getMinutes();
              } else {
                toEndMinutes = 24 * 60;
              }
            }
            
            if (slotStart < toEndMinutes && slotEnd > toStartMinutes) {
              available = false;
              break;
            }
          }
        }

        // Check smart pricing rules
        if (available) {
          for (const rule of pricingRules) {
            let ruleApplies = true;

            // Check day of week
            if (rule.day_of_week !== null && rule.day_of_week !== dayOfWeek) {
              ruleApplies = false;
            }

            // Check date range
            if (ruleApplies && (rule.start_date || rule.end_date)) {
              const ruleStart = rule.start_date ? new Date(rule.start_date) : null;
              const ruleEnd = rule.end_date ? new Date(rule.end_date) : null;
              const dateOnly = startOfDay(date);
              
              if (ruleStart && dateOnly < ruleStart) ruleApplies = false;
              if (ruleEnd && dateOnly > ruleEnd) ruleApplies = false;
            }

            // Check time range
            if (ruleApplies && rule.start_time && rule.end_time) {
              if (timeString < rule.start_time || timeString >= rule.end_time) {
                ruleApplies = false;
              }
            }

            if (ruleApplies) {
              smartPricing = {
                modifier: rule.price_modifier_value,
                type: rule.price_modifier_type as 'percentage' | 'fixed'
              };
              break;
            }
          }
        }

        // Filter based on original booking's smart pricing status
        if (available && originalHadSmartPricing !== null) {
          if (originalHadSmartPricing && !smartPricing) {
            // Original had smart pricing, but this slot doesn't - skip
            continue;
          }
          if (!originalHadSmartPricing && smartPricing) {
            // Original didn't have smart pricing, but this slot does - skip
            continue;
          }
        }

        slots.push({ time: timeString, available, smartPricing });
      }

      setTimeSlots(slots);
    } catch (error) {
      console.error('Error generating time slots:', error);
      setTimeSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const generateWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i);
      const dayHours = getOpeningHoursForDate(date);
      const isClosed = dayHours.length === 0;
      const isHoliday = isDateInTimeOff(date);
      const isPast = isBefore(startOfDay(date), startOfDay(new Date()));
      
      days.push({
        date,
        dayName: format(date, 'EEE'),
        dayNumber: format(date, 'd'),
        isToday: isSameDay(date, new Date()),
        isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
        isDisabled: isClosed || isHoliday || isPast,
        isClosed,
        isHoliday,
        isPast,
      });
    }
    return days;
  };

  const handleConfirmReschedule = async () => {
    if (!booking || !selectedDate || !selectedTime) return;

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const newStart = new Date(selectedDate);
    newStart.setHours(hours, minutes, 0, 0);
    
    const newEnd = addMinutes(newStart, booking.services.duration_min);

    await onReschedule(newStart.toISOString(), newEnd.toISOString());
  };

  const weekDays = generateWeekDays();
  const availableSlots = timeSlots.filter(s => s.available);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-lg p-0 flex flex-col"
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
        hideCloseButton
      >
        {/* Header */}
        <SheetHeader className="px-6 py-5 border-b bg-muted/30 flex-shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-semibold">Reschedule Booking</SheetTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => onOpenChange(false)}
              className="h-9 w-9 rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </SheetHeader>
        
        {booking && (
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
            {/* Current Booking Info */}
            <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl p-5 space-y-2">
              <Label className="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wide">Current Appointment</Label>
              <p className="font-semibold text-base">
                {booking.customers.full_name}
              </p>
              <p className="text-sm text-muted-foreground">
                {booking.services.name}
              </p>
              <p className="text-sm font-medium">
                {format(parseISO(booking.start_at), "EEEE, MMMM d 'at' h:mm a")}
              </p>
              {originalHadSmartPricing && (
                <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-600 dark:text-amber-400">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Smart pricing slot - only similar slots shown</span>
                </div>
              )}
            </div>

            {/* Date Selection */}
            <div className="space-y-4">
              <Label className="text-sm font-medium">Select Date</Label>
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setWeekStart(addDays(weekStart, -7))}
                  className="h-10 w-10 p-0"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <span className="text-sm font-semibold">
                  {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setWeekStart(addDays(weekStart, 7))}
                  className="h-10 w-10 p-0"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => (
                  <button
                    key={day.date.toISOString()}
                    onClick={() => !day.isDisabled && setSelectedDate(day.date)}
                    disabled={day.isDisabled}
                    className={cn(
                      "flex flex-col items-center py-3 px-1 rounded-xl border-2 transition-all",
                      day.isSelected && "bg-primary text-primary-foreground border-primary shadow-md",
                      !day.isSelected && !day.isDisabled && "hover:bg-muted border-border",
                      day.isDisabled && "opacity-40 cursor-not-allowed border-transparent bg-muted/30",
                      day.isToday && !day.isSelected && "border-primary/50"
                    )}
                  >
                    <span className="text-[10px] uppercase font-medium opacity-70">{day.dayName}</span>
                    <span className="text-base font-bold">{day.dayNumber}</span>
                    {day.isClosed && <span className="text-[9px] text-muted-foreground mt-0.5">Closed</span>}
                    {day.isHoliday && !day.isClosed && <span className="text-[9px] text-muted-foreground mt-0.5">Holiday</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Selection */}
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Select Time</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Duration: {booking.services.duration_min} min • Interval: {bookingSlotMin} min
                </p>
              </div>
              
              {loadingSlots ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : availableSlots.length > 0 ? (
                <div className="grid grid-cols-4 gap-2.5 max-h-[280px] overflow-y-auto py-1">
                  {availableSlots.map((slot) => (
                    <Button
                      key={slot.time}
                      variant={selectedTime === slot.time ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTime(slot.time)}
                      className={cn(
                        "text-sm h-11 relative font-medium",
                        selectedTime === slot.time && "ring-2 ring-primary ring-offset-2"
                      )}
                    >
                      {slot.time}
                      {slot.smartPricing && (
                        <span className={cn(
                          "absolute -top-1.5 -right-1.5 text-[9px] px-1.5 py-0.5 rounded-full font-semibold",
                          slot.smartPricing.modifier < 0
                            ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                        )}>
                          {slot.smartPricing.modifier > 0 ? '+' : ''}
                          {slot.smartPricing.type === 'percentage' 
                            ? `${slot.smartPricing.modifier}%`
                            : `£${slot.smartPricing.modifier}`
                          }
                        </span>
                      )}
                    </Button>
                  ))}
                </div>
              ) : selectedDate ? (
                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                  <p className="text-sm text-amber-900 dark:text-amber-100">
                    No available slots for this day.
                    {originalHadSmartPricing 
                      ? " Only smart pricing slots are shown since the original booking was during smart pricing hours."
                      : originalHadSmartPricing === false 
                        ? " Smart pricing slots are excluded since the original booking wasn't during smart pricing hours."
                        : ""}
                  </p>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">Select a date to see available times</p>
                </div>
              )}
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <p className="text-sm text-blue-900 dark:text-blue-100 leading-relaxed">
                The customer will receive an email to confirm the new time. The booking will remain pending until they approve.
              </p>
            </div>
          </div>
        )}

        {/* Fixed Footer Actions */}
        {booking && (
          <div 
            className="flex-shrink-0 border-t bg-background px-6 py-5 space-y-3"
            style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
          >
            <Button 
              className="w-full h-12 text-base font-semibold"
              onClick={handleConfirmReschedule}
              disabled={!selectedTime || isRescheduling}
            >
              {isRescheduling ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <Check className="w-5 h-5 mr-2" />
              )}
              {isRescheduling ? "Rescheduling..." : "Confirm Reschedule"}
            </Button>
            <Button 
              variant="ghost" 
              className="w-full h-11 text-base"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
