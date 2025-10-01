-- Allow anonymous and authenticated users to insert appointments (for booking flow)
-- This is needed so customers can create bookings
CREATE POLICY "allow_public_appointment_insert"
ON public.appointments
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Keep the existing policy for business members to manage their appointments
-- The "members manage appointments" policy already handles SELECT, UPDATE, DELETE