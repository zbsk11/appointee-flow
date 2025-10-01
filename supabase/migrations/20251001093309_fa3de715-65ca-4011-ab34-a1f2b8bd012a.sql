-- Enable RLS on tables that are missing it
ALTER TABLE public.appointment_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_stripe ENABLE ROW LEVEL SECURITY;

-- Add policies for appointment_changes (only business members can manage)
CREATE POLICY "members manage appointment changes"
ON public.appointment_changes
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM appointments a
    WHERE a.id = appointment_changes.appointment_id
    AND is_business_member(a.business_id)
  )
);

-- Add policies for pricing_rules (only business members can manage)
CREATE POLICY "members manage pricing rules"
ON public.pricing_rules
FOR ALL
USING (is_business_member(business_id))
WITH CHECK (is_business_member(business_id));

-- email_notifications policy already exists via "members manage emails"

-- platform_admins - only admins can view/manage
CREATE POLICY "only platform admins can view admins"
ON public.platform_admins
FOR SELECT
USING (is_platform_admin());

-- business_stripe - only business members can view their stripe info
CREATE POLICY "members view stripe info"
ON public.business_stripe
FOR SELECT
USING (is_business_member(business_id));

CREATE POLICY "members manage stripe info"
ON public.business_stripe
FOR INSERT
WITH CHECK (is_business_member(business_id));

CREATE POLICY "members update stripe info"
ON public.business_stripe
FOR UPDATE
USING (is_business_member(business_id))
WITH CHECK (is_business_member(business_id));