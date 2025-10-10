-- Storage policies for business-images bucket

-- Allow business members to upload images to their business folder
CREATE POLICY "Business members can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'business-images' 
  AND (storage.foldername(name))[1]::uuid IN (
    SELECT business_id 
    FROM public.business_members 
    WHERE user_id = auth.uid()
  )
);

-- Allow business members to view their business images
CREATE POLICY "Business members can view their images"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'business-images' 
  AND (storage.foldername(name))[1]::uuid IN (
    SELECT business_id 
    FROM public.business_members 
    WHERE user_id = auth.uid()
  )
);

-- Allow public to view business images (for frontend display)
CREATE POLICY "Public can view business images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'business-images');

-- Allow business members to delete their business images
CREATE POLICY "Business members can delete their images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'business-images' 
  AND (storage.foldername(name))[1]::uuid IN (
    SELECT business_id 
    FROM public.business_members 
    WHERE user_id = auth.uid()
  )
);