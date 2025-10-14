-- Add profile_image_path column to businesses table for shop member profile photos
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS profile_image_path text;

-- Add comment to explain the column
COMMENT ON COLUMN public.businesses.profile_image_path IS 'Profile image shown on shop detail pages when business is a shop member';

-- Create storage policies for business profile images in business-images bucket
-- Allow business members to upload their own profile image
CREATE POLICY "Members can upload own profile image"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'business-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND name LIKE '%/profile.%'
);

-- Allow business members to update their own profile image
CREATE POLICY "Members can update own profile image"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'business-images'
  AND (storage.foldername(name))[1] IN (
    SELECT b.id::text 
    FROM public.businesses b
    JOIN public.business_members bm ON bm.business_id = b.id
    WHERE bm.user_id = auth.uid()
  )
  AND name LIKE '%/profile.%'
);

-- Allow shop owners to upload profile images for shop members
CREATE POLICY "Shop owners can upload member profile images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'business-images'
  AND name LIKE '%/profile.%'
  AND (storage.foldername(name))[1] IN (
    SELECT sm.business_id::text
    FROM public.shop_members sm
    JOIN public.shops s ON s.id = sm.shop_id
    WHERE public.is_business_member(s.owner_business_id)
    AND sm.status = 'approved'
  )
);

-- Allow shop owners to update member profile images
CREATE POLICY "Shop owners can update member profile images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'business-images'
  AND name LIKE '%/profile.%'
  AND (storage.foldername(name))[1] IN (
    SELECT sm.business_id::text
    FROM public.shop_members sm
    JOIN public.shops s ON s.id = sm.shop_id
    WHERE public.is_business_member(s.owner_business_id)
    AND sm.status = 'approved'
  )
);

-- Allow public to view profile images
CREATE POLICY "Public can view profile images"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'business-images'
  AND name LIKE '%/profile.%'
);