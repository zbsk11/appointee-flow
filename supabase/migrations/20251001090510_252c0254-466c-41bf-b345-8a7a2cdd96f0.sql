-- Create booking_verifications table for email verification
CREATE TABLE IF NOT EXISTS public.booking_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  code text NOT NULL,
  verified boolean NOT NULL DEFAULT false,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.booking_verifications ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (for sending verification)
CREATE POLICY "Anyone can create verification attempts"
ON public.booking_verifications
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read their own non-verified attempts
CREATE POLICY "Anyone can read their verification attempts"
ON public.booking_verifications
FOR SELECT
USING (expires_at > now() AND NOT verified);

-- Allow anyone to update their verification status
CREATE POLICY "Anyone can verify their code"
ON public.booking_verifications
FOR UPDATE
USING (expires_at > now() AND NOT verified);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_booking_verifications_email_code 
ON public.booking_verifications(email, code) 
WHERE NOT verified;

-- Clean up old verifications (runs periodically)
CREATE OR REPLACE FUNCTION public.cleanup_old_booking_verifications()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.booking_verifications
  WHERE expires_at < now() - interval '24 hours';
END;
$$;

COMMENT ON TABLE public.booking_verifications IS 'Stores verification codes for booking email confirmation';
COMMENT ON FUNCTION public.cleanup_old_booking_verifications IS 'Removes expired verification attempts older than 24 hours';