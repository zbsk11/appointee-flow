-- Add website column back to businesses table
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS website text;