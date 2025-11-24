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

    const { accountId } = await req.json();

    if (!accountId) {
      throw new Error('Missing account ID');
    }

    console.log('Fetching account status for:', accountId);

    // Get account details from Stripe
    const account = await stripe.accounts.retrieve(accountId);

    // Get balance
    const balance = await stripe.balance.retrieve({
      stripeAccount: accountId,
    });

    // Get the most recent payout
    const payouts = await stripe.payouts.list(
      { limit: 1 },
      { stripeAccount: accountId }
    );

    const lastPayout = payouts.data.length > 0 ? payouts.data[0] : null;

    return new Response(
      JSON.stringify({ 
        account: {
          id: account.id,
          chargesEnabled: account.charges_enabled,
          payoutsEnabled: account.payouts_enabled,
          detailsSubmitted: account.details_submitted,
          defaultCurrency: account.default_currency,
          email: account.email,
          requirements: {
            currentlyDue: account.requirements?.currently_due || [],
            eventuallyDue: account.requirements?.eventually_due || [],
            pastDue: account.requirements?.past_due || [],
            pendingVerification: account.requirements?.pending_verification || [],
          },
          payoutsSchedule: account.settings?.payouts?.schedule,
        },
        balance: {
          available: balance.available,
          pending: balance.pending,
        },
        lastPayout: lastPayout ? {
          id: lastPayout.id,
          amount: lastPayout.amount,
          currency: lastPayout.currency,
          status: lastPayout.status,
          arrivalDate: lastPayout.arrival_date,
          created: lastPayout.created,
        } : null,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in get-stripe-account-status:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
