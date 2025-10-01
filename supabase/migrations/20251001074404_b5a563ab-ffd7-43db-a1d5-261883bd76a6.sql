-- Enable RLS on service_addons table
ALTER TABLE public.service_addons ENABLE ROW LEVEL SECURITY;

-- Allow business members to manage service-addon associations
CREATE POLICY "members manage service addons"
ON public.service_addons
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.addons a
    WHERE a.id = service_addons.addon_id
    AND public.is_business_member(a.business_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.addons a
    WHERE a.id = service_addons.addon_id
    AND public.is_business_member(a.business_id)
  )
);

-- Allow public to read service-addon associations for active addons
CREATE POLICY "public read service addons"
ON public.service_addons
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.addons a
    WHERE a.id = service_addons.addon_id
    AND a.active = true
  )
);