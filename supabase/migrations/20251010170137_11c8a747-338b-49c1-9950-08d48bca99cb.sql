-- Add public read policy for business_images so visitors can see them
CREATE POLICY "public read business_images" 
ON public.business_images 
FOR SELECT 
TO public
USING (true);