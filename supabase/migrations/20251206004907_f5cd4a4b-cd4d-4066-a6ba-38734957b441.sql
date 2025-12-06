-- Add currency and timezone columns to businesses table for multi-region support
ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS currency text DEFAULT 'GBP',
ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'Europe/London';