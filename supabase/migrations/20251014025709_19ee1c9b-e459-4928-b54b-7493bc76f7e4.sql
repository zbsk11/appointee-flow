-- Fix platform_admins infinite recursion by allowing authenticated users to read it
-- This is safe since the table only contains user IDs

-- First, disable RLS temporarily to break the deadlock
ALTER TABLE public.platform_admins DISABLE ROW LEVEL SECURITY;

-- Drop the problematic policy
DROP POLICY IF EXISTS "only platform admins can view admins" ON public.platform_admins;

-- Re-enable RLS
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

-- Create a simple policy that allows authenticated users to read
-- (knowing who admins are is not sensitive information)
CREATE POLICY "Authenticated users can view admins"
  ON public.platform_admins
  FOR SELECT
  TO authenticated
  USING (true);