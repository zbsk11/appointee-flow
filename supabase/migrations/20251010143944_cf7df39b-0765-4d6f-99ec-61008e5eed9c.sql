-- Remove the stripe_publishable_key column as we don't need it for Stripe Connect
-- The platform uses its own publishable key, and routes payments via stripe_account_id
ALTER TABLE public.business_stripe 
DROP COLUMN IF EXISTS stripe_publishable_key;