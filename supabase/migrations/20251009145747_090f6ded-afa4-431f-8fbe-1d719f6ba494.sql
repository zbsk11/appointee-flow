-- Secure appointments table: block direct public inserts
DROP POLICY IF EXISTS "public create appointments" ON public.appointments;

-- Create restrictive policy that blocks direct inserts
CREATE POLICY "block_direct_appointment_insert"
ON public.appointments
FOR INSERT
TO anon, authenticated
WITH CHECK (false);

-- Only allow backend (service role) to insert appointments