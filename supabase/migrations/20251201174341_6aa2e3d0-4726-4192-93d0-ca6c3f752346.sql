-- Add new columns for hours and minutes for booking notice and reschedule deadline
-- Keeping old columns for backward compatibility during transition

-- Add columns for booking notice in hours and minutes
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS booking_notice_hours integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS booking_notice_minutes integer DEFAULT 0;

-- Add columns for reschedule deadline in hours and minutes  
ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS reschedule_deadline_hours integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS reschedule_deadline_minutes integer DEFAULT 0;

-- Add columns for cancellation deadline in hours and minutes
ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS cancel_deadline_hours integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS cancel_deadline_minutes integer DEFAULT 0;

-- Add column for business email notifications preference
ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS business_email_notifications boolean DEFAULT true;