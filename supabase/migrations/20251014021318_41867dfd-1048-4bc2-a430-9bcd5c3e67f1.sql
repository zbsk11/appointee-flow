-- Ensure shop_members table has correct primary key structure
-- Drop existing primary key if it exists
ALTER TABLE public.shop_members DROP CONSTRAINT IF EXISTS shop_members_pkey;

-- Add composite primary key on shop_id and business_id
-- This ensures only one invite record per shop-business combination
ALTER TABLE public.shop_members 
  ADD CONSTRAINT shop_members_pkey PRIMARY KEY (shop_id, business_id);