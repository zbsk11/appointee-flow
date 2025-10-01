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

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (userError || !user) {
      throw new Error('Invalid user token');
    }

    const { businessId } = await req.json();

    if (!businessId) {
      throw new Error('Missing business ID');
    }

    // Verify user is member of this business
    const { data: membership } = await supabase
      .from('business_members')
      .select('*')
      .eq('user_id', user.id)
      .eq('business_id', businessId)
      .single();

    if (!membership) {
      throw new Error('Not authorized for this business');
    }

    // Get business details
    const { data: business } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', businessId)
      .single();

    if (!business) {
      throw new Error('Business not found');
    }

    // Check if account already exists
    const { data: existingStripe } = await supabase
      .from('business_stripe')
      .select('*')
      .eq('business_id', businessId)
      .maybeSingle();

    if (existingStripe?.stripe_account_id) {
      return new Response(
        JSON.stringify({ 
          error: 'Stripe account already exists',
          accountId: existingStripe.stripe_account_id 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Creating Stripe Express account for business:', businessId);

    // Generate business profile URL on Reservet platform
    const businessProfileUrl = business.slug 
      ? `https://reservet.app/${business.slug}`
      : `https://reservet.app/business/${businessId}`;

    // Create Express connected account
    const account = await stripe.accounts.create({
      type: 'express',
      country: business.country || 'GB',
      email: business.email || user.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: 'individual',
      business_profile: {
        name: business.name,
        url: businessProfileUrl, // Use Reservet profile URL
        mcc: '7230', // Barber and beauty shops
      },
      metadata: {
        business_id: businessId,
        user_id: user.id,
        platform: 'reservet',
      },
    });

    console.log('Stripe account created:', account.id);

    // Store in database
    const { error: insertError } = await supabase
      .from('business_stripe')
      .upsert({
        business_id: businessId,
        stripe_account_id: account.id,
        default_currency: 'GBP',
      });

    if (insertError) {
      console.error('Error storing Stripe account:', insertError);
      throw insertError;
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        accountId: account.id,
        detailsSubmitted: account.details_submitted,
        chargesEnabled: account.charges_enabled,
        payoutsEnabled: account.payouts_enabled,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in create-stripe-account:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
