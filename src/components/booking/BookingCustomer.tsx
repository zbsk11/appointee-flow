import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Mail, Phone, User, Check, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { BookingPayment } from './BookingPayment';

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

      // Try to insert customer first
      let customerId: string | null = null;
      const { data: inserted, error: insertError } = await supabase
        .from('customers')
        .insert({
          email: bookingData.customerDetails.email,
          full_name: bookingData.customerDetails.name,
          phone: bookingData.customerDetails.phone,
        })
        .select('id')
        .maybeSingle();

      if (insertError) {
        // If unique violation, fetch existing customer id
        // PostgREST returns code '23505' for unique constraint violations
        if ((insertError as any).code === '23505') {
          const { data: existing, error: selectError } = await supabase
            .from('customers')
            .select('id')
            .eq('email', bookingData.customerDetails.email)
            .maybeSingle();
          if (selectError || !existing) throw selectError || new Error('Customer lookup failed');
          customerId = existing.id;
        } else {
          throw insertError;
        }
      } else if (inserted) {
        customerId = inserted.id;
      }

      if (!customerId) throw new Error('Unable to resolve customer id');

      // Create appointment
      const { data: appointment, error: appointmentError } = await supabase
        .from('appointments')
        .insert([{
          business_id: bookingData.businessId,
          customer_id: customerId,
          service_id: bookingData.selectedServices[0].id,
          staff_id: bookingData.businessId, // TODO: Add staff selection
          start_at: bookingData.selectedDateTime,
          end_at: new Date(
            new Date(bookingData.selectedDateTime).getTime() +
            bookingData.selectedServices[0].duration_min * 60000
          ).toISOString(),
          total_price: totalPrice,
          status: 'pending',
          source: 'online',
        }])
        .select('id')
        .single();

      if (appointmentError) throw appointmentError;

      setAppointmentId(appointment.id);

      // Check if payment is required
      const paymentMethod = (business as any).payment_method || 'pay_at_venue';
      
      if (paymentMethod === 'pay_at_venue' || !paymentRequired) {
        // No payment required, send confirmation immediately
        await sendConfirmationEmail(appointment.id);
        setBookingStep('complete');
        toast.success('Booking confirmed!');
      } else {
        // Payment required - set step to payment
        setBookingStep('payment');
        toast.info('Please complete payment to confirm your booking');
      }
      
    } catch (error: any) {
      console.error('Error creating appointment:', error);
      toast.error('Failed to create booking');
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
    toast.success('Payment successful! Booking confirmed.');
  };

  const isFormComplete = 
    bookingData.customerDetails.name.trim() !== '' &&
    bookingData.customerDetails.email.trim() !== '' &&
    bookingData.customerDetails.phone.trim() !== '';

  const paymentRequired = business && ((business as any).payment_method === 'deposit' || (business as any).payment_method === 'full_payment');

  if (bookingStep === 'complete') {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
        <p className="text-muted-foreground mb-4">
          A confirmation email has been sent to {bookingData.customerDetails.email}
        </p>
        <p className="text-sm text-muted-foreground">Redirecting...</p>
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