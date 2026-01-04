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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')!;
    const webhookSecret = Deno.env.get('STRIPE_SUBSCRIPTION_WEBHOOK_SECRET');

    const supabase = createClient(supabaseUrl, supabaseKey);
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    let event: Stripe.Event;

    if (webhookSecret && signature) {
      try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return new Response(
          JSON.stringify({ error: 'Invalid signature' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } else {
      event = JSON.parse(body);
    }

    console.log('Received subscription webhook event:', event.type);

    // Handle different event types
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        
        console.log('Processing subscription change:', {
          subscriptionId: subscription.id,
          customerId,
          status: subscription.status,
          planId: subscription.items.data[0]?.price.id
        });

        // Find business by Stripe customer ID
        const { data: business, error: findError } = await supabase
          .from('businesses')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (findError) {
          console.error('Error finding business:', findError);
          // This might be okay if the customer doesn't exist yet
          break;
        }

        // Extract plan name from subscription metadata
        const plan = subscription.metadata?.plan || 'premium';
        
        console.log('Extracted plan from metadata:', plan);

        // Update business subscription plan
        const { error: updateError } = await supabase
          .from('businesses')
          .update({
            subscription_plan: plan,
            subscription_status: subscription.status,
            stripe_subscription_id: subscription.id,
          })
          .eq('id', business.id);

        if (updateError) {
          console.error('Error updating business subscription:', updateError);
        } else {
          console.log('Business subscription updated:', {
            businessId: business.id,
            plan: planName,
            status: subscription.status
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        console.log('Processing subscription cancellation:', {
          subscriptionId: subscription.id,
          customerId
        });

        // Find business and downgrade to free plan
        const { data: business, error: findError } = await supabase
          .from('businesses')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (findError) {
          console.error('Error finding business:', findError);
          break;
        }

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

        const { error: updateError } = await supabase
          .from('businesses')
          .update({
            subscription_plan: 'basic_monthly',
            subscription_status: 'canceled',
            stripe_subscription_id: null,
          })
          .eq('id', business.id);

        if (updateError) {
          console.error('Error canceling business subscription:', updateError);
        } else {
          console.log('Business subscription canceled:', business.id);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        console.log('Invoice payment succeeded:', {
          invoiceId: invoice.id,
          customerId,
          amount: invoice.amount_paid,
          subscriptionId: invoice.subscription
        });

        // You could log this payment or send a receipt email here
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        console.log('Invoice payment failed:', {
          invoiceId: invoice.id,
          customerId,
          subscriptionId: invoice.subscription
        });

        // Find business and potentially suspend service
        const { data: business, error: findError } = await supabase
          .from('businesses')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (findError) {
          console.error('Error finding business:', findError);
          break;
        }

        const { error: updateError } = await supabase
          .from('businesses')
          .update({
            subscription_status: 'past_due',
          })
          .eq('id', business.id);

        if (updateError) {
          console.error('Error updating business status:', updateError);
        } else {
          console.log('Business marked as past_due:', business.id);
        }

        // Get business owner to create notification
        const { data: businessMember } = await supabase
          .from('business_members')
          .select('user_id')
          .eq('business_id', business.id)
          .eq('role', 'owner')
          .single();

        if (businessMember?.user_id) {
          const { error: notificationError } = await supabase
            .from('notifications')
            .insert({
              user_id: businessMember.user_id,
              business_id: business.id,
              type: 'billing_issue',
              title: 'Payment Failed',
              message: 'Your subscription payment failed. Please update your payment method to avoid service interruption.',
              metadata: {
                invoice_id: invoice.id,
                amount: invoice.amount_due,
                currency: invoice.currency
              }
            });

          if (notificationError) {
            console.error('Error creating billing notification:', notificationError);
          } else {
            console.log('Billing issue notification created for business owner');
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
    console.error('Error processing subscription webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
