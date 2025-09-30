-- Add category column to businesses table
ALTER TABLE public.businesses 
ADD COLUMN category text;

-- Create index for better query performance
CREATE INDEX idx_businesses_category ON public.businesses(category);

-- Add comment to describe the column
COMMENT ON COLUMN public.businesses.category IS 'Business category: barber, nails, hair, lashes, beauty, etc.';