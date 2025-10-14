-- Update trigger to allow invites to non-premium businesses
-- Only check premium plan when accepting (status = 'approved')
CREATE OR REPLACE FUNCTION public.trg_shop_members_before_insert()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
declare
  sb record;
  bb record;
begin
  select line1, line2, city, postcode, country
    into sb
    from public.shops
   where id = new.shop_id;

  select subscription_plan, line1, line2, city, postcode, country
    into bb
    from public.businesses
   where id = new.business_id;

  -- Only check premium plan and address if status is 'approved' (not for pending invites)
  if new.status = 'approved' then
    if not public.is_advanced_plan(new.business_id) then
      raise exception 'Only advanced plan providers can join a shop';
    end if;

    if coalesce(bb.line1,'') <> coalesce(sb.line1,'')
       or coalesce(bb.city,'') <> coalesce(sb.city,'')
       or coalesce(bb.postcode,'') <> coalesce(sb.postcode,'')
       or coalesce(bb.country,'') <> coalesce(sb.country,'') then
      raise exception 'Provider address must exactly match the shop address to join';
    end if;
  end if;

  return new;
end$function$;