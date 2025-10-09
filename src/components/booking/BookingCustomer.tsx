import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Mail, Phone, User, Check, Loader2, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { BookingPayment } from './BookingPayment';
import { format } from 'date-fns';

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
      
      // Create appointment
      await createAppointment();
      
    } catch (error: any) {
      console.error('Error verifying code:', error);
      toast.error('Failed to verify code');
    } finally {
      setVerifying(false);
    }
  };

  const createAppointment = async () => {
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
      const { data, error } = await supabase.functions.invoke('create-appointment', {
        body: {
          email: bookingData.customerDetails.email,
          fullName: bookingData.customerDetails.name,
          phone: bookingData.customerDetails.phone,
          businessId: bookingData.businessId,
          serviceId: bookingData.selectedServices[0].id,
          staffId: bookingData.businessId, // TODO: Add staff selection
          startAt: bookingData.selectedDateTime,
          endAt: new Date(
            new Date(bookingData.selectedDateTime).getTime() +
            totalDuration * 60000
          ).toISOString(),
          selectedAddons: bookingData.selectedAddons || [],
          totalPrice,
          notesCustomer: bookingData.customerDetails.notes,
          marketingOptIn: false,
          verificationCode,
        }
      });

      if (error || !data?.success) {
        // Handle slot unavailable error specially
        if (data?.code === 'SLOT_UNAVAILABLE') {
          toast.error(data.error || 'This time slot is no longer available');
          // Go back to date/time selection
          window.location.reload();
          return;
        }
        throw new Error(data?.error || error?.message || 'Failed to create appointment');
      }

      setAppointmentId(data.appointmentId);

      // Check if payment is required based on backend response
      if (!data.requiresPayment) {
        // No payment required, send confirmation immediately
        await sendConfirmationEmail(data.appointmentId);
        setBookingStep('complete');
        onBookingComplete();
        toast.success('Booking confirmed!');
      } else {
        // Payment required - set step to payment
        setBookingStep('payment');
        toast.info('Please complete payment to confirm your booking');
      }
      
    } catch (error: any) {
      console.error('Error creating appointment:', error);
      toast.error(error.message || 'Failed to create booking');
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

  const handlePaymentSuccess = async () => {
    if (appointmentId) {
      await sendConfirmationEmail(appointmentId);
    }
    setBookingStep('complete');
    onBookingComplete();
    toast.success('Payment successful! Booking confirmed.');
  };

  const isFormComplete = 
    bookingData.customerDetails.name.trim() !== '' &&
    bookingData.customerDetails.email.trim() !== '' &&
    bookingData.customerDetails.phone.trim() !== '';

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

        <div className="bg-card border border-border rounded-xl p-6">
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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Your details</h2>
      
      <div className="space-y-6">
        {/* Customer Details Form */}
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              value={bookingData.customerDetails.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter your full name"
              className="glass-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={bookingData.customerDetails.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Enter your email address"
              className="glass-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              value={bookingData.customerDetails.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Enter your phone number"
              className="glass-input"
            />
          </div>
        </div>

      
      {/* Email Verification */}
      {isFormComplete && !bookingData.emailVerified && (bookingStep === 'details' || bookingStep === 'verify') && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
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
        {bookingStep === 'payment' && appointmentId && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-card border border-border rounded-lg p-3">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>Email verified successfully</span>
            </div>
            <BookingPayment
              business={business}
              bookingData={bookingData}
              appointmentId={appointmentId}
              onPaymentSuccess={handlePaymentSuccess}
            />
          </div>
        )}

        {/* Terms and Conditions */}
        <div className="text-sm text-muted-foreground glass-card p-4">
          <p className="mb-2">By proceeding with this booking, you agree to:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Our cancellation policy</li>
            <li>Terms and conditions</li>
            <li>Privacy policy</li>
          </ul>
        </div>
      </div>
    </div>
  );
};