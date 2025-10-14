-- Fix profile image upload policies
-- Drop the incorrect policy
DROP POLICY IF EXISTS "Members can upload own profile image" ON storage.objects;

-- Recreate with correct logic - check if user is member of the business
CREATE POLICY "Members can upload own profile image"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'business-images' 
  AND name LIKE '%/profile.%'
  AND (storage.foldername(name))[1] IN (
    SELECT b.id::text 
    FROM public.businesses b
    JOIN public.business_members bm ON bm.business_id = b.id
    WHERE bm.user_id = auth.uid()
  )
);