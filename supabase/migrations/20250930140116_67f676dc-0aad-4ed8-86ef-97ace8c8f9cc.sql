-- Add fields to provider_time_off table for recurring breaks and days off
ALTER TABLE public.provider_time_off
ADD COLUMN IF NOT EXISTS type text DEFAULT 'day_off' CHECK (type IN ('break', 'day_off')),
ADD COLUMN IF NOT EXISTS is_recurring boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS recurrence_pattern text CHECK (recurrence_pattern IN ('none', 'weekly', 'biweekly', 'monthly') OR recurrence_pattern IS NULL),
ADD COLUMN IF NOT EXISTS recurrence_day integer CHECK (recurrence_day >= 0 AND recurrence_day <= 31 OR recurrence_day IS NULL);

COMMENT ON COLUMN public.provider_time_off.type IS 'Type of time off: break (splits day into sessions) or day_off (full day closed)';
COMMENT ON COLUMN public.provider_time_off.is_recurring IS 'Whether this time off repeats';
COMMENT ON COLUMN public.provider_time_off.recurrence_pattern IS 'Pattern for recurring time off: weekly, biweekly, monthly, or none';
COMMENT ON COLUMN public.provider_time_off.recurrence_day IS 'Day of week (0-6) for weekly/biweekly, or day of month (1-31) for monthly recurrence';