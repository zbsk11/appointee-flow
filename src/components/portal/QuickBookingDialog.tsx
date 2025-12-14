import { useState, useEffect, useCallback } from "react";
import { format, addMinutes, isBefore, startOfDay, addDays, differenceInDays } from "date-fns";
import { Clock, User, Scissors, Calendar as CalendarIcon, Coffee, CreditCard, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserBusiness, getBusinessServices } from "@/lib/portal-queries";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

interface Service {
  id: string;
  name: string;
  duration_min: number;
  price: number;
}

interface TimeSlot {
  time: string;
  available: boolean;
}

interface Business {
  id: string;
  name: string;
  booking_slot_min: number;
  booking_notice_hours?: number;
  booking_notice_minutes?: number;
  line1?: string;
  city?: string;
  postcode?: string;
}

// Time options for break tab (30-minute intervals)
const BREAK_TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  return `${hour.toString().padStart(2, '0')}:${minute}`;
});

interface QuickBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDate?: Date;
  initialTime?: string;
  onSuccess?: () => void;
}

export default function QuickBookingDialog({ 
  open, 
  onOpenChange, 
  initialDate = new Date(), 
  initialTime = "09:00",
  onSuccess
}: QuickBookingDialogProps) {
  const [activeTab, setActiveTab] = useState<"booking" | "break">("booking");
  const [services, setServices] = useState<Service[]>([]);
  const [businessId, setBusinessId] = useState<string>("");
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Time slots
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  
  // Booking state
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedTime, setSelectedTime] = useState(initialTime);
  const [selectedService, setSelectedService] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  
  // Break state
  const [breakType, setBreakType] = useState<'break' | 'holiday'>('break');
  const [breakDate, setBreakDate] = useState<Date | undefined>(initialDate);
  const [breakStartDate, setBreakStartDate] = useState<Date | undefined>();
  const [breakEndDate, setBreakEndDate] = useState<Date | undefined>();
  const [breakStartTime, setBreakStartTime] = useState(initialTime);
  const [breakEndTime, setBreakEndTime] = useState("17:00");
  const [breakReason, setBreakReason] = useState("");
  
  const [saving, setSaving] = useState(false);

  const isOnline = useOnlineStatus();

  const generateTimeSlots = useCallback(async (date: Date, serviceDuration: number = 30) => {
    if (!business) return;
    
    setLoadingSlots(true);
    
    try {
      const weekday = date.getDay();
      const slotInterval = business.booking_slot_min || 15;
      const bookingNoticeHours = business.booking_notice_hours || 0;
      const bookingNoticeMinutes = business.booking_notice_minutes || 0;
      const bookingNotice = (bookingNoticeHours * 60) + bookingNoticeMinutes;

      // Get opening hours
      const { data: openingHours } = await supabase
        .from('provider_opening_hours')
        .select('start_time, end_time')
        .eq('business_id', business.id)
        .eq('weekday', weekday);

      // Get time-off periods (breaks and holidays)
      const dayStart = startOfDay(date);
      const dayEnd = startOfDay(addDays(date, 1));
      
      const { data: timeOff } = await supabase
        .from('provider_time_off')
        .select('starts_at, ends_at, type')
        .eq('business_id', business.id)
        .lte('starts_at', dayEnd.toISOString())
        .gte('ends_at', dayStart.toISOString());

      // Get existing appointments
      const { data: appointments } = await supabase
        .from('appointments')
        .select('start_at, end_at, status')
        .eq('business_id', business.id)
        .gte('start_at', dayStart.toISOString())
        .lt('start_at', dayEnd.toISOString())
        .in('status', ['confirmed', 'pending']);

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
              
              // Check if slot is in the past or within booking notice
              if (isToday && isBefore(currentTime, minBookingTime)) {
                available = false;
              }
              
              // Check against time-off periods
              if (available && timeOff && timeOff.length > 0) {
                for (const off of timeOff) {
                  const offStart = new Date(off.starts_at);
                  const offEnd = new Date(off.ends_at);
                  if (currentTime < offEnd && slotEndTime > offStart) {
                    available = false;
                    break;
                  }
                }
              }
              
              // Check against existing appointments
              if (available && appointments && appointments.length > 0) {
                for (const appointment of appointments) {
                  const appointmentStart = new Date(appointment.start_at);
                  const appointmentEnd = new Date(appointment.end_at);
                  
                  if (currentTime < appointmentEnd && slotEndTime > appointmentStart) {
                    available = false;
                    break;
                  }
                }
              }
              
              slots.push({ time: timeString, available });
            }
            
            currentTime = addMinutes(currentTime, slotInterval);
          }
        }
      }
      
      setTimeSlots(slots);
      
      // Select first available slot if current selection is not available
      const currentSlotAvailable = slots.find(s => s.time === selectedTime && s.available);
      if (!currentSlotAvailable) {
        const firstAvailable = slots.find(s => s.available);
        if (firstAvailable) {
          setSelectedTime(firstAvailable.time);
        }
      }
    } catch (error) {
      console.error('Error generating time slots:', error);
      setTimeSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [business, selectedTime]);

  useEffect(() => {
    if (open) {
      loadData();
      setSelectedDate(initialDate);
      setSelectedTime(initialTime);
      setBreakDate(initialDate);
      setBreakStartTime(initialTime);
    }
  }, [open, initialDate, initialTime]);

  // Regenerate time slots when date or service changes
  useEffect(() => {
    if (business && selectedDate) {
      const service = services.find(s => s.id === selectedService);
      generateTimeSlots(selectedDate, service?.duration_min || 30);
    }
  }, [business, selectedDate, selectedService, services, generateTimeSlots]);

  const loadData = async () => {
    try {
      const { business: biz } = await getUserBusiness();
      setBusinessId(biz.id);
      setBusiness(biz);
      const servicesData = await getBusinessServices(biz.id);
      setServices(servicesData.filter((s: any) => s.active));
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setSelectedService("");
    setBreakReason("");
    setBreakType('break');
  };

  const handleSubmitBooking = async () => {
    if (!isOnline) {
      toast.error("You're offline. Cannot create bookings until you're back online.");
      return;
    }
    
    if (!selectedService || !customerName || !customerEmail) {
      toast.error("Please fill in all required fields");
      return;
    }

    const selectedServiceData = services.find(s => s.id === selectedService);
    if (!selectedServiceData || !business) {
      toast.error("Please select a valid service");
      return;
    }

    // Check if time slot is still available
    const slotAvailable = timeSlots.find(s => s.time === selectedTime && s.available);
    if (!slotAvailable) {
      toast.error("This time slot is no longer available. Please select another time.");
      return;
    }

    setSaving(true);
    try {
      // Create start and end times
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const startAt = new Date(selectedDate);
      startAt.setHours(hours, minutes, 0, 0);
      const endAt = addMinutes(startAt, selectedServiceData.duration_min);

      // Create or find customer using service role via edge function approach
      // First, check if customer exists
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('id')
        .eq('email', customerEmail)
        .maybeSingle();

      let customerId: string;

      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        // Create new customer
        const { data: newCustomer, error: customerError } = await supabase
          .from('customers')
          .insert({
            email: customerEmail,
            full_name: customerName,
            phone: customerPhone || null,
            marketing_opt_in: false,
          })
          .select('id')
          .single();

        if (customerError || !newCustomer) {
          throw new Error("Failed to create customer");
        }
        customerId = newCustomer.id;
      }

      // Get current user for staff_id
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Not authenticated");
      }

      // Create the appointment using RPC or direct insert with service role
      // Since we need to bypass RLS, we'll use the create-appointment edge function pattern
      // But for portal bookings, we create directly - the RLS blocks direct INSERT
      // So we need to use an edge function or modify the approach
      
      // For now, use supabase functions invoke for the booking
      const { data, error } = await supabase.functions.invoke('create-portal-booking', {
        body: {
          businessId: business.id,
          customerId,
          serviceId: selectedService,
          staffId: user.id,
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
          totalPrice: selectedServiceData.price,
          customerEmail,
          customerName,
          businessName: business.name,
          serviceName: selectedServiceData.name,
          address: [business.line1, business.city, business.postcode].filter(Boolean).join(', '),
        }
      });

      if (error) throw error;
      
      toast.success("Booking created and confirmation email sent!");
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Error creating booking:", error);
      toast.error(error.message || "Failed to create booking");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitBreak = async () => {
    if (!isOnline) {
      toast.error("You're offline. Cannot add time off until you're back online.");
      return;
    }
    
    setSaving(true);
    try {
      let starts_at: string;
      let ends_at: string;

      if (breakType === 'break') {
        if (!breakDate) {
          toast.error("Please select a date for the break");
          setSaving(false);
          return;
        }
        starts_at = new Date(`${format(breakDate, 'yyyy-MM-dd')}T${breakStartTime}`).toISOString();
        ends_at = new Date(`${format(breakDate, 'yyyy-MM-dd')}T${breakEndTime}`).toISOString();
      } else {
        if (!breakStartDate) {
          toast.error("Please select a start date");
          setSaving(false);
          return;
        }
        starts_at = new Date(`${format(breakStartDate, 'yyyy-MM-dd')}T00:00:00`).toISOString();
        ends_at = breakEndDate 
          ? new Date(`${format(breakEndDate, 'yyyy-MM-dd')}T23:59:59`).toISOString()
          : new Date(`${format(breakStartDate, 'yyyy-MM-dd')}T23:59:59`).toISOString();
      }

      const { error } = await supabase
        .from('provider_time_off')
        .insert([{
          business_id: businessId,
          type: breakType === 'break' ? 'break' : 'day_off',
          reason: breakReason,
          starts_at,
          ends_at,
          is_recurring: false,
          recurrence_pattern: 'none',
          recurrence_day: null
        }]);

      if (error) throw error;
      
      toast.success("Time off added successfully");
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Error saving time off:", error);
      toast.error("Failed to save time off");
    } finally {
      setSaving(false);
    }
  };

  const selectedServiceData = services.find(s => s.id === selectedService);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideCloseButton className="max-w-[95vw] sm:max-w-md max-h-[90vh] overflow-hidden flex flex-col p-0">
        {/* Header with Pay at Venue badge */}
        <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 px-4 py-3 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <DialogTitle className="text-sm font-semibold">Quick Add</DialogTitle>
                <p className="text-xs text-muted-foreground">Booking or time off</p>
              </div>
            </div>
            <Badge className="bg-amber-500 hover:bg-amber-500 text-white text-xs">
              Pay at Venue
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex-1 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "booking" | "break")} className="w-full">
            <div className="px-4 pt-3">
              <TabsList className="grid w-full grid-cols-2 h-9">
                <TabsTrigger value="booking" className="text-xs gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  Customer
                </TabsTrigger>
                <TabsTrigger value="break" className="text-xs gap-1.5">
                  <Coffee className="w-3.5 h-3.5" />
                  Break / Holiday
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Booking Tab */}
            <TabsContent value="booking" className="mt-0 px-4 pb-4">
              <div className="space-y-3 pt-3">
                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal h-9 text-xs"
                        >
                          <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                          {format(selectedDate, "MMM d")}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => date && setSelectedDate(date)}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label className="text-xs">Time</Label>
                    <Select value={selectedTime} onValueChange={setSelectedTime} disabled={loadingSlots}>
                      <SelectTrigger className="h-9 text-xs">
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        {loadingSlots ? <Loader2 className="w-3 h-3 animate-spin" /> : <SelectValue />}
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.length === 0 ? (
                          <SelectItem value="none" disabled className="text-xs text-muted-foreground">
                            No slots available
                          </SelectItem>
                        ) : (
                          timeSlots.map((slot) => (
                            <SelectItem 
                              key={slot.time} 
                              value={slot.time} 
                              disabled={!slot.available}
                              className={cn("text-xs", !slot.available && "text-muted-foreground line-through")}
                            >
                              {slot.time} {!slot.available && "(unavailable)"}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Service */}
                <div>
                  <Label className="text-xs">Service</Label>
                  <Select value={selectedService} onValueChange={setSelectedService}>
                    <SelectTrigger className="h-9 text-xs">
                      <Scissors className="w-3.5 h-3.5 mr-1.5" />
                      <SelectValue placeholder="Select a service" />
                    </SelectTrigger>
                    <SelectContent>
                      {services.map((service) => (
                        <SelectItem key={service.id} value={service.id} className="text-xs">
                          {service.name} - {service.duration_min}min - £{service.price}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Customer Info */}
                <div className="space-y-2.5 border-t pt-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                    <Label className="text-xs font-medium">Customer</Label>
                  </div>

                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name *"
                    className="h-9 text-xs"
                  />
                  <Input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email *"
                    className="h-9 text-xs"
                  />
                  <Input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    className="h-9 text-xs"
                  />
                </div>

                {/* Summary */}
                {selectedServiceData && customerName && (
                  <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
                    <h4 className="font-medium text-xs">Summary</h4>
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Service:</span>
                        <span>{selectedServiceData.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">When:</span>
                        <span>{format(selectedDate, "MMM d")} at {selectedTime}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Total:</span>
                        <span>£{selectedServiceData.price}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Break Tab */}
            <TabsContent value="break" className="mt-0 px-4 pb-4">
              <div className="space-y-3 pt-3">
                {/* Type Selection */}
                <div>
                  <Label className="text-xs font-medium mb-2 block">Type</Label>
                  <RadioGroup 
                    value={breakType} 
                    onValueChange={(value) => setBreakType(value as 'break' | 'holiday')}
                    className="grid grid-cols-2 gap-2"
                  >
                    <label 
                      htmlFor="break-type" 
                      className={cn(
                        "flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-colors",
                        breakType === 'break' 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-muted-foreground/30'
                      )}
                    >
                      <RadioGroupItem value="break" id="break-type" />
                      <div>
                        <div className="font-medium text-xs">Break</div>
                        <div className="text-[10px] text-muted-foreground">Specific hours</div>
                      </div>
                    </label>
                    <label 
                      htmlFor="holiday-type" 
                      className={cn(
                        "flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-colors",
                        breakType === 'holiday' 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-muted-foreground/30'
                      )}
                    >
                      <RadioGroupItem value="holiday" id="holiday-type" />
                      <div>
                        <div className="font-medium text-xs">Holiday</div>
                        <div className="text-[10px] text-muted-foreground">Full day(s)</div>
                      </div>
                    </label>
                  </RadioGroup>
                </div>

                {/* Date/Time Selection */}
                {breakType === 'break' ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs mb-1.5 block">Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal h-9 text-xs",
                              !breakDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                            {breakDate ? format(breakDate, "PPP") : "Select date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={breakDate}
                            onSelect={setBreakDate}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs mb-1.5 block">Start</Label>
                        <Select value={breakStartTime} onValueChange={setBreakStartTime}>
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BREAK_TIME_OPTIONS.map((time) => (
                              <SelectItem key={time} value={time} className="text-xs">
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs mb-1.5 block">End</Label>
                        <Select value={breakEndTime} onValueChange={setBreakEndTime}>
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BREAK_TIME_OPTIONS.map((time) => (
                              <SelectItem key={time} value={time} className="text-xs">
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {breakDate && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{format(breakDate, "EEE, MMM d")} • {breakStartTime} - {breakEndTime}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs mb-1.5 block">Start date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9 text-xs",
                                !breakStartDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                              {breakStartDate ? format(breakStartDate, "MMM d") : "Start"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={breakStartDate}
                              onSelect={setBreakStartDate}
                              initialFocus
                              className="p-3 pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div>
                        <Label className="text-xs mb-1.5 block">End date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9 text-xs",
                                !breakEndDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                              {breakEndDate ? format(breakEndDate, "MMM d") : "End"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={breakEndDate}
                              onSelect={setBreakEndDate}
                              disabled={(date) => breakStartDate ? date < breakStartDate : false}
                              initialFocus
                              className="p-3 pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {breakStartDate && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        <span>
                          {breakEndDate 
                            ? `${differenceInDays(breakEndDate, breakStartDate) + 1} day(s) • ${format(breakStartDate, "MMM d")} - ${format(breakEndDate, "MMM d")}`
                            : `1 day • ${format(breakStartDate, "EEE, MMM d")}`
                          }
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Reason */}
                <div>
                  <Label className="text-xs mb-1.5 block">Reason (optional)</Label>
                  <Textarea
                    value={breakReason}
                    onChange={(e) => setBreakReason(e.target.value)}
                    placeholder="e.g., Lunch break, Doctor's appointment"
                    rows={2}
                    className="resize-none text-xs"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Actions */}
        <div className="flex gap-2 p-4 border-t bg-background">
          <Button 
            variant="outline" 
            className="flex-1 h-9 text-xs" 
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button 
            className="flex-1 h-9 text-xs" 
            onClick={activeTab === "booking" ? handleSubmitBooking : handleSubmitBreak}
            disabled={saving || (activeTab === "booking" && (!selectedService || !customerName || !customerEmail))}
          >
            {saving ? "Saving..." : activeTab === "booking" ? "Create Booking" : "Add Time Off"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
