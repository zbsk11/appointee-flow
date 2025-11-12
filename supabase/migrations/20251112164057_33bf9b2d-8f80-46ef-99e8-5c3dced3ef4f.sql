-- Remove redundant location columns from shops table
-- Location data should come from shop_locations table instead

-- First, update the trigger functions to use shop_locations

-- Update insert trigger to check address match against specific shop_location
CREATE OR REPLACE FUNCTION public.trg_shop_members_before_insert()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare
  sl record;
  bb record;
begin
  -- Get the shop location (require shop_location_id to be set)
  if new.shop_location_id is null then
    raise exception 'shop_location_id must be specified when joining a shop';
  end if;

  select line1, line2, city, postcode, country
    into sl
    from public.shop_locations
   where id = new.shop_location_id;

  if not found then
    raise exception 'Invalid shop_location_id';
  end if;

  select subscription_plan, line1, line2, city, postcode, country
    into bb
    from public.businesses
   where id = new.business_id;

  -- Only check premium plan and address if status is 'approved' (not for pending invites)
  if new.status = 'approved' then
    if not public.is_advanced_plan(new.business_id) then
      raise exception 'Only advanced plan providers can join a shop';
    end if;

    if coalesce(bb.line1,'') <> coalesce(sl.line1,'')
       or coalesce(bb.city,'') <> coalesce(sl.city,'')
       or coalesce(bb.postcode,'') <> coalesce(sl.postcode,'')
       or coalesce(bb.country,'') <> coalesce(sl.country,'') then
      raise exception 'Provider address must exactly match the shop location address to join';
    end if;
  end if;

  return new;
end$function$;

-- Update the update trigger to use shop_locations
CREATE OR REPLACE FUNCTION public.trg_shop_members_before_update()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare
  s_owner uuid;
  s_approved boolean;
  shop_location_address record;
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

    -- If accepting the invite, update the business address to match the shop location
    if new.status = 'approved' then
      if new.shop_location_id is null then
        raise exception 'shop_location_id must be specified when approving membership';
      end if;

      select line1, line2, city, postcode, country
        into shop_location_address
        from public.shop_locations
       where id = new.shop_location_id;
      
      if not found then
        raise exception 'Invalid shop_location_id';
      end if;

      -- Update business address to match shop location address
      update public.businesses
         set line1 = shop_location_address.line1,
             line2 = shop_location_address.line2,
             city = shop_location_address.city,
             postcode = shop_location_address.postcode,
             country = shop_location_address.country
       where id = new.business_id;
    end if;

    new.decided_at := now();
    new.decided_by_business_id := s_owner;
  end if;

  return new;
end$function$;

-- Drop the view that depends on the location columns
DROP VIEW IF EXISTS v_public_shops;

-- Remove the redundant location columns from shops table
ALTER TABLE public.shops 
  DROP COLUMN IF EXISTS line1,
  DROP COLUMN IF EXISTS line2,
  DROP COLUMN IF EXISTS city,
  DROP COLUMN IF EXISTS postcode,
  DROP COLUMN IF EXISTS country;

-- Recreate the view without location columns (get them from shop_locations instead)
CREATE OR REPLACE VIEW v_public_shops AS
SELECT 
  id,
  name,
  slug,
  approved_by_admin,
  owner_business_id
FROM shops;