-- Update trigger to allow invited businesses to respond to their own invitations
CREATE OR REPLACE FUNCTION public.trg_shop_members_before_update()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
declare
  s_owner uuid;
  s_approved boolean;
  shop_address record;
  is_invited_business boolean;
begin
  select owner_business_id, approved_by_admin into s_owner, s_approved
  from public.shops where id = new.shop_id;

  if new.status is distinct from old.status then
    if s_approved is not true then
      raise exception 'Shop must be admin-approved before approving members';
    end if;

    -- Check if the user is a member of the invited business
    is_invited_business := exists (
      select 1
      from public.business_members m
      where m.business_id = new.business_id and m.user_id = auth.uid()
    );

    -- Allow if user is shop owner OR if user is member of invited business
    if not (
      exists (
        select 1
        from public.business_members m
        where m.business_id = s_owner and m.user_id = auth.uid()
      ) or is_invited_business
    ) then
      raise exception 'Only the shop owner or invited business can update member status';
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