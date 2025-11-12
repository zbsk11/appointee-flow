-- Create storage bucket for landing page assets
insert into storage.buckets
  (id, name, public)
values
  ('landing-assets', 'landing-assets', true);

-- Allow public read access to landing assets
create policy "Public read access for landing assets"
on storage.objects for select
using (bucket_id = 'landing-assets');

-- Allow authenticated users to upload landing assets (for admin purposes)
create policy "Authenticated users can upload landing assets"
on storage.objects for insert
with check (
  bucket_id = 'landing-assets' 
  and auth.role() = 'authenticated'
);

-- Allow authenticated users to update landing assets
create policy "Authenticated users can update landing assets"
on storage.objects for update
using (
  bucket_id = 'landing-assets' 
  and auth.role() = 'authenticated'
);

-- Allow authenticated users to delete landing assets
create policy "Authenticated users can delete landing assets"
on storage.objects for delete
using (
  bucket_id = 'landing-assets' 
  and auth.role() = 'authenticated'
);