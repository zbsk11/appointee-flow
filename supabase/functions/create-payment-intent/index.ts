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

    const { businessId, customerId, customerName, serviceName, totalPrice, startAt, endAt } = await req.json();

    if (!businessId || !totalPrice) {
      throw new Error('Missing required fields');
    }

    // Fetch business details
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select(`
        id,
        name,
        payment_method,
        deposit_amount
      `)
      .eq('id', businessId)
      .single();

    if (businessError || !business) {
      throw new Error('Business not found');
    }

    // Fetch connected Stripe account
    const { data: stripeInfo } = await supabase
      .from('business_stripe')
      .select('stripe_account_id')
      .eq('business_id', business.id)
      .maybeSingle();

    const connectedAccountId = stripeInfo?.stripe_account_id || null;
    const isTestKey = stripeSecretKey.startsWith('sk_test_');

    // Calculate amounts
    const totalAmount = Math.round(Number(totalPrice) * 100);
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
      businessId,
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
          business_id: business.id,
          customer_id: customerId,
          customer_name: customerName,
          service_name: serviceName,
          start_at: startAt,
          end_at: endAt,
        },
        description: `Booking: ${serviceName} - ${customerName}`,
      });
    } else if (isTestKey) {
      // TEST MODE FALLBACK: No connected account -> create PI on platform account without application fee
      platformFeeAmount = 0;
      paymentIntent = await stripe.paymentIntents.create({
        amount: chargeAmount,
        currency: 'gbp',
        metadata: {
          business_id: business.id,
          customer_id: customerId,
          customer_name: customerName,
          service_name: serviceName,
          start_at: startAt,
          end_at: endAt,
          note: 'TEST_MODE_PLATFORM_CHARGE_NO_CONNECT',
        },
        description: `Booking (TEST MODE): ${serviceName} - ${customerName}`,
      });
    } else {
      throw new Error('Business has not connected Stripe');
    }

    console.log('Payment intent created:', paymentIntent.id);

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
