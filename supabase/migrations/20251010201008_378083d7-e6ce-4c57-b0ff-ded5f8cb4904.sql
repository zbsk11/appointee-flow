-- Update the before_insert trigger to allow pending invites without address check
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

  if not public.is_advanced_plan(new.business_id) then
    raise exception 'Only advanced plan providers can join a shop';
  end if;

  -- Only check address if status is 'approved' (not for pending invites)
  if new.status = 'approved' then
    if coalesce(bb.line1,'') <> coalesce(sb.line1,'')
       or coalesce(bb.city,'') <> coalesce(sb.city,'')
       or coalesce(bb.postcode,'') <> coalesce(sb.postcode,'')
       or coalesce(bb.country,'') <> coalesce(sb.country,'') then
      raise exception 'Provider address must exactly match the shop address to join';
    end if;
  end if;

  return new;
end$function$;

-- Update the before_update trigger to inherit shop address when accepting invite
CREATE OR REPLACE FUNCTION public.trg_shop_members_before_update()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
declare
  s_owner uuid;
  s_approved boolean;
  shop_address record;
begin
  select owner_business_id, approved_by_admin into s_owner, s_approved
  from public.shops where id = new.shop_id;

  if new.status is distinct from old.status then
    if s_approved is not true then
      raise exception 'Shop must be admin-approved before approving members';
    end if;

    -- caller must be the shop owner
    if not exists (
      select 1
      from public.business_members m
      where m.business_id = s_owner and m.user_id = auth.uid()
    ) then
      raise exception 'Only the shop owner can approve or reject members';
    end if;

    -- If accepting the invite, update the business address to match the shop
    if new.status = 'approved' then
      select line1, line2, city, postcode, country
        into shop_address
        from public.shops
       where id = new.shop_id;
      
      -- Update business address to match shop address
      update public.businesses
         set line1 = shop_address.line1,
             line2 = shop_address.line2,
             city = shop_address.city,
             postcode = shop_address.postcode,
             country = shop_address.country
       where id = new.business_id;
    end if;

    new.decided_at := now();
    new.decided_by_business_id := s_owner;
  end if;

  return new;
end$function$;