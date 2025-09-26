-- Recreate RLS policies without RESTRICTIVE syntax for compatibility
DROP POLICY IF EXISTS "providers manage opening hours" ON public.provider_opening_hours;

CREATE POLICY "providers insert opening hours"
ON public.provider_opening_hours
FOR INSERT
TO authenticated
WITH CHECK (public.is_business_member(business_id));

CREATE POLICY "providers update opening hours"
ON public.provider_opening_hours
FOR UPDATE
TO authenticated
USING (public.is_business_member(business_id))
WITH CHECK (public.is_business_member(business_id));

CREATE POLICY "providers delete opening hours"
ON public.provider_opening_hours
FOR DELETE
TO authenticated
USING (public.is_business_member(business_id));

CREATE POLICY "public read opening hours"
ON public.provider_opening_hours
FOR SELECT
USING (true);