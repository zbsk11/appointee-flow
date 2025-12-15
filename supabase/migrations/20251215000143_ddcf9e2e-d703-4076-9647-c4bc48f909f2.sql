-- Update RLS policy to allow viewing cancelled bookings too
DROP POLICY IF EXISTS "public_view_appointment_times" ON public.appointments;

CREATE POLICY "public_view_appointment_times" 
ON public.appointments 
FOR SELECT 
USING (status = ANY (ARRAY['pending'::booking_status, 'confirmed'::booking_status, 'cancelled'::booking_status]));