-- Make business-images bucket public so logo and images display properly
UPDATE storage.buckets 
SET public = true 
WHERE id = 'business-images';