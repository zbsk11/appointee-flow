-- Fix the respond_to_shop_invite function to use 'rejected' instead of 'declined'
CREATE OR REPLACE FUNCTION public.respond_to_shop_invite(p_shop_id uuid, p_business_id uuid, p_accept boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Update the shop member status
  UPDATE public.shop_members
  SET status = CASE WHEN p_accept THEN 'approved'::shop_member_status ELSE 'rejected'::shop_member_status END
  WHERE shop_id = p_shop_id 
    AND business_id = p_business_id
    AND status = 'pending'::shop_member_status;
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shop invite not found or already processed';
  END IF;
END;
$function$;