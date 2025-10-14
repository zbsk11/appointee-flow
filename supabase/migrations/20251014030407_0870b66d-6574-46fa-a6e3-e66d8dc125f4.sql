-- Create activity log table to track all system changes
CREATE TABLE IF NOT EXISTS public.activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  business_id uuid REFERENCES public.businesses(id),
  shop_id uuid REFERENCES public.shops(id),
  activity_type text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  action text NOT NULL,
  description text NOT NULL,
  metadata jsonb,
  success boolean NOT NULL DEFAULT true,
  error_message text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add index for faster queries
CREATE INDEX idx_activity_log_created_at ON public.activity_log(created_at DESC);
CREATE INDEX idx_activity_log_business_id ON public.activity_log(business_id);
CREATE INDEX idx_activity_log_user_id ON public.activity_log(user_id);

-- Enable RLS
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Platform admins can view all activity
CREATE POLICY "Platform admins view all activity"
  ON public.activity_log
  FOR SELECT
  TO authenticated
  USING (is_platform_admin());

-- Create slider_groups table to manage custom sliders with titles
CREATE TABLE IF NOT EXISTS public.slider_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  position integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS for slider_groups
ALTER TABLE public.slider_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active slider groups"
  ON public.slider_groups
  FOR SELECT
  USING (active = true);

CREATE POLICY "Platform admins manage slider groups"
  ON public.slider_groups
  FOR ALL
  TO authenticated
  USING (is_platform_admin())
  WITH CHECK (is_platform_admin());

-- Update slider_config to reference slider_groups
ALTER TABLE public.slider_config ADD COLUMN IF NOT EXISTS slider_group_id uuid REFERENCES public.slider_groups(id) ON DELETE CASCADE;

-- Insert default slider groups for existing sliders
INSERT INTO public.slider_groups (title, slug, position, active)
VALUES 
  ('Recommended for You', 'recommended', 1, true),
  ('Popular Shops', 'popular', 2, true),
  ('Near You', 'near_you', 3, true)
ON CONFLICT (slug) DO NOTHING;

-- Update existing slider_config records to use slider_groups
UPDATE public.slider_config
SET slider_group_id = (
  SELECT id FROM public.slider_groups 
  WHERE slug = slider_config.slider_type
)
WHERE slider_group_id IS NULL;

-- Enable realtime for activity log
ALTER PUBLICATION supabase_realtime ADD TABLE activity_log;

-- Enable realtime for slider_groups
ALTER PUBLICATION supabase_realtime ADD TABLE slider_groups;