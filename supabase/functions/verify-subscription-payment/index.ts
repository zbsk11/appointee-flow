import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!stripeSecretKey || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables');
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { sessionId } = await req.json();

    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    console.log('Verifying payment for session:', sessionId);

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription', 'customer'],
    });

    console.log('Session retrieved:', {
      id: session.id,
      payment_status: session.payment_status,
      status: session.status,
      customer: session.customer,
      subscription: session.subscription,
    });

    // Verify payment was successful
    if (session.payment_status !== 'paid') {
      return new Response(
        JSON.stringify({ 
          verified: false, 
          message: 'Payment not completed' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Get user email from session metadata
    const userEmail = session.metadata?.email || session.customer_email;
    const plan = session.metadata?.plan || 'premium';

    if (!userEmail) {
      throw new Error('User email not found in session');
    }

    console.log('Updating subscription for user:', userEmail);

    // Get subscription details if available
    let subscriptionId = null;
    let customerId = null;

    if (typeof session.subscription === 'string') {
      subscriptionId = session.subscription;
    } else if (session.subscription && typeof session.subscription === 'object') {
      subscriptionId = session.subscription.id;
    }

    if (typeof session.customer === 'string') {
      customerId = session.customer;
    } else if (session.customer && typeof session.customer === 'object') {
      customerId = session.customer.id;
    }

    // Update the business subscription in the database
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        subscription_plan: plan,
        subscription_status: 'active',
        stripe_subscription_id: subscriptionId,
        stripe_customer_id: customerId,
      })
      .match({ email: userEmail });

    if (updateError) {
      console.error('Error updating business:', updateError);
      throw updateError;
    }

    console.log('Successfully updated subscription for:', userEmail);

    return new Response(
      JSON.stringify({ 
        verified: true,
        plan: plan,
        message: 'Subscription activated successfully'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error verifying payment:', error);
    return new Response(
      JSON.stringify({ 
        verified: false,
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
