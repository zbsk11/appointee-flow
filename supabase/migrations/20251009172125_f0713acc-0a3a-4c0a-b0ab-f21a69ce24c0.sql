-- Add publishable_key field to business_stripe table to store each connected account's publishable key
ALTER TABLE public.business_stripe 
ADD COLUMN IF NOT EXISTS stripe_publishable_key text;