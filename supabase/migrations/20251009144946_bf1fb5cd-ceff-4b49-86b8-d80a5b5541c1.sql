-- Ensure public can create appointments (anon + authenticated)
DROP POLICY IF EXISTS "allow_public_appointment_insert" ON public.appointments;
CREATE POLICY "public create appointments"
ON public.appointments
FOR INSERT
TO anon, authenticated
WITH CHECK (true);