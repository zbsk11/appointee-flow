-- Create RPC function to respond to shop invites
CREATE OR REPLACE FUNCTION public.respond_to_shop_invite(
  p_shop_id UUID,
  p_business_id UUID,
  p_accept BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update the shop member status
  UPDATE public.shop_members
  SET status = CASE WHEN p_accept THEN 'approved'::shop_member_status ELSE 'declined'::shop_member_status END
  WHERE shop_id = p_shop_id 
    AND business_id = p_business_id
    AND status = 'pending'::shop_member_status;
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shop invite not found or already processed';
  END IF;
END;
$$;

-- Enable realtime for shop_members table
ALTER PUBLICATION supabase_realtime ADD TABLE shop_members;