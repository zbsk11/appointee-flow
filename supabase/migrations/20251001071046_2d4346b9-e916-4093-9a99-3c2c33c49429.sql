-- Fix infinite recursion error by using a SECURITY DEFINER function in policies
-- 1) Recreate function is_business_member as SECURITY DEFINER to bypass RLS inside the function
CREATE OR REPLACE FUNCTION public.is_business_member(biz uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  select exists(
    select 1 from public.business_members m
    where m.business_id = biz and m.user_id = auth.uid()
  );
$$;

-- 2) Replace recursive policy on business_members with a safe version using the function
DROP POLICY IF EXISTS "Business members can read all members" ON public.business_members;
CREATE POLICY "Business members can read all members"
ON public.business_members
FOR SELECT
USING (public.is_business_member(business_id));
