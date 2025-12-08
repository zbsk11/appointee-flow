import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { format, addDays, addMinutes, startOfDay, isBefore, isAfter, startOfToday, addWeeks, subWeeks, startOfWeek, endOfWeek, getDay, setDay, addMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TimeSlot {
  time: string;
  available: boolean;
  smartPricing?: {
    modifier: number;
    type: 'percentage' | 'fixed';
  };
}

interface BookingDateTimeProps {
  business: any;
  selectedServices: Array<{
    id: string;
    name: string;
    price: number;
    duration_min: number;
  }>;
  selectedDateTime: Date | null;
  onDateTimeChange: (dateTime: Date, smartPricingModifier?: { modifier: number; type: 'percentage' | 'fixed' }) => void;
}

export const BookingDateTime = ({ 
  business, 
  selectedServices, 
  selectedDateTime, 
  onDateTimeChange 
}: BookingDateTimeProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [selectedTime, setSelectedTime] = useState<string | null>(
    selectedDateTime ? format(selectedDateTime, 'HH:mm') : null
  );

  // Listen for deselect event from conflict dialog
  useEffect(() => {
    const handleDeselect = () => {
      setSelectedTime(null);
      onDateTimeChange(null as any);
    };

    window.addEventListener('deselectTimeSlot', handleDeselect);
    return () => window.removeEventListener('deselectTimeSlot', handleDeselect);
  }, [onDateTimeChange]);

  // Calculate total duration of selected services
  const totalDuration = selectedServices.reduce((sum, service) => sum + service.duration_min, 0);
  
  // Get booking slot interval (default 15 minutes)
  const slotInterval = business?.booking_slot_min || 15;
  
  // Get booking notice (default 60 minutes)
  const bookingNotice = business?.booking_notice_min || 60;

  useEffect(() => {
    if (selectedDate && business?.id) {
      generateTimeSlots(selectedDate);
    }
  }, [selectedDate, business?.id, totalDuration]);

  // Real-time subscription for appointment changes
  useEffect(() => {
    if (!business?.id || !selectedDate) return;

    const channel = supabase
      .channel('appointments-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `business_id=eq.${business.id}`
        },
        async (payload) => {
          console.log('Real-time appointment change:', payload);
          
          // If a new appointment was created, check if it conflicts with selected time
          if (payload.eventType === 'INSERT' && selectedTime) {
            const newAppointment = payload.new;
            const appointmentStart = new Date(newAppointment.start_at);
            const appointmentEnd = new Date(newAppointment.end_at);
            
            // Calculate our slot's end time
            const [hours, minutes] = selectedTime.split(':').map(Number);
            const selectedStart = new Date(selectedDate);
            selectedStart.setHours(hours, minutes, 0, 0);
            const selectedEnd = addMinutes(selectedStart, totalDuration);
            
            // Check for overlap
            if (selectedStart < appointmentEnd && selectedEnd > appointmentStart) {
              console.log('Selected time slot conflicts with new appointment!');
              // Trigger conflict dialog and deselect
              setSelectedTime(null);
              onDateTimeChange(null as any);
              window.dispatchEvent(new CustomEvent('showBookingConflict'));
            }
          }
          
          // Regenerate time slots when appointments change
          generateTimeSlots(selectedDate);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business?.id, selectedDate, selectedTime, totalDuration]);

  const generateTimeSlots = async (date: Date) => {
    setLoading(true);
    
    try {
      // Get opening hours for the selected day
      const weekday = date.getDay(); // 0=Sunday
      
      console.log('Fetching opening hours for weekday:', weekday, 'business:', business.id);
      
      const { data: openingHours, error: hoursError } = await supabase
        .from('provider_opening_hours')
        .select('start_time, end_time')
        .eq('business_id', business.id)
        .eq('weekday', weekday);

      console.log('Opening hours response:', { openingHours, hoursError });

      // Check for time-off periods
      const { data: timeOff } = await supabase
        .from('provider_time_off')
        .select('starts_at, ends_at')
        .eq('business_id', business.id)
        .lte('starts_at', date.toISOString())
        .gte('ends_at', date.toISOString());

      // Get existing appointments (both confirmed and pending block slots)
      const { data: appointments } = await supabase
        .from('appointments')
        .select('start_at, end_at, status')
        .eq('business_id', business.id)
        .gte('start_at', startOfDay(date).toISOString())
        .lt('start_at', startOfDay(addDays(date, 1)).toISOString())
        .in('status', ['confirmed', 'pending']);

      // Get smart pricing rules for this business
      const { data: pricingRules } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('business_id', business.id)
        .eq('active', true);

      console.log('Existing appointments (pending + confirmed):', appointments);
      console.log('Smart pricing rules:', pricingRules);

      const slots: TimeSlot[] = [];
      const now = new Date();
      const isToday = format(date, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
      const minBookingTime = addMinutes(now, bookingNotice);

      console.log('Total duration:', totalDuration, 'minutes');
      console.log('Is today:', isToday, 'Booking notice:', bookingNotice, 'minutes');

      if (openingHours && openingHours.length > 0) {
        for (const hours of openingHours) {
          console.log('Processing hours:', hours);
          const [startHour, startMin] = hours.start_time.split(':').map(Number);
          const [endHour, endMin] = hours.end_time.split(':').map(Number);
          
          let currentTime = new Date(date);
          currentTime.setHours(startHour, startMin, 0, 0);
          
          const endTime = new Date(date);
          endTime.setHours(endHour, endMin, 0, 0);
          
          console.log('Business hours:', format(currentTime, 'HH:mm'), 'to', format(endTime, 'HH:mm'));
          
          while (currentTime < endTime) {
            const slotEndTime = addMinutes(currentTime, totalDuration);
            
            // Check if slot end time is within business hours
            if (slotEndTime <= endTime) {
              const timeString = format(currentTime, 'HH:mm');
              let available = true;
              let smartPricing: { modifier: number; type: 'percentage' | 'fixed' } | undefined;

              // Check for applicable smart pricing rules
              if (pricingRules) {
                for (const rule of pricingRules) {
                  let ruleApplies = false;

                  // Check if rule applies to selected services (null service_id means applies to all)
                  const appliesToServices = !rule.service_id || selectedServices.some(s => s.id === rule.service_id);
                  
                  if (appliesToServices) {
                    // Check day of week
                    if (rule.day_of_week !== null && rule.day_of_week !== weekday) {
                      continue;
                    }

                    // Check time window
                    if (rule.start_time && rule.end_time) {
                      const slotTime = format(currentTime, 'HH:mm:ss');
                      if (slotTime >= rule.start_time && slotTime < rule.end_time) {
                        ruleApplies = true;
                      }
                    } else if (rule.day_of_week !== null) {
                      // Day-of-week rule without time restriction
                      ruleApplies = true;
                    }

                    // Check date range for non-recurring rules
                    if (rule.start_date && !ruleApplies) {
                      const slotDate = format(date, 'yyyy-MM-dd');
                      const endDate = rule.end_date || rule.start_date;
                      if (slotDate >= rule.start_date && slotDate <= endDate) {
                        ruleApplies = true;
                      }
                    }

                    if (ruleApplies) {
                      smartPricing = {
                        modifier: rule.price_modifier_value,
                        type: rule.price_modifier_type as 'percentage' | 'fixed'
                      };
                      break; // Use first matching rule
                    }
                  }
                }
              }
              
              // Check if slot is in the past or within booking notice (only for today)
              if (isToday && isBefore(currentTime, minBookingTime)) {
                available = false;
                console.log('Slot', timeString, 'is too soon - booking notice requires', bookingNotice, 'minutes from now');
              }
              
              // Check against time-off periods
              if (timeOff && timeOff.length > 0) {
                available = false;
                console.log('Slot', timeString, 'blocked by time-off');
              }
              
              // Check against existing appointments (both pending and confirmed)
              if (appointments && appointments.length > 0) {
                for (const appointment of appointments) {
                  const appointmentStart = new Date(appointment.start_at);
                  const appointmentEnd = new Date(appointment.end_at);
                  
                  // Check if there's any overlap
                  if (
                    (currentTime < appointmentEnd && slotEndTime > appointmentStart)
                  ) {
                    available = false;
                    console.log('Slot', timeString, 'conflicts with', appointment.status, 'appointment');
                    break;
                  }
                }
              }
              
              console.log('Adding slot:', timeString, 'available:', available, 'smartPricing:', smartPricing);
              slots.push({
                time: timeString,
                available,
                smartPricing
              });
            } else {
              console.log('Slot would end after business hours, skipping');
            }
            
            currentTime = addMinutes(currentTime, slotInterval);
          }
        }
      } else {
        console.log('No opening hours found for weekday:', weekday);
      }
      
      console.log('Total slots generated:', slots.length);
      setTimeSlots(slots);
    } catch (error) {
      console.error('Error generating time slots:', error);
      setTimeSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setWeekStart(direction === 'prev' ? subWeeks(weekStart, 1) : addWeeks(weekStart, 1));
  };

  // Calculate the maximum bookable date based on business settings
  const getMaxBookableDate = (): Date => {
    const today = startOfToday();
    const windowType = business?.booking_window_type || 'rolling';
    
    if (windowType === 'rolling') {
      // Rolling window: simply add the number of days
      const windowDays = business?.booking_window_days || 30;
      return addDays(today, windowDays);
    } else {
      // Slot release: calculate based on release schedule
      const releaseFrequency = business?.slot_release_frequency || 'weekly';
      const releaseDay = business?.slot_release_day ?? 1; // 1=Monday for weekly, 1-28 for monthly
      const releaseWeeks = business?.slot_release_weeks || 4;
      
      // Find the most recent release date
      let lastReleaseDate: Date;
      
      if (releaseFrequency === 'weekly') {
        // Find the most recent occurrence of the release day (0=Sunday, 1=Monday, etc.)
        const todayDayOfWeek = getDay(today);
        const daysDiff = todayDayOfWeek >= releaseDay 
          ? todayDayOfWeek - releaseDay 
          : 7 - (releaseDay - todayDayOfWeek);
        lastReleaseDate = addDays(today, -daysDiff);
      } else {
        // Monthly: find the most recent occurrence of the release day of month
        const currentDayOfMonth = today.getDate();
        if (currentDayOfMonth >= releaseDay) {
          // Release happened this month
          lastReleaseDate = new Date(today.getFullYear(), today.getMonth(), releaseDay);
        } else {
          // Release was last month
          lastReleaseDate = new Date(today.getFullYear(), today.getMonth() - 1, releaseDay);
        }
      }
      
      // Calculate max date: release date + releaseWeeks weeks
      return addWeeks(lastReleaseDate, releaseWeeks);
    }
  };

  const maxBookableDate = getMaxBookableDate();

  const generateWeekDays = () => {
    const days = [];
    const today = startOfToday();
    
    for (let i = 0; i < 7; i++) {
      const day = addDays(weekStart, i);
      const isToday = format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
      const isPast = isBefore(day, today);
      const isBeyondWindow = isAfter(day, maxBookableDate);
      const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
      
      days.push({
        date: day,
        dayNumber: format(day, 'd'),
        dayName: format(day, 'EEE'),
        isToday,
        isPast,
        isBeyondWindow,
        isSelected
      });
    }
    
    return days;
  };

  const handleTimeSelect = (timeString: string, smartPricing?: { modifier: number; type: 'percentage' | 'fixed' }) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const dateTime = new Date(selectedDate);
    dateTime.setHours(hours, minutes, 0, 0);
    setSelectedTime(timeString);
    onDateTimeChange(dateTime, smartPricing);
  };

  const formatSelectedDateTime = () => {
    if (selectedDateTime) {
      return format(selectedDateTime, 'EEEE, MMMM do \'at\' HH:mm');
    }
    return 'No time selected';
  };

  return (
    <div className="bg-white">
      <h2 className="text-2xl font-bold text-foreground mb-6">Select time</h2>
      

      {/* Date Selection */}
      <div className="mb-6 sticky top-[57px] z-40">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label="Previous week"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            <div className="text-sm font-medium text-muted-foreground">
              {format(weekStart, 'MMMM yyyy')}
            </div>
            
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label="Next week"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Date Slider */}
          <div className="grid grid-cols-7 gap-2">
            {generateWeekDays().map((day, index) => (
              <button
                key={index}
                onClick={() => !day.isPast && !day.isBeyondWindow && handleDateSelect(day.date)}
                disabled={day.isPast || day.isBeyondWindow}
                className={`
                  flex flex-col items-center p-3 rounded-xl transition-all duration-200
                  ${day.isSelected
                    ? 'bg-primary text-primary-foreground shadow-lg scale-105'
                    : day.isToday && !day.isSelected
                      ? 'bg-primary/10 text-primary border-2 border-primary/20'
                      : day.isPast || day.isBeyondWindow
                        ? 'text-muted-foreground opacity-50 cursor-not-allowed'
                        : 'hover:bg-muted text-foreground'
                  }
                `}
              >
                <span className="text-lg font-semibold mb-1">{day.dayNumber}</span>
                <span className="text-xs font-medium">{day.dayName}</span>
                {day.isToday && (
                  <div className="w-1 h-1 bg-primary rounded-full mt-1"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Time Selection */}
      <div>
        {loading ? (
          <div className="glass-card p-4">
            <div className="animate-pulse space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-border rounded-xl p-4">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot.time}
                  onClick={() => slot.available && handleTimeSelect(slot.time, slot.smartPricing)}
                  disabled={!slot.available}
                  className={`p-3 rounded-lg text-sm font-medium transition-all relative ${
                    selectedTime === slot.time
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : slot.available
                        ? `bg-muted hover:bg-muted/80 text-foreground border ${
                            slot.smartPricing 
                              ? 'border-orange-500 border-2' 
                              : 'border-border hover:border-primary/50'
                          }`
                        : 'bg-muted/30 text-muted-foreground/40 border border-border/30 cursor-not-allowed line-through'
                  }`}
                >
                  {slot.time}
                  {slot.smartPricing && slot.available && (
                    <span className="absolute top-0 right-0 bg-orange-500 text-white text-[9px] font-bold px-1 rounded-bl rounded-tr">
                      {slot.smartPricing.modifier > 0 ? '+' : ''}
                      {slot.smartPricing.type === 'percentage' 
                        ? `${slot.smartPricing.modifier}%` 
                        : `£${slot.smartPricing.modifier}`}
                    </span>
                  )}
                  {!slot.available && (
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-normal opacity-60">
                      Booked
                    </span>
                  )}
                </button>
              ))}
              
              {timeSlots.length === 0 && (
                <p className="col-span-full text-center text-muted-foreground py-8">
                  No time slots available for this date.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};