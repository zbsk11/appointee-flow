-- Drop all existing policies on customers table
DROP POLICY IF EXISTS "customers insert" ON public.customers;
DROP POLICY IF EXISTS "customers_public_insert" ON public.customers;
DROP POLICY IF EXISTS "customers self read" ON public.customers;
DROP POLICY IF EXISTS "customers_read_by_email" ON public.customers;
DROP POLICY IF EXISTS "customers self update" ON public.customers;

-- Create permissive policy for anyone to insert customers (for booking flow)
CREATE POLICY "allow_public_customer_insert"
ON public.customers
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow anyone to SELECT customers (needed for "check if exists" query)
CREATE POLICY "allow_public_customer_select"
ON public.customers
FOR SELECT
TO anon, authenticated
USING (true);

-- Allow authenticated users to update their own customer records
CREATE POLICY "allow_user_update_own_customer"
ON public.customers
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());