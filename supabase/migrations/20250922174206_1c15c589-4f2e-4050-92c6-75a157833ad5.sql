-- Adjust RLS to allow public reading of services and categories while keeping writes restricted to business members

-- SERVICES TABLE POLICIES
-- Drop existing restrictive policies that block public reads
DROP POLICY IF EXISTS "members manage services" ON public.services;
DROP POLICY IF EXISTS "public read services" ON public.services;

-- Public can read active services
CREATE POLICY "public read services"
ON public.services
FOR SELECT
USING (active = true);

-- Members can insert services for their business
CREATE POLICY "members insert services"
ON public.services
FOR INSERT
TO authenticated
WITH CHECK (is_business_member(business_id));

-- Members can update their services
CREATE POLICY "members update services"
ON public.services
FOR UPDATE
TO authenticated
USING (is_business_member(business_id))
WITH CHECK (is_business_member(business_id));

-- Members can delete their services
CREATE POLICY "members delete services"
ON public.services
FOR DELETE
TO authenticated
USING (is_business_member(business_id));


-- SERVICE CATEGORIES POLICIES
DROP POLICY IF EXISTS "members manage categories" ON public.service_categories;
DROP POLICY IF EXISTS "public read categories" ON public.service_categories;

-- Public can read categories (used to group services on booking page)
CREATE POLICY "public read categories"
ON public.service_categories
FOR SELECT
USING (true);

-- Members can insert categories for their business
CREATE POLICY "members insert categories"
ON public.service_categories
FOR INSERT
TO authenticated
WITH CHECK (is_business_member(business_id));

-- Members can update their categories
CREATE POLICY "members update categories"
ON public.service_categories
FOR UPDATE
TO authenticated
USING (is_business_member(business_id))
WITH CHECK (is_business_member(business_id));

-- Members can delete their categories
CREATE POLICY "members delete categories"
ON public.service_categories
FOR DELETE
TO authenticated
USING (is_business_member(business_id));