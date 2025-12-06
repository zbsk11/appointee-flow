-- Create onboarding status table
CREATE TABLE public.onboarding_status (
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  onboarding_completed boolean NOT NULL DEFAULT false,
  completed_at timestamp with time zone,
  
  -- Per-task flags for steps that need manual confirmation
  profile_images_confirmed boolean NOT NULL DEFAULT false,
  opening_hours_confirmed boolean NOT NULL DEFAULT false,
  booking_settings_confirmed boolean NOT NULL DEFAULT false,
  booking_link_copied boolean NOT NULL DEFAULT false,
  
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  
  PRIMARY KEY (business_id)
);

-- Enable RLS
ALTER TABLE public.onboarding_status ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "members manage onboarding status"
ON public.onboarding_status
FOR ALL
USING (is_business_member(business_id))
WITH CHECK (is_business_member(business_id));

-- Trigger for updated_at
CREATE TRIGGER update_onboarding_status_updated_at
BEFORE UPDATE ON public.onboarding_status
FOR EACH ROW
EXECUTE FUNCTION public.tg_set_updated_at();

-- Create onboarding status when business is created
CREATE OR REPLACE FUNCTION public.create_onboarding_status()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.onboarding_status (business_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER create_business_onboarding_status
AFTER INSERT ON public.businesses
FOR EACH ROW
EXECUTE FUNCTION public.create_onboarding_status();

-- Backfill existing businesses
INSERT INTO public.onboarding_status (business_id)
SELECT id FROM public.businesses
ON CONFLICT (business_id) DO NOTHING;