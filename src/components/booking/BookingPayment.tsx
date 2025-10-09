import React, { useState, useEffect } from 'react';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard, Loader2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface BookingPaymentProps {
  business: any;
  bookingData: any;
  appointmentId: string;
  onPaymentSuccess: () => void;
}

const PaymentForm = ({ appointmentId, onPaymentSuccess }: { appointmentId: string; onPaymentSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [paymentElementReady, setPaymentElementReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !paymentElementReady) {
      toast.error('Please wait for payment form to load');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/booking-confirmed?appointmentId=${appointmentId}`,
        },
        redirect: 'if_required',
      });

      if (error) {
        setError(error.message || 'Payment failed');
        toast.error(error.message || 'Payment failed');
        setProcessing(false);
      } else {
        toast.success('Payment successful!');
        onPaymentSuccess();
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setError('Payment failed. Please try again.');
      toast.error('Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement 
        onReady={() => {
          setPaymentElementReady(true);
          setError(null);
        }}
        onLoadError={(event) => {
          console.error('Payment Element load error:', event);
          setError('Failed to load payment form. Please refresh the page.');
          toast.error('Failed to load payment form');
        }}
        options={{
          layout: 'tabs',
          wallets: {
            applePay: 'auto',
            googlePay: 'auto'
          }
        }}
      />
      
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      
      <Button 
        type="submit" 
        disabled={!stripe || !paymentElementReady || processing}
        className="w-full h-12 text-base"
      >
        {!paymentElementReady ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Loading payment form...
          </>
        ) : processing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4 mr-2" />
            Complete Booking & Pay
          </>
        )}
      </Button>

      <div className="text-xs text-center text-muted-foreground">
        <ShieldCheck className="w-3 h-3 inline mr-1" />
        Secured by Stripe · Your payment info is encrypted
      </div>
    </form>
  );
};

export const BookingPayment = ({ business, bookingData, appointmentId, onPaymentSuccess }: BookingPaymentProps) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);

  useEffect(() => {
    if (appointmentId) {
      createPaymentIntent();
    }
  }, [appointmentId]);

  const createPaymentIntent = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('create-payment-intent', {
        body: { appointmentId }
      });

      if (error) throw error;

      setClientSecret(data.clientSecret);
      setPaymentAmount(data.amount / 100); // Convert from cents

      // Use the correct publishable key based on whether business has connected Stripe
      const publishableKey = data.publishableKey || import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
      
      if (!publishableKey) {
        throw new Error('No Stripe publishable key available. Please connect your Stripe account.');
      }

      setStripePromise(loadStripe(publishableKey));
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      toast.error(error.message || 'Failed to initialize payment');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!clientSecret || !stripePromise) {
    return (
      <Card className="bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800">
        <CardContent className="p-6">
          <p className="text-red-600 dark:text-red-400 text-center">
            Unable to initialize payment. Please try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#667eea',
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      colorDanger: '#ef4444',
      fontFamily: 'system-ui, sans-serif',
      borderRadius: '8px',
    },
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Payment Required</h3>
            <p className="text-sm text-muted-foreground">
              Amount to pay: <span className="font-bold text-blue-600">£{paymentAmount.toFixed(2)}</span>
            </p>
          </div>
        </div>

        <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
          <PaymentForm appointmentId={appointmentId} onPaymentSuccess={onPaymentSuccess} />
        </Elements>

        <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/50 rounded-lg border border-blue-200 dark:border-blue-800 mt-4">
          <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="text-xs text-blue-700 dark:text-blue-300">
            <strong>Supports:</strong> Apple Pay, Google Pay, and all major credit/debit cards
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
