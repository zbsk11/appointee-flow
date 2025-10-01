-- Fix the customers SELECT policy to be more secure
-- Remove the overly permissive policy
DROP POLICY IF EXISTS "customers_read_by_email" ON public.customers;

-- Create a more secure SELECT policy
-- Only authenticated users can read their own customer records
CREATE POLICY "customers_select_own"
ON public.customers
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Add a unique constraint on email to prevent duplicates
-- and allow us to use upsert operations
ALTER TABLE public.customers 
ADD CONSTRAINT customers_email_unique UNIQUE (email);