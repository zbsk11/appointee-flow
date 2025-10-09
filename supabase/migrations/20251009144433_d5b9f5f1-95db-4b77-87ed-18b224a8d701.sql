-- Drop the existing ALL policy on appointments
DROP POLICY IF EXISTS "members manage appointments" ON public.appointments;

-- Create separate policies for business members to manage their appointments
CREATE POLICY "members select appointments" 
ON public.appointments 
FOR SELECT 
USING (is_business_member(business_id));

CREATE POLICY "members update appointments" 
ON public.appointments 
FOR UPDATE 
USING (is_business_member(business_id))
WITH CHECK (is_business_member(business_id));

CREATE POLICY "members delete appointments" 
ON public.appointments 
FOR DELETE 
USING (is_business_member(business_id));