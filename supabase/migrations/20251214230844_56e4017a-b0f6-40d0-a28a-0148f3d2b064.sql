-- Allow public to read appointment_changes by ID (for customer approval flow via email links)
CREATE POLICY "public_read_appointment_changes"
ON public.appointment_changes
FOR SELECT
USING (true);

-- Also allow public to update appointment_changes (for customer to approve/decline)
CREATE POLICY "public_update_appointment_changes"
ON public.appointment_changes
FOR UPDATE
USING (true)
WITH CHECK (true);