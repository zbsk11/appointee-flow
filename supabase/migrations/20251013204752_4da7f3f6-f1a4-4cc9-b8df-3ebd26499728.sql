-- Add cover image field to businesses table
ALTER TABLE public.businesses 
ADD COLUMN cover_image_path TEXT,
ADD COLUMN cover_image_url TEXT;