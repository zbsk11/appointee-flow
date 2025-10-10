-- Add subscription tracking columns to businesses table
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active',
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT;

-- Add index for faster lookups by Stripe customer ID
CREATE INDEX IF NOT EXISTS idx_businesses_stripe_customer_id 
ON public.businesses(stripe_customer_id);

COMMENT ON COLUMN public.businesses.stripe_customer_id IS 'Stripe customer ID for subscription billing';
COMMENT ON COLUMN public.businesses.subscription_status IS 'Stripe subscription status: active, past_due, canceled, etc.';
COMMENT ON COLUMN public.businesses.stripe_subscription_id IS 'Current Stripe subscription ID';