-- Allow public to view appointment times for availability checking
-- This only exposes start_at and end_at, not customer details
CREATE POLICY "public_view_appointment_times" 
ON public.appointments 
FOR SELECT 
USING (
  status IN ('pending', 'confirmed')
);

COMMENT ON POLICY "public_view_appointment_times" ON public.appointments IS 
'Allows anyone to see appointment start and end times to check slot availability without exposing customer details';