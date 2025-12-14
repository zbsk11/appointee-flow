import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { format, addMinutes, startOfDay, addDays, isBefore, isAfter, startOfToday, addWeeks, subWeeks, startOfWeek, getDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, MapPin, Calendar, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface TimeSlot {
  time: string;
  available: boolean;
  smartPricing?: {
    modifier: number;
    type: 'percentage' | 'fixed';
  };
}

interface AppointmentDetails {
  id: string;
  start_at: string;
  end_at: string;
  total_price: number;
  status: string;
  service: {
    id: string;
    name: string;
    duration_min: number;
    price: number;
  };
  customer: {
    id: string;
    full_name: string;
    email: string;
  };
  business: {
    id: string;
    name: string;
    slug: string;
    booking_slot_min: number;
    booking_notice_min: number;
    booking_window_days: number;
    booking_window_type: string;
    slot_release_day: number;
    slot_release_frequency: string;
    slot_release_weeks: number;
    line1: string;
    city: string;
    postcode: string;
  };
}

const CustomerReschedule = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [appointment, setAppointment] = useState<AppointmentDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedPricing, setSelectedPricing] = useState<{ modifier: number; type: 'percentage' | 'fixed' } | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));

  useEffect(() => {
    loadAppointment();
  }, [appointmentId]);

  useEffect(() => {
    if (appointment) {
      generateTimeSlots(selectedDate);
    }
  }, [selectedDate, appointment]);

  const loadAppointment = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('appointments')
        .select(`
          id,
          start_at,
          end_at,
          total_price,
          status,
          service:services(id, name, duration_min, price),
          customer:customers(id, full_name, email),
          business:businesses(id, name, slug, booking_slot_min, booking_notice_min, booking_window_days, booking_window_type, slot_release_day, slot_release_frequency, slot_release_weeks, line1, city, postcode)
        `)
        .eq('id', appointmentId)
        .single();

      if (fetchError) throw fetchError;
      
      if (!data) {
        setError('Appointment not found');
        return;
      }

      if (data.status === 'cancelled') {
        setError('This appointment has been cancelled');
        return;
      }

      setAppointment(data as unknown as AppointmentDetails);
    } catch (err) {
      console.error('Error loading appointment:', err);
      setError('Failed to load appointment details');
    } finally {
      setLoading(false);
    }
  };

  const generateTimeSlots = async (date: Date) => {
    if (!appointment) return;
    
    setSlotsLoading(true);
    
    try {
      const weekday = date.getDay();
      const business = appointment.business;
      const serviceDuration = appointment.service.duration_min;
      const slotInterval = business.booking_slot_min || 15;
      const bookingNotice = business.booking_notice_min || 60;
      
      const { data: openingHours } = await supabase
        .from('provider_opening_hours')
        .select('start_time, end_time')
        .eq('business_id', business.id)
        .eq('weekday', weekday);

      const { data: timeOff } = await supabase
        .from('provider_time_off')
        .select('starts_at, ends_at')
        .eq('business_id', business.id)
        .lte('starts_at', date.toISOString())
        .gte('ends_at', date.toISOString());

      // Get existing appointments, excluding the current one being rescheduled
      const { data: appointments } = await supabase
        .from('appointments')
        .select('start_at, end_at, status')
        .eq('business_id', business.id)
        .neq('id', appointment.id)
        .gte('start_at', startOfDay(date).toISOString())
        .lt('start_at', startOfDay(addDays(date, 1)).toISOString())
        .in('status', ['confirmed', 'pending']);

      const { data: pricingRules } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('business_id', business.id)
        .eq('active', true);

      const slots: TimeSlot[] = [];
      const now = new Date();
      const isToday = format(date, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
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
            const slotEndTime = addMinutes(currentTime, serviceDuration);
            
            if (slotEndTime <= endTime) {
              const timeString = format(currentTime, 'HH:mm');
              let available = true;
              let smartPricing: { modifier: number; type: 'percentage' | 'fixed' } | undefined;

              // Check smart pricing rules
              if (pricingRules) {
                for (const rule of pricingRules) {
                  const appliesToServices = !rule.service_id || rule.service_id === appointment.service.id;
                  
                  if (appliesToServices) {
                    if (rule.day_of_week !== null && rule.day_of_week !== weekday) {
                      continue;
                    }

                    let ruleApplies = false;
                    if (rule.start_time && rule.end_time) {
                      const slotTime = format(currentTime, 'HH:mm:ss');
                      if (slotTime >= rule.start_time && slotTime < rule.end_time) {
                        ruleApplies = true;
                      }
                    } else if (rule.day_of_week !== null) {
                      ruleApplies = true;
                    }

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
                      break;
                    }
                  }
                }
              }
              
              if (isToday && isBefore(currentTime, minBookingTime)) {
                available = false;
              }
              
              if (timeOff && timeOff.length > 0) {
                available = false;
              }
              
              if (appointments && appointments.length > 0) {
                for (const appt of appointments) {
                  const appointmentStart = new Date(appt.start_at);
                  const appointmentEnd = new Date(appt.end_at);
                  
                  if (currentTime < appointmentEnd && slotEndTime > appointmentStart) {
                    available = false;
                    break;
                  }
                }
              }
              
              slots.push({ time: timeString, available, smartPricing });
            }
            
            currentTime = addMinutes(currentTime, slotInterval);
          }
        }
      }
      
      setTimeSlots(slots);
    } catch (err) {
      console.error('Error generating time slots:', err);
      setTimeSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const getMaxBookableDate = (): Date => {
    if (!appointment) return addDays(startOfToday(), 30);
    
    const today = startOfToday();
    const business = appointment.business;
    const windowType = business.booking_window_type || 'rolling';
    
    if (windowType === 'rolling') {
      const windowDays = business.booking_window_days || 30;
      return addDays(today, windowDays);
    } else {
      const releaseFrequency = business.slot_release_frequency || 'weekly';
      const releaseDay = business.slot_release_day ?? 1;
      const releaseWeeks = business.slot_release_weeks || 4;
      
      let lastReleaseDate: Date;
      
      if (releaseFrequency === 'weekly') {
        const todayDayOfWeek = getDay(today);
        const daysDiff = todayDayOfWeek >= releaseDay 
          ? todayDayOfWeek - releaseDay 
          : 7 - (releaseDay - todayDayOfWeek);
        lastReleaseDate = addDays(today, -daysDiff);
      } else {
        const currentDayOfMonth = today.getDate();
        if (currentDayOfMonth >= releaseDay) {
          lastReleaseDate = new Date(today.getFullYear(), today.getMonth(), releaseDay);
        } else {
          lastReleaseDate = new Date(today.getFullYear(), today.getMonth() - 1, releaseDay);
        }
      }
      
      return addWeeks(lastReleaseDate, releaseWeeks);
    }
  };

  const generateWeekDays = () => {
    const days = [];
    const today = startOfToday();
    const maxDate = getMaxBookableDate();
    
    for (let i = 0; i < 7; i++) {
      const day = addDays(weekStart, i);
      const isToday = format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
      const isPast = isBefore(day, today);
      const isBeyondWindow = isAfter(day, maxDate);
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

  const calculateNewPrice = (): number => {
    if (!appointment) return 0;
    
    const basePrice = appointment.service.price;
    
    if (selectedPricing) {
      if (selectedPricing.type === 'percentage') {
        return basePrice * (1 + selectedPricing.modifier / 100);
      } else {
        return basePrice + selectedPricing.modifier;
      }
    }
    
    return basePrice;
  };

  const handleSubmitReschedule = async () => {
    if (!appointment || !selectedTime) return;
    
    setSubmitting(true);
    
    try {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const newStartAt = new Date(selectedDate);
      newStartAt.setHours(hours, minutes, 0, 0);
      const newEndAt = addMinutes(newStartAt, appointment.service.duration_min);
      const newPrice = calculateNewPrice();

      // Create a change request and update appointment
      const { error: changeError } = await supabase
        .from('appointment_changes')
        .insert({
          appointment_id: appointment.id,
          request_type: 'reschedule',
          requested_by: 'customer',
          proposed_start: newStartAt.toISOString(),
          proposed_end: newEndAt.toISOString(),
          approved_by_customer: true,
          approved_by_business: null
        });

      if (changeError) throw changeError;

      // Update the appointment to pending status
      const { error: updateError } = await supabase
        .from('appointments')
        .update({
          start_at: newStartAt.toISOString(),
          end_at: newEndAt.toISOString(),
          total_price: newPrice,
          status: 'pending'
        })
        .eq('id', appointment.id);

      if (updateError) throw updateError;

      toast.success('Reschedule request submitted! The business will confirm your new time.');
      navigate('/');
    } catch (err) {
      console.error('Error submitting reschedule:', err);
      toast.error('Failed to submit reschedule request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-foreground mb-2">
            {error || 'Appointment not found'}
          </h1>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  const newPrice = calculateNewPrice();
  const priceChanged = Math.abs(newPrice - appointment.service.price) > 0.01;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-6 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold">Reschedule Booking</h1>
          <p className="text-primary-foreground/80 mt-1">{appointment.business.name}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Current Booking Details */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h2 className="font-semibold text-foreground mb-3">Current Booking</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(appointment.start_at), 'EEEE, MMMM d, yyyy')}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{format(new Date(appointment.start_at), 'h:mm a')}</span>
            </div>
            <div className="pt-2 border-t border-border mt-2">
              <p className="font-medium text-foreground">{appointment.service.name}</p>
              <p className="text-sm text-muted-foreground">{appointment.service.duration_min} minutes</p>
            </div>
          </div>
        </div>

        {/* Date Selection */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h2 className="font-semibold text-foreground mb-4">Select New Date</h2>
          
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setWeekStart(subWeeks(weekStart, 1))}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            <span className="text-sm font-medium text-muted-foreground">
              {format(weekStart, 'MMMM yyyy')}
            </span>
            
            <button
              onClick={() => setWeekStart(addWeeks(weekStart, 1))}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {generateWeekDays().map((day, index) => (
              <button
                key={index}
                onClick={() => !day.isPast && !day.isBeyondWindow && setSelectedDate(day.date)}
                disabled={day.isPast || day.isBeyondWindow}
                className={`
                  flex flex-col items-center p-3 rounded-xl transition-all duration-200
                  ${day.isSelected
                    ? 'bg-primary text-primary-foreground shadow-lg'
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
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h2 className="font-semibold text-foreground mb-4">Select New Time</h2>
          
          {slotsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : timeSlots.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No available times on this date
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot.time}
                  onClick={() => {
                    if (slot.available) {
                      setSelectedTime(slot.time);
                      setSelectedPricing(slot.smartPricing || null);
                    }
                  }}
                  disabled={!slot.available}
                  className={`
                    relative p-3 rounded-lg text-sm font-medium transition-all
                    ${selectedTime === slot.time
                      ? 'bg-primary text-primary-foreground'
                      : slot.available
                        ? 'bg-muted hover:bg-muted/80 text-foreground'
                        : 'bg-muted/50 text-muted-foreground cursor-not-allowed line-through'
                    }
                  `}
                >
                  {slot.time}
                  {slot.smartPricing && slot.available && (
                    <span className={`absolute -top-1 -right-1 text-xs px-1.5 py-0.5 rounded-full ${
                      slot.smartPricing.modifier < 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {slot.smartPricing.modifier > 0 ? '+' : ''}
                      {slot.smartPricing.type === 'percentage' 
                        ? `${slot.smartPricing.modifier}%`
                        : `£${slot.smartPricing.modifier}`
                      }
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* New Booking Summary */}
        {selectedTime && (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <h2 className="font-semibold text-foreground mb-3">New Booking Details</h2>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <Clock className="h-4 w-4 text-primary" />
                <span>{selectedTime}</span>
              </div>
              {priceChanged && (
                <div className="pt-2 border-t border-border mt-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Original price:</span>
                    <span className="line-through text-muted-foreground">£{appointment.service.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>New price:</span>
                    <span className="text-primary">£{newPrice.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <Button
          onClick={handleSubmitReschedule}
          disabled={!selectedTime || submitting}
          className="w-full"
          size="lg"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Submitting...
            </>
          ) : (
            'Request Reschedule'
          )}
        </Button>

        <p className="text-sm text-muted-foreground text-center">
          Your reschedule request will be sent to {appointment.business.name} for confirmation.
        </p>
      </div>
    </div>
  );
};

export default CustomerReschedule;