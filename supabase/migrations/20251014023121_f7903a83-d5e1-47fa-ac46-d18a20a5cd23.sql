-- Make 'shop-images' bucket public for front-end access to logos and gallery images
UPDATE storage.buckets SET public = true WHERE id = 'shop-images';

-- Allow public read access to 'shop-images' objects
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Public read shop images'
  ) THEN
    CREATE POLICY "Public read shop images"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'shop-images');
  END IF;
END$$;