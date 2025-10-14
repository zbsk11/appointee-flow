-- Add cover_image_path to shops table
ALTER TABLE public.shops 
ADD COLUMN cover_image_path text;

-- Create shop member permissions table
CREATE TABLE public.shop_member_permissions (
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  can_edit_logo boolean NOT NULL DEFAULT false,
  can_edit_images boolean NOT NULL DEFAULT false,
  can_edit_details boolean NOT NULL DEFAULT false,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (shop_id, business_id)
);

-- Enable RLS on shop_member_permissions
ALTER TABLE public.shop_member_permissions ENABLE ROW LEVEL SECURITY;

-- RLS policies for shop_member_permissions
CREATE POLICY "shop owners manage permissions"
ON public.shop_member_permissions
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.shops s
    WHERE s.id = shop_member_permissions.shop_id 
    AND (is_business_member(s.owner_business_id) OR is_platform_admin())
  )
);

CREATE POLICY "members read own permissions"
ON public.shop_member_permissions
FOR SELECT
USING (is_business_member(business_id));

-- Create trigger to update updated_at
CREATE TRIGGER update_shop_member_permissions_updated_at
BEFORE UPDATE ON public.shop_member_permissions
FOR EACH ROW
EXECUTE FUNCTION public.tg_set_updated_at();