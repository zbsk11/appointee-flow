-- Add the current authenticated user as a platform admin
-- Run this while logged in with the account you want to make admin
INSERT INTO public.platform_admins (user_id)
SELECT auth.uid()
WHERE auth.uid() IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.platform_admins WHERE user_id = auth.uid()
  );

-- Add a slider_config table for managing featured content
CREATE TABLE IF NOT EXISTS public.slider_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  shop_id uuid REFERENCES public.shops(id) ON DELETE CASCADE,
  slider_type text NOT NULL CHECK (slider_type IN ('recommended', 'popular', 'near_you')),
  position integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT slider_business_or_shop CHECK (
    (business_id IS NOT NULL AND shop_id IS NULL) OR
    (business_id IS NULL AND shop_id IS NOT NULL)
  )
);

ALTER TABLE public.slider_config ENABLE ROW LEVEL SECURITY;

-- Only platform admins can manage sliders
CREATE POLICY "Platform admins manage sliders"
ON public.slider_config
FOR ALL
USING (is_platform_admin())
WITH CHECK (is_platform_admin());

-- Public can read active sliders
CREATE POLICY "Public read active sliders"
ON public.slider_config
FOR SELECT
USING (active = true);

-- Add trigger for updated_at
CREATE TRIGGER trg_slider_config_updated_at
  BEFORE UPDATE ON public.slider_config
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_set_updated_at();