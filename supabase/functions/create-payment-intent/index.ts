import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')!;
    const stripePublishableKey = Deno.env.get('STRIPE_PUBLISHABLE_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const { appointmentId } = await req.json();

    if (!appointmentId) {
      throw new Error('Missing appointment ID');
    }

    // Fetch appointment with business and customer details
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select(`
        *,
        businesses!inner (
          id,
          name,
          payment_method,
          deposit_amount,
          business_stripe (stripe_account_id)
        ),
        customers!inner (
          full_name,
          email
        ),
        services (
          name
        )
      `)
      .eq('id', appointmentId)
      .single();

    if (appointmentError || !appointment) {
      throw new Error('Appointment not found');
    }

    const business = appointment.businesses;

    // Fetch connected Stripe account for the business explicitly (avoid relying on FK-based nested selects)
    const { data: stripeInfo, error: stripeInfoError } = await supabase
      .from('business_stripe')
      .select('stripe_account_id')
      .eq('business_id', business.id)
      .maybeSingle();

    if (stripeInfoError) {
      console.error('Error fetching business_stripe:', stripeInfoError);
    }

    const connectedAccountId = stripeInfo?.stripe_account_id || null;

    // Detect if we're using a Stripe test key (sk_test_...) to allow platform charges in test mode
    const isTestKey = stripeSecretKey.startsWith('sk_test_');

    // Calculate amounts
    const totalAmount = Math.round(Number(appointment.total_price) * 100); // Convert to cents
    let chargeAmount = totalAmount;
    let paymentKind: 'deposit' | 'full' = 'full';

    if (business.payment_method === 'deposit') {
      // Use fixed deposit amount from business settings (convert from GBP to cents)
      const depositAmountCents = Math.round((business.deposit_amount || 10) * 100);
      chargeAmount = Math.max(depositAmountCents, 1000); // Ensure minimum £10
      paymentKind = 'deposit';
    }

    // Calculate 1% platform fee (only applicable when charging through a connected account)
    let platformFeeAmount = Math.round(chargeAmount * 0.01);

    console.log('Creating payment intent:', {
      appointmentId,
      totalAmount,
      chargeAmount,
      platformFeeAmount,
      connectedAccountId,
      isTestKey,
    });

    // Create payment intent
    let paymentIntent;
    if (connectedAccountId) {
      // Connected account present: create PI on the PLATFORM with destination to the connected account
      // This is a destination charge so funds go to the business; we collect 1% application fee on the platform
      paymentIntent = await stripe.paymentIntents.create({
        amount: chargeAmount,
        currency: 'gbp',
        application_fee_amount: platformFeeAmount,
        transfer_data: {
          destination: connectedAccountId,
        },
        metadata: {
          appointment_id: appointmentId,
          business_id: business.id,
          customer_name: appointment.customers.full_name,
          service_name: appointment.services?.name || 'Booking',
        },
        description: `Booking: ${appointment.services?.name || 'Service'} - ${appointment.customers.full_name}`,
      });
    } else if (isTestKey) {
      // TEST MODE FALLBACK: No connected account -> create PI on platform account without application fee
      platformFeeAmount = 0;
      paymentIntent = await stripe.paymentIntents.create({
        amount: chargeAmount,
        currency: 'gbp',
        metadata: {
          appointment_id: appointmentId,
          business_id: business.id,
          customer_name: appointment.customers.full_name,
          service_name: appointment.services?.name || 'Booking',
          note: 'TEST_MODE_PLATFORM_CHARGE_NO_CONNECT',
        },
        description: `Booking (TEST MODE): ${appointment.services?.name || 'Service'} - ${appointment.customers.full_name}`,
      });
    } else {
      throw new Error('Business has not connected Stripe');
    }

    // Store payment record
    console.log('Creating payment record:', {
      business_id: business.id,
      appointment_id: appointmentId,
      amount: chargeAmount / 100,
      platform_fee: platformFeeAmount / 100,
      payment_intent: paymentIntent.id
    });

    const { data: paymentRecord, error: paymentError } = await supabase
      .from('payments')
      .insert({
        business_id: business.id,
        appointment_id: appointmentId,
        kind: paymentKind,
        amount: chargeAmount / 100,
        platform_fee_amount: platformFeeAmount / 100,
        net_amount_to_business: (chargeAmount - platformFeeAmount) / 100,
        currency: 'GBP',
        status: 'pending',
        stripe_payment_intent: paymentIntent.id,
      })
      .select()
      .single();

    if (paymentError) {
      console.error('Failed to create payment record:', paymentError);
      throw new Error('Failed to create payment record');
    }

    console.log('Payment record created successfully:', paymentRecord.id);

    // Return client secret and platform publishable key
    // The payment is automatically routed to the connected account via stripeAccount parameter
    return new Response(
      JSON.stringify({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: chargeAmount,
        platformFee: platformFeeAmount,
        publishableKey: stripePublishableKey,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
