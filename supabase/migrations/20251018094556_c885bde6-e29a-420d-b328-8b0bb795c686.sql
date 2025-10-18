-- Remove website column from businesses table
ALTER TABLE public.businesses DROP COLUMN IF EXISTS website;