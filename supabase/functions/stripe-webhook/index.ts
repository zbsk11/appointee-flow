import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('=== STRIPE WEBHOOK CALLED ===');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')!;
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    console.log('Webhook secret configured:', !!webhookSecret);

    const supabase = createClient(supabaseUrl, supabaseKey);
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    console.log('Signature present:', !!signature);

    let event: Stripe.Event;

    if (webhookSecret && signature) {
      // Verify webhook signature
      try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
        console.log('Webhook signature verified successfully');
      } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return new Response(
          JSON.stringify({ error: 'Invalid signature' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } else {
      console.log('WARNING: Processing webhook without signature verification (test mode)');
      event = JSON.parse(body);
    }

    console.log('=== WEBHOOK EVENT ===');
    console.log('Event type:', event.type);
    console.log('Event ID:', event.id);

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const appointmentId = paymentIntent.metadata.appointment_id;

        console.log('Processing payment success:', {
          paymentIntentId: paymentIntent.id,
          appointmentId,
          amount: paymentIntent.amount,
          applicationFeeAmount: paymentIntent.application_fee_amount,
          stripeAccount: event.account // This shows which connected account the payment is for
        });

        if (appointmentId) {
          // Update payment status
          const { error: paymentError } = await supabase
            .from('payments')
            .update({
              status: 'succeeded',
              stripe_charge_id: paymentIntent.latest_charge as string,
            })
            .eq('stripe_payment_intent', paymentIntent.id);

          if (paymentError) {
            console.error('Error updating payment:', paymentError);
          } else {
            console.log('Payment record updated successfully');
          }

          // Update appointment with deposit amount
          const { error: appointmentError } = await supabase
            .from('appointments')
            .update({
              deposit_amount: paymentIntent.amount / 100,
              status: 'confirmed',
            })
            .eq('id', appointmentId);

          if (appointmentError) {
            console.error('Error updating appointment:', appointmentError);
          } else {
            console.log('Appointment confirmed for:', appointmentId);
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const appointmentId = paymentIntent.metadata.appointment_id;

        if (appointmentId) {
          await supabase
            .from('payments')
            .update({ status: 'failed' })
            .eq('stripe_payment_intent', paymentIntent.id);

          console.log('Payment failed for appointment:', appointmentId);
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        const paymentIntent = charge.payment_intent as string;

        if (paymentIntent) {
          // Create refund record
          const { data: originalPayment } = await supabase
            .from('payments')
            .select('*')
            .eq('stripe_payment_intent', paymentIntent)
            .single();

          if (originalPayment) {
            await supabase
              .from('payments')
              .insert({
                business_id: originalPayment.business_id,
                appointment_id: originalPayment.appointment_id,
                kind: 'refund',
                amount: -(charge.amount_refunded / 100),
                platform_fee_amount: 0,
                net_amount_to_business: -(charge.amount_refunded / 100),
                currency: 'GBP',
                status: 'succeeded',
                stripe_charge_id: charge.id,
                stripe_refund_id: charge.refunds?.data[0]?.id,
              });

            await supabase
              .from('payments')
              .update({ status: 'refunded' })
              .eq('stripe_payment_intent', paymentIntent);

            console.log('Refund processed for payment:', paymentIntent);
          }
        }
        break;
      }

      default:
        console.log('Unhandled event type:', event.type);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
