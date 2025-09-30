-- Enable RLS on business_members if not already enabled
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own business memberships
CREATE POLICY "Users can read their own business memberships"
ON public.business_members
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Allow business owners to read all members of their businesses
CREATE POLICY "Business members can read all members"
ON public.business_members
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.business_members bm
    WHERE bm.business_id = business_members.business_id
    AND bm.user_id = auth.uid()
  )
);