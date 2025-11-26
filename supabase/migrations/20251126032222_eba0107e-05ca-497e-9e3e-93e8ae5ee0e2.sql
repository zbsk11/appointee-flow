-- Create landing_page_enquiries table for contact form submissions
CREATE TABLE public.landing_page_enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  business_name TEXT NOT NULL,
  user_type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  responded_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.landing_page_enquiries ENABLE ROW LEVEL SECURITY;

-- Create policy for anyone to submit enquiries
CREATE POLICY "Anyone can submit enquiries" 
ON public.landing_page_enquiries 
FOR INSERT 
WITH CHECK (true);

-- Create policy for platform admins to view/manage enquiries
CREATE POLICY "Platform admins can view enquiries" 
ON public.landing_page_enquiries 
FOR SELECT 
USING (public.is_platform_admin());

CREATE POLICY "Platform admins can update enquiries" 
ON public.landing_page_enquiries 
FOR UPDATE 
USING (public.is_platform_admin());

-- Create indexes for faster lookups
CREATE INDEX idx_landing_enquiries_email ON public.landing_page_enquiries(email);
CREATE INDEX idx_landing_enquiries_status ON public.landing_page_enquiries(status);
CREATE INDEX idx_landing_enquiries_created ON public.landing_page_enquiries(created_at DESC);