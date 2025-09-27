-- Create verification_attempts table for email verification
CREATE TABLE public.verification_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  business_data JSONB NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.verification_attempts ENABLE ROW LEVEL SECURITY;

-- Create policies for verification attempts
CREATE POLICY "Anyone can insert verification attempts" 
ON public.verification_attempts 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can read their verification attempts" 
ON public.verification_attempts 
FOR SELECT 
USING (expires_at > now() AND NOT verified);

CREATE POLICY "Anyone can update their verification attempts" 
ON public.verification_attempts 
FOR UPDATE 
USING (expires_at > now() AND NOT verified);

-- Add index for email lookup
CREATE INDEX idx_verification_attempts_email ON public.verification_attempts(email);
CREATE INDEX idx_verification_attempts_expires_at ON public.verification_attempts(expires_at);