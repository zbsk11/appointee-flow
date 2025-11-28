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
    const authHeader = req.headers.get('Authorization')!;

    const supabase = createClient(supabaseUrl, supabaseKey);
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    // Get user from auth token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const { subscriptionId } = await req.json();

    if (!subscriptionId) {
      throw new Error('Subscription ID is required');
    }

    console.log('Canceling subscription:', subscriptionId);

    // Get business to verify ownership
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('id, stripe_subscription_id')
      .eq('user_id', user.id)
      .eq('stripe_subscription_id', subscriptionId)
      .single();

    if (businessError || !business) {
      throw new Error('Business not found or subscription mismatch');
    }

    // Cancel the Stripe subscription
    const canceledSubscription = await stripe.subscriptions.cancel(subscriptionId);
    
    console.log('Stripe subscription canceled:', canceledSubscription.id);

    // Remove from any shops
    const { error: shopRemovalError } = await supabase
      .from('shop_members')
      .delete()
      .eq('business_id', business.id);

    if (shopRemovalError) {
      console.error('Error removing from shops:', shopRemovalError);
    } else {
      console.log('Removed business from all shops');
    }

    // Disable all smart pricing rules
    const { error: pricingError } = await supabase
      .from('pricing_rules')
      .update({ active: false })
      .eq('business_id', business.id);

    if (pricingError) {
      console.error('Error disabling pricing rules:', pricingError);
    } else {
      console.log('Disabled all pricing rules');
    }

    // Update business subscription status
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        subscription_plan: 'basic_monthly',
        subscription_status: 'canceled',
        stripe_subscription_id: null,
      })
      .eq('id', business.id);

    if (updateError) {
      console.error('Error updating business:', updateError);
      throw updateError;
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Subscription canceled successfully'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error canceling subscription:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});