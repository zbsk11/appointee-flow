-- Add color column to service_categories for category color coding
ALTER TABLE public.service_categories 
ADD COLUMN color text DEFAULT '#a5b4fc';