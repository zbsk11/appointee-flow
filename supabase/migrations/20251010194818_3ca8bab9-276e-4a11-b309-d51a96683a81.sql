-- Create storage policies for shop-images bucket

-- Allow shop owners to upload their shop logos
CREATE POLICY "Shop owners can upload shop images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'shop-images' 
  AND (storage.foldername(name))[1] IN (
    SELECT id::text FROM shops 
    WHERE is_business_member(owner_business_id)
  )
);

-- Allow shop owners to update their shop logos
CREATE POLICY "Shop owners can update shop images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'shop-images' 
  AND (storage.foldername(name))[1] IN (
    SELECT id::text FROM shops 
    WHERE is_business_member(owner_business_id)
  )
);

-- Allow shop owners to delete their shop logos
CREATE POLICY "Shop owners can delete shop images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'shop-images' 
  AND (storage.foldername(name))[1] IN (
    SELECT id::text FROM shops 
    WHERE is_business_member(owner_business_id)
  )
);

-- Allow public read access to shop images
CREATE POLICY "Anyone can view shop images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'shop-images');