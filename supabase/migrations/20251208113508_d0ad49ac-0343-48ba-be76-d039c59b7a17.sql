-- Add booking window columns to businesses table
ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS booking_window_type text DEFAULT 'rolling',
ADD COLUMN IF NOT EXISTS booking_window_days integer DEFAULT 30,
ADD COLUMN IF NOT EXISTS slot_release_frequency text DEFAULT 'weekly',
ADD COLUMN IF NOT EXISTS slot_release_day integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS slot_release_weeks integer DEFAULT 4;

-- Add constraint for booking_window_type
ALTER TABLE public.businesses
ADD CONSTRAINT booking_window_type_check 
CHECK (booking_window_type IN ('rolling', 'slot_release'));

-- Add constraint for slot_release_frequency
ALTER TABLE public.businesses
ADD CONSTRAINT slot_release_frequency_check 
CHECK (slot_release_frequency IN ('weekly', 'monthly'));

-- Add constraint for booking_window_days (1-90)
ALTER TABLE public.businesses
ADD CONSTRAINT booking_window_days_check 
CHECK (booking_window_days >= 1 AND booking_window_days <= 90);

-- Add constraint for slot_release_day (0-30 to cover both weekly and monthly)
ALTER TABLE public.businesses
ADD CONSTRAINT slot_release_day_check 
CHECK (slot_release_day >= 0 AND slot_release_day <= 30);

-- Add constraint for slot_release_weeks (1-12)
ALTER TABLE public.businesses
ADD CONSTRAINT slot_release_weeks_check 
CHECK (slot_release_weeks >= 1 AND slot_release_weeks <= 12);