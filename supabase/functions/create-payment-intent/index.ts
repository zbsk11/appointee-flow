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

    const supabase = createClient(supabaseUrl, supabaseKey);
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const { appointmentId } = await req.json();

    if (!appointmentId) {
      throw new Error('Missing appointment ID');
    }

    // Fetch appointment with business and customer details including Stripe publishable key
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select(`
        *,
        businesses!inner (
          id,
          name,
          payment_method,
          deposit_amount,
          business_stripe (stripe_account_id, stripe_publishable_key)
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
    const stripeAccount = business.business_stripe?.[0];

    // Detect if we're using a Stripe test key (sk_test_...) to allow platform charges in test mode
    const isTestKey = stripeSecretKey.startsWith('sk_test_');

    // Calculate amounts
    const totalAmount = Math.round(Number(appointment.total_price) * 100); // Convert to cents
    let chargeAmount = totalAmount;

    if (business.payment_method === 'deposit') {
      // Use fixed deposit amount from business settings (convert from GBP to cents)
      const depositAmountCents = Math.round((business.deposit_amount || 10) * 100);
      chargeAmount = Math.max(depositAmountCents, 1000); // Ensure minimum £10
    }

    // Calculate 1% platform fee (only applicable when charging through a connected account)
    let platformFeeAmount = Math.round(chargeAmount * 0.01);

    console.log('Creating payment intent:', {
      appointmentId,
      totalAmount,
      chargeAmount,
      platformFeeAmount,
      connectedAccountId: stripeAccount?.stripe_account_id,
      isTestKey,
    });

    // Create payment intent
    let paymentIntent;
    if (stripeAccount?.stripe_account_id) {
      // Connected account present: create PI on the connected account and apply platform fee
      paymentIntent = await stripe.paymentIntents.create({
        amount: chargeAmount,
        currency: 'gbp',
        application_fee_amount: platformFeeAmount,
        metadata: {
          appointment_id: appointmentId,
          business_id: business.id,
          customer_name: appointment.customers.full_name,
          service_name: appointment.services?.name || 'Booking',
        },
        description: `Booking: ${appointment.services?.name || 'Service'} - ${appointment.customers.full_name}`,
      }, {
        stripeAccount: stripeAccount.stripe_account_id,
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
    await supabase
      .from('payments')
      .insert({
        business_id: business.id,
        appointment_id: appointmentId,
        kind: 'payment',
        amount: chargeAmount / 100,
        platform_fee_amount: platformFeeAmount / 100,
        net_amount_to_business: (chargeAmount - platformFeeAmount) / 100,
        currency: 'GBP',
        status: 'pending',
        stripe_payment_intent: paymentIntent.id,
      });

    // Return the appropriate publishable key
    // If connected account exists and has a publishable key, use that
    // Otherwise, fall back to platform key
    const publishableKey = stripeAccount?.stripe_publishable_key || null;

    return new Response(
      JSON.stringify({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: chargeAmount,
        platformFee: platformFeeAmount,
        publishableKey,
        requiresConnectedAccountKey: !!stripeAccount?.stripe_account_id,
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
