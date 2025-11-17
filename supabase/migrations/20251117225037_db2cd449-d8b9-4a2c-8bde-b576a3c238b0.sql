-- Update RLS policy for shop_locations to allow owners to see their own shop locations
-- even if not approved by admin
DROP POLICY IF EXISTS "public read shop locations" ON public.shop_locations;

CREATE POLICY "public read approved shop locations" 
ON public.shop_locations 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1
    FROM public.shops s
    WHERE s.id = shop_locations.shop_id 
    AND s.approved_by_admin = true
  )
);

CREATE POLICY "shop owners read own locations"
ON public.shop_locations
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.shops s
    JOIN public.business_members bm ON bm.business_id = s.owner_business_id
    WHERE s.id = shop_locations.shop_id
    AND bm.user_id = auth.uid()
  )
);