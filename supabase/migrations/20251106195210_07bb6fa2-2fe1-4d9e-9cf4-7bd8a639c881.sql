-- Add title field to shoutouts table
ALTER TABLE public.shoutouts
ADD COLUMN title text NOT NULL DEFAULT 'Announcement';