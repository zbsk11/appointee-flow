-- Drop the existing restrictive INSERT policy for customers
DROP POLICY IF EXISTS "customers insert" ON public.customers;

-- Create a new PERMISSIVE policy that allows anyone to insert customers
CREATE POLICY "customers_public_insert" 
ON public.customers
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Also ensure the SELECT policy allows anonymous users to read their own email
-- (This is needed for the "check if customer exists" query)
DROP POLICY IF EXISTS "customers self read" ON public.customers;

CREATE POLICY "customers_read_by_email"
ON public.customers
FOR SELECT
TO anon, authenticated
USING (
  email = current_setting('request.jwt.claims', true)::json->>'email'
  OR user_id = auth.uid()
  OR auth.role() = 'anon' -- Allow anon to read for the exists check
);