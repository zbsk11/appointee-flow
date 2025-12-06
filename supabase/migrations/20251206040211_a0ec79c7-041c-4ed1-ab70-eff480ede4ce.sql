-- Add force_wait_timer column to shoutouts table
ALTER TABLE public.shoutouts 
ADD COLUMN force_wait_timer boolean NOT NULL DEFAULT true;