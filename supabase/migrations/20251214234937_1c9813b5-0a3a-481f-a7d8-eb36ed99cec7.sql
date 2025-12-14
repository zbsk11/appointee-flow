-- Add columns to store original appointment times before reschedule
ALTER TABLE public.appointment_changes
ADD COLUMN IF NOT EXISTS original_start timestamp with time zone,
ADD COLUMN IF NOT EXISTS original_end timestamp with time zone;