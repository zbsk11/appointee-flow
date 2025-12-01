import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Mail, Phone, User, Check, Loader2, AlertCircle, CheckCircle2, Clock, Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { BookingPayment } from './BookingPayment';
import { format, addMinutes, startOfDay, addDays } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface BookingCustomerProps {
  business: any;
  bookingData: any;
  onUpdateCustomer: (customer: { name: string; email: string; phone: string }) => void;
  onEmailVerified: () => void;
  onBookingComplete: () => void;
}

export const BookingCustomer = ({ 
  business,
  bookingData, 
  onUpdateCustomer, 
  onEmailVerified,
  onBookingComplete
}: BookingCustomerProps) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [bookingStep, setBookingStep] = useState<'details' | 'verify' | 'payment' | 'complete'>('details');
  const [slotConflict, setSlotConflict] = useState(false);
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  // Create booking session when slot is selected
  useEffect(() => {
    if (!business?.id || !bookingData.selectedDateTime) return;

    const createBookingSession = async () => {
      try {
        const { data, error } = await supabase
          .from('booking_sessions')
          .insert({
            business_id: business.id,
            selected_datetime: bookingData.selectedDateTime,
          })
          .select('session_token')
          .single();

        if (error) throw error;
        setSessionToken(data.session_token);
      } catch (error) {
        console.error('Error creating booking session:', error);
      }
    };

    createBookingSession();
  }, [business?.id, bookingData.selectedDateTime]);

  // Real-time slot availability monitoring with session tracking
  useEffect(() => {
    if (!business?.id || !bookingData.selectedDateTime || !sessionToken) return;

    const checkSlotAvailability = async () => {
      try {
        const totalDuration = bookingData.selectedServices.reduce(
          (sum: number, service: any) => sum + Number(service.duration_min || 0),
          0
        );
        
        const startDate = new Date(bookingData.selectedDateTime);
        const endDate = addMinutes(startDate, totalDuration);
        
        // Check for conflicting appointments
        const { data: conflicts } = await supabase
          .from('appointments')
          .select('id, start_at, end_at, status')
          .eq('business_id', business.id)
          .gte('start_at', startOfDay(startDate).toISOString())
          .lt('start_at', startOfDay(addDays(startDate, 1)).toISOString())
          .in('status', ['confirmed', 'pending']);

        if (conflicts && conflicts.length > 0) {
          for (const appointment of conflicts) {
            const appointmentStart = new Date(appointment.start_at);
            const appointmentEnd = new Date(appointment.end_at);
            
            // Check if there's any overlap with our selected slot
            if (startDate < appointmentEnd && endDate > appointmentStart) {
              console.log('Slot conflict detected:', appointment);
              
              // Check if there's an older session for this time slot
              const { data: olderSessions } = await supabase
                .from('booking_sessions')
                .select('session_token, created_at')
                .eq('business_id', business.id)
                .eq('selected_datetime', bookingData.selectedDateTime)
                .is('completed_at', null)
                .order('created_at', { ascending: true });

              // Only show conflict if we're NOT the first session
              if (olderSessions && olderSessions.length > 0 && olderSessions[0].session_token !== sessionToken) {
                setSlotConflict(true);
                setShowConflictDialog(true);
                // Immediately deselect the slot
                window.dispatchEvent(new CustomEvent('deselectTimeSlot'));
              }
              return;
            }
          }
        }
        
        // No conflicts found
        setSlotConflict(false);
      } catch (error) {
        console.error('Error checking slot availability:', error);
      }
    };

    // Initial check
    checkSlotAvailability();

    // Set up real-time subscription
    const channel = supabase
      .channel('appointment-conflicts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `business_id=eq.${business.id}`
        },
        (payload) => {
          console.log('Real-time appointment change detected:', payload);
          checkSlotAvailability();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business?.id, bookingData.selectedDateTime, bookingData.selectedServices]);

  const handleInputChange = (field: string, value: string) => {
    onUpdateCustomer({
      ...bookingData.customerDetails,
      [field]: value,
    });
  };

  const sendVerificationCode = async () => {
    if (!bookingData.customerDetails.email) return;
    
    setSendingCode(true);
    
    try {
      const { error } = await supabase.functions.invoke('send-booking-verification-email', {
        body: { 
          email: bookingData.customerDetails.email,
          businessName: business.name
        }
      });

      if (error) throw error;
      
      setCodeSent(true);
      toast.success('Verification code sent to your email');
    } catch (error: any) {
      console.error('Error sending code:', error);
      toast.error('Failed to send verification code');
    } finally {
      setSendingCode(false);
    }
  };

  const verifyCode = async () => {
    setVerifying(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('verify-booking-code', {
        body: { 
          email: bookingData.customerDetails.email, 
          code: verificationCode 
        }
      });

      if (error || !data.success) {
        toast.error('Invalid verification code. Please try again.');
        setVerifying(false);
        return;
      }

      toast.success('Email verified!');
      onEmailVerified();
      
      // If payment is required, skip appointment creation and go to payment
      if (paymentRequired) {
        setBookingStep('payment');
        toast.info('Please complete payment to confirm your booking');
      } else {
        // No payment required - create appointment immediately
        await createAppointment();
      }
      
    } catch (error: any) {
      console.error('Error verifying code:', error);
      toast.error('Failed to verify code');
    } finally {
      setVerifying(false);
    }
  };

  const createAppointment = async (paymentIntentId?: string) => {
    try {
      // Calculate totals including add-ons
      const servicesTotal = bookingData.selectedServices.reduce(
        (sum: number, service: any) => sum + Number(service.price),
        0
      );
      const addonsTotal = (bookingData.selectedAddons || []).reduce(
        (sum: number, addon: any) => sum + Number(addon.price),
        0
      );
      const totalPrice = servicesTotal + addonsTotal;
      const servicesDuration = bookingData.selectedServices.reduce(
        (sum: number, service: any) => sum + Number(service.duration_min || 0),
        0
      );
      const addonsDuration = (bookingData.selectedAddons || []).reduce(
        (sum: number, addon: any) => sum + Number(addon.duration_min || 0),
        0
      );
      const totalDuration = servicesDuration + addonsDuration;

      // Call secure edge function to create appointment
      // Ensure startAt is properly parsed as a Date
      const startDate = new Date(bookingData.selectedDateTime);
      const endDate = new Date(startDate.getTime() + totalDuration * 60000);
      
      console.log('Booking duration calculation:', {
        servicesDuration,
        addonsDuration,
        totalDuration,
        startAt: startDate.toISOString(),
        endAt: endDate.toISOString(),
      });

      const { data, error } = await supabase.functions.invoke('create-appointment', {
        body: {
          email: bookingData.customerDetails.email,
          fullName: bookingData.customerDetails.name,
          phone: bookingData.customerDetails.phone,
          businessId: bookingData.businessId,
          serviceId: bookingData.selectedServices[0].id,
          staffId: bookingData.businessId,
          startAt: startDate.toISOString(),
          endAt: endDate.toISOString(),
          selectedAddons: bookingData.selectedAddons || [],
          totalPrice,
          notesCustomer: bookingData.customerDetails.notes,
          marketingOptIn: false,
          verificationCode,
          paymentIntentId, // Link to payment if provided
        }
      });

      if (error || !data?.success) {
        if (data?.code === 'SLOT_UNAVAILABLE') {
          toast.error(data.error || 'This time slot is no longer available');
          window.location.reload();
          return;
        }
        throw new Error(data?.error || error?.message || 'Failed to create appointment');
      }

      setAppointmentId(data.appointmentId);

      // Mark booking session as completed
      if (sessionToken) {
        await supabase
          .from('booking_sessions')
          .update({ completed_at: new Date().toISOString() })
          .eq('session_token', sessionToken);
      }

      // Send confirmation email
      await sendConfirmationEmail(data.appointmentId);
      setBookingStep('complete');
      onBookingComplete();
      toast.success('Booking confirmed!');
      
    } catch (error: any) {
      console.error('Error creating appointment:', error);
      toast.error(error.message || 'Failed to create booking');
      throw error;
    }
  };

  const sendConfirmationEmail = async (apptId: string) => {
    try {
      const servicesTotal = bookingData.selectedServices.reduce(
        (sum: number, service: any) => sum + Number(service.price),
        0
      );
      const addonsTotal = (bookingData.selectedAddons || []).reduce(
        (sum: number, addon: any) => sum + Number(addon.price),
        0
      );
      const totalPrice = servicesTotal + addonsTotal;

      await supabase.functions.invoke('send-booking-confirmation', {
        body: {
          email: bookingData.customerDetails.email,
          customerName: bookingData.customerDetails.name,
          businessName: business.name,
          serviceName: bookingData.selectedServices.map((s: any) => s.name).join(', '),
          dateTime: bookingData.selectedDateTime,
          totalPrice,
          depositAmount: (business as any).payment_method === 'deposit' ? (business as any).deposit_amount : null,
          address: `${business.line1}${business.line2 ? ', ' + business.line2 : ''}, ${business.city}, ${business.postcode}`,
        }
      });
    } catch (error) {
      console.error('Error sending confirmation:', error);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    try {
      // Create appointment after successful payment
      await createAppointment(paymentIntentId);
    } catch (error) {
      console.error('Error completing booking:', error);
      toast.error('Payment succeeded but booking failed. Please contact support.');
    }
  };

  // Phone validation: compulsory and must be valid
  const isPhoneValid = (phone: string) => {
    if (phone.trim() === '') return false; // Empty is NOT valid
    // Check if phone has between 10-15 digits (valid range)
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  };

  const isPhonePartiallyEntered = bookingData.customerDetails.phone.trim() !== '' && !isPhoneValid(bookingData.customerDetails.phone);

  const isFormComplete = 
    bookingData.customerDetails.name.trim() !== '' &&
    bookingData.customerDetails.email.trim() !== '' &&
    bookingData.customerDetails.phone.trim() !== '' &&
    isPhoneValid(bookingData.customerDetails.phone); // Phone is compulsory and must be valid

  const paymentRequired = business && ((business as any).payment_method === 'deposit' || (business as any).payment_method === 'full_payment');

  if (bookingStep === 'complete') {
    const servicesTotal = bookingData.selectedServices.reduce((sum: number, service: any) => sum + Number(service.price), 0);
    const addonsTotal = (bookingData.selectedAddons || []).reduce((sum: number, addon: any) => sum + Number(addon.price), 0);
    const totalPrice = servicesTotal + addonsTotal;
    const servicesDuration = bookingData.selectedServices.reduce((sum: number, service: any) => sum + Number(service.duration_min || 0), 0);
    const addonsDuration = (bookingData.selectedAddons || []).reduce((sum: number, addon: any) => sum + Number(addon.duration_min || 0), 0);
    const totalDuration = servicesDuration + addonsDuration;

    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
          <p className="text-muted-foreground">
            A confirmation email has been sent to {bookingData.customerDetails.email}
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-6">
          <h3 className="text-xl font-bold mb-4">Booking Receipt</h3>
          
          {/* Business Info */}
          <div className="mb-6 pb-4 border-b border-border">
            <p className="font-semibold">{business.name}</p>
            <p className="text-sm text-muted-foreground">
              {business.line1 && `${business.line1}, `}
              {business.city && `${business.city}, `}
              {business.postcode}
            </p>
          </div>

          {/* Services */}
          <div className="space-y-3 mb-4">
            {bookingData.selectedServices.map((service: any) => (
              <div key={service.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium">{service.name}</p>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{service.duration_min} mins</span>
                  </div>
                </div>
                <span className="font-semibold">£{service.price}</span>
              </div>
            ))}

            {/* Add-ons */}
            {bookingData.selectedAddons && bookingData.selectedAddons.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold mb-2">Add-ons</p>
                {bookingData.selectedAddons.map((addon: any) => (
                  <div key={addon.id} className="flex justify-between items-start pl-4 mb-2">
                    <div className="flex-1">
                      <p className="text-sm">{addon.name}</p>
                      {addon.duration_min ? (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>{addon.duration_min} mins</span>
                        </div>
                      ) : null}
                    </div>
                    <span className="text-sm font-medium">£{addon.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4 mb-4">
            <div className="flex justify-between items-center text-lg font-bold mb-1">
              <span>Total</span>
              <span>£{totalPrice}</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{totalDuration} mins total</span>
            </div>
          </div>

          {/* Selected Date/Time */}
          {bookingData.selectedDateTime && (
            <div className="bg-primary/10 backdrop-blur-sm rounded-lg border border-primary/20 p-4">
              <p className="font-medium mb-1">Appointment Time</p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(bookingData.selectedDateTime), 'EEEE, MMMM d, yyyy')}
              </p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(bookingData.selectedDateTime), 'h:mm a')}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white">
      <h2 className="text-2xl font-bold">Your details</h2>
      
      <div className="space-y-6">
        {/* Customer Details Form */}
        <div className="grid grid-cols-1 gap-6">
          {/* Full Name Field */}
          <div className="relative">
            <Input
              id="name"
              type="text"
              value={bookingData.customerDetails.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="John Doe"
              className="h-14 px-4 text-base border-2 placeholder:text-muted-foreground/40"
            />
            <Label 
              htmlFor="name" 
              className="absolute left-3 top-0 -translate-y-1/2 z-10 bg-background px-2 h-5 flex items-center text-xs font-medium text-foreground pointer-events-none"
            >
              Full Name
            </Label>
          </div>

          {/* Email Field */}
          <div className="relative">
            <Input
              id="email"
              type="email"
              value={bookingData.customerDetails.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="example@email.com"
              className="h-14 px-4 text-base border-2 placeholder:text-muted-foreground/40"
            />
            <Label 
              htmlFor="email" 
              className="absolute left-3 top-0 -translate-y-1/2 z-10 bg-background px-2 h-5 flex items-center text-xs font-medium text-foreground pointer-events-none"
            >
              Email
            </Label>
          </div>

          {/* Phone Number Field with Country Code */}
          <div className="relative">
            <div className={`flex h-14 border-2 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
              isPhonePartiallyEntered ? 'border-red-500 dark:border-red-600' : ''
            }`}>
              <select
                className="w-20 px-2 bg-background border-r-2 text-sm font-medium focus:outline-none cursor-pointer"
                defaultValue="+44"
              >
                <option value="+44">+44</option>
                <option value="+1">+1</option>
                <option value="+33">+33</option>
                <option value="+49">+49</option>
                <option value="+91">+91</option>
                <option value="+61">+61</option>
              </select>
              <input
                id="phone"
                type="tel"
                value={bookingData.customerDetails.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="1234567890"
                className="flex-1 px-4 text-base bg-background focus:outline-none placeholder:text-muted-foreground/40"
              />
            </div>
            <Label 
              htmlFor="phone" 
              className="absolute left-24 top-0 -translate-y-1/2 z-10 bg-background px-2 h-5 flex items-center text-xs font-medium text-foreground pointer-events-none"
            >
              Telephone
            </Label>
            {isPhonePartiallyEntered && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-1">Please enter a valid phone number</p>
            )}
          </div>
        </div>

      
      {/* Email Verification */}
      {isFormComplete && !bookingData.emailVerified && (bookingStep === 'details' || bookingStep === 'verify') && (
        <div className="bg-white border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold">Email Verification Required</h3>
              <p className="text-sm text-muted-foreground">
                We'll send a 6-digit code to {bookingData.customerDetails.email}
              </p>
            </div>
          </div>
            
            {!codeSent ? (
              <Button
                onClick={sendVerificationCode}
                disabled={sendingCode}
                className="w-full bg-primary hover:bg-primary/90"
              >
                {sendingCode ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending Code...
                  </>
                ) : (
                  'Send Verification Code'
                )}
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verification">Enter 6-Digit Code</Label>
                  <div className="flex gap-2">
                    <Input
                      id="verification"
                      type="text"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      className="text-center text-2xl font-mono tracking-[0.5em]"
                    />
                  </div>
                </div>
                
                <Button
                  onClick={verifyCode}
                  disabled={verificationCode.length !== 6 || verifying}
                  className="w-full"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Verifying & Creating Booking...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Verify & Continue
                    </>
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={sendVerificationCode}
                  disabled={sendingCode}
                  className="w-full"
                >
                  Resend Code
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Payment Section - shows after email verification when payment is required */}
        {bookingStep === 'payment' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white border border-border rounded-lg p-3">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>Email verified successfully</span>
            </div>
            <BookingPayment
              business={business}
              bookingData={bookingData}
              onPaymentSuccess={handlePaymentSuccess}
            />
          </div>
        )}

        {/* Terms and Conditions */}
        <div className="border border-border rounded-lg p-4 bg-white">
          <div className="flex items-start justify-between gap-3 mb-3">
            <p className="text-sm text-muted-foreground">By proceeding with this booking, you agree to our terms and conditions</p>
            <Dialog>
              <DialogTrigger asChild>
                <button className="flex-shrink-0 p-1 hover:bg-muted rounded-full transition-colors">
                  <Info className="h-5 w-5 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Terms and Conditions</DialogTitle>
                  <DialogDescription>
                    Please read these terms carefully before booking
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 text-sm">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">1. Booking and Confirmation</h3>
                    <p className="text-muted-foreground">
                      All bookings are subject to availability. You will receive a confirmation email once your booking is confirmed. 
                      Please ensure all details provided are accurate.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">2. Cancellation Policy</h3>
                    <p className="text-muted-foreground mb-2">
                      Cancellations must be made at least 24 hours before your scheduled appointment. Late cancellations or no-shows 
                      may result in charges.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                      <li>Free cancellation up to 24 hours before appointment</li>
                      <li>50% charge for cancellations within 24 hours</li>
                      <li>100% charge for no-shows</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">3. Payment Terms</h3>
                    <p className="text-muted-foreground">
                      Payment is required at the time of booking. All prices are inclusive of applicable taxes. 
                      Deposits are non-refundable unless the service provider cancels your appointment.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">4. Service Changes</h3>
                    <p className="text-muted-foreground">
                      The service provider reserves the right to modify, reschedule, or cancel appointments due to unforeseen circumstances. 
                      You will be notified promptly and offered alternative arrangements or a full refund.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">5. Privacy Policy</h3>
                    <p className="text-muted-foreground">
                      Your personal information will be used solely for booking purposes and will not be shared with third parties 
                      without your consent. We comply with all applicable data protection regulations.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">6. Liability</h3>
                    <p className="text-muted-foreground">
                      The service provider will take all reasonable care during the provision of services. However, they are not 
                      liable for any indirect or consequential losses arising from the service.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">7. Customer Responsibilities</h3>
                    <p className="text-muted-foreground mb-2">
                      As a customer, you agree to:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                      <li>Arrive on time for your appointment</li>
                      <li>Provide accurate contact and health information</li>
                      <li>Inform us of any allergies or medical conditions</li>
                      <li>Respect the service provider's policies and staff</li>
                    </ul>
                  </div>
                  
                  <div className="pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground italic">
                      By proceeding with your booking, you acknowledge that you have read, understood, and agree to be bound by these terms and conditions.
                    </p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Slot Conflict Dialog */}
      <Dialog open={showConflictDialog} onOpenChange={setShowConflictDialog}>
        <DialogContent className="sm:max-w-md p-0 gap-0 rounded-2xl overflow-hidden mx-4 sm:mx-0">
          {/* Header with business logo */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 p-6 pb-4">
            <div className="flex items-center gap-3 mb-4">
              {business?.logo_url ? (
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shadow-sm">
                  <img 
                    src={business.logo_url} 
                    alt={business.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-semibold text-lg">
                    {business?.name?.charAt(0) || 'B'}
                  </span>
                </div>
              )}
              <div>
                <h3 className="font-semibold text-gray-900">{business?.name}</h3>
                <p className="text-sm text-gray-600">Booking Conflict</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span className="font-medium">Time Slot No Longer Available</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 pt-4">
            <div className="mb-6">
              <p className="text-foreground mb-3">
                <span className="font-medium">
                  {format(new Date(bookingData.selectedDateTime), 'EEEE, do MMMM')} at {format(new Date(bookingData.selectedDateTime), 'h:mm a')}
                </span>
                {' '}has been booked by another customer.
              </p>
              <p className="text-sm text-muted-foreground">
                Please select a different time slot to continue with your booking.
              </p>
            </div>

            <div className="space-y-3">
              <Button 
                onClick={() => {
                  setShowConflictDialog(false);
                  window.dispatchEvent(new CustomEvent('goToTimeSelection'));
                }}
                className="w-full rounded-xl h-12 font-medium"
              >
                Choose New Time
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowConflictDialog(false)}
                className="w-full rounded-xl h-12 font-medium"
              >
                Cancel Booking
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};