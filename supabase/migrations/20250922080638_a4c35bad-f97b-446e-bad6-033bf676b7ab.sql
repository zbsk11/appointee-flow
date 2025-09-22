-- Add booking notice field to businesses table
ALTER TABLE public.businesses 
ADD COLUMN booking_notice_min integer DEFAULT 60;