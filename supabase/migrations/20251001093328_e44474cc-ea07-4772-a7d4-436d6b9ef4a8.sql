-- Enable RLS on shop_locations table
ALTER TABLE public.shop_locations ENABLE ROW LEVEL SECURITY;

-- Add policies for shop_locations
-- Only shop owners can manage locations
CREATE POLICY "shop owners manage locations"
ON public.shop_locations
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM shops s
    WHERE s.id = shop_locations.shop_id
    AND (is_business_member(s.owner_business_id) OR is_platform_admin())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM shops s
    WHERE s.id = shop_locations.shop_id
    AND (is_business_member(s.owner_business_id) OR is_platform_admin())
  )
);

-- Allow public to read shop locations (for directory browsing)
CREATE POLICY "public read shop locations"
ON public.shop_locations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM shops s
    WHERE s.id = shop_locations.shop_id
    AND s.approved_by_admin = true
  )
);