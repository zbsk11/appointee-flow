import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { supabase } from '@/integrations/supabase/client';
import { format, addDays, addMinutes, startOfDay, isBefore, isAfter } from 'date-fns';

interface TimeSlot {
  time: string;
  available: boolean;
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
  onDateTimeChange: (dateTime: Date) => void;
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

  const generateTimeSlots = async (date: Date) => {
    setLoading(true);
    
    try {
      // Get opening hours for the selected day
      const weekday = date.getDay(); // 0=Sunday
      
      const { data: openingHours } = await supabase
        .from('provider_opening_hours')
        .select('start_time, end_time')
        .eq('business_id', business.id)
        .eq('weekday', weekday);

      // Check for time-off periods
      const { data: timeOff } = await supabase
        .from('provider_time_off')
        .select('starts_at, ends_at')
        .eq('business_id', business.id)
        .lte('starts_at', date.toISOString())
        .gte('ends_at', date.toISOString());

      // Get existing appointments
      const { data: appointments } = await supabase
        .from('appointments')
        .select('start_at, end_at')
        .eq('business_id', business.id)
        .gte('start_at', startOfDay(date).toISOString())
        .lt('start_at', startOfDay(addDays(date, 1)).toISOString())
        .in('status', ['confirmed', 'pending']);

      const slots: TimeSlot[] = [];
      const now = new Date();
      const minBookingTime = addMinutes(now, bookingNotice);

      if (openingHours && openingHours.length > 0) {
        for (const hours of openingHours) {
          const [startHour, startMin] = hours.start_time.split(':').map(Number);
          const [endHour, endMin] = hours.end_time.split(':').map(Number);
          
          let currentTime = new Date(date);
          currentTime.setHours(startHour, startMin, 0, 0);
          
          const endTime = new Date(date);
          endTime.setHours(endHour, endMin, 0, 0);
          
          while (currentTime < endTime) {
            const slotEndTime = addMinutes(currentTime, totalDuration);
            
            // Check if slot end time is within business hours
            if (slotEndTime <= endTime) {
              const timeString = format(currentTime, 'HH:mm');
              let available = true;
              
              // Check if slot is in the past or within booking notice
              if (isBefore(currentTime, minBookingTime)) {
                available = false;
              }
              
              // Check against time-off periods
              if (timeOff && timeOff.length > 0) {
                available = false;
              }
              
              // Check against existing appointments
              if (appointments) {
                for (const appointment of appointments) {
                  const appointmentStart = new Date(appointment.start_at);
                  const appointmentEnd = new Date(appointment.end_at);
                  
                  // Check if there's any overlap
                  if (
                    (currentTime < appointmentEnd && slotEndTime > appointmentStart)
                  ) {
                    available = false;
                    break;
                  }
                }
              }
              
              slots.push({
                time: timeString,
                available
              });
            }
            
            currentTime = addMinutes(currentTime, slotInterval);
          }
        }
      }
      
      setTimeSlots(slots);
    } catch (error) {
      console.error('Error generating time slots:', error);
      setTimeSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  const handleTimeSelect = (timeString: string) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const dateTime = new Date(selectedDate);
    dateTime.setHours(hours, minutes, 0, 0);
    onDateTimeChange(dateTime);
  };

  const formatSelectedDateTime = () => {
    if (selectedDateTime) {
      return format(selectedDateTime, 'EEEE, MMMM do \'at\' HH:mm');
    }
    return 'No time selected';
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Select time</h2>
      
      {totalDuration > 0 && (
        <div className="mb-6 p-4 glass-card">
          <p className="text-sm text-muted-foreground">
            Total appointment duration: <span className="font-medium">{totalDuration} minutes</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Date Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Choose Date</h3>
          <div className="glass-card p-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              disabled={(date) => isBefore(date, new Date())}
              className="w-full pointer-events-auto"
            />
          </div>
        </div>

        {/* Time Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Available Times - {format(selectedDate, 'EEEE, MMMM do')}
          </h3>
          
          {loading ? (
            <div className="glass-card p-4">
              <div className="animate-pulse space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-12 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-card p-4 max-h-96 overflow-y-auto">
              <div className="space-y-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => slot.available && handleTimeSelect(slot.time)}
                    disabled={!slot.available}
                    className={`w-full p-3 rounded-lg text-left transition-all ${
                      selectedDateTime && format(selectedDateTime, 'HH:mm') === slot.time
                        ? 'bg-primary text-primary-foreground'
                        : slot.available
                          ? 'hover:bg-white/5 border border-border'
                          : 'opacity-50 cursor-not-allowed bg-muted'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
                
                {timeSlots.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No available time slots for this date.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedDateTime && (
        <div className="mt-6 p-4 glass-card">
          <p className="font-medium">Selected appointment:</p>
          <p className="text-lg text-primary">{formatSelectedDateTime()}</p>
        </div>
      )}
    </div>
  );
};