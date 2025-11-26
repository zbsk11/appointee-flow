-- Create mailing_list table for email subscriptions
CREATE TABLE public.mailing_list (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT DEFAULT 'pricing_page',
  subscribed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Enable Row Level Security
ALTER TABLE public.mailing_list ENABLE ROW LEVEL SECURITY;

-- Create policy for inserting emails (anyone can subscribe)
CREATE POLICY "Anyone can subscribe to mailing list" 
ON public.mailing_list 
FOR INSERT 
WITH CHECK (true);

-- Create policy for platform admins to view/manage
CREATE POLICY "Platform admins can view mailing list" 
ON public.mailing_list 
FOR SELECT 
USING (public.is_platform_admin());

-- Create index for faster lookups
CREATE INDEX idx_mailing_list_email ON public.mailing_list(email);
CREATE INDEX idx_mailing_list_active ON public.mailing_list(is_active) WHERE is_active = true;