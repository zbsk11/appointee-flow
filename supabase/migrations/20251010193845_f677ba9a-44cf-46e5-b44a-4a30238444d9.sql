-- Fix search_path for the is_advanced_plan function
CREATE OR REPLACE FUNCTION public.is_advanced_plan(biz_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  select coalesce(b.subscription_plan, '') ilike '%premium%'
      or coalesce(b.subscription_plan, '') ilike '%advanced%'
  from public.businesses b
  where b.id = biz_id
$function$;