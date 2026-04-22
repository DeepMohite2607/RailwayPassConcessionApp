-- Setup Supabase Storage bucket and policies for event image uploads
-- Run this in Supabase SQL Editor

insert into storage.buckets (id, name, public)
values ('event-images', 'event-images', true)
on conflict (id) do nothing;

-- Allow authenticated users to upload event images
drop policy if exists "Authenticated users can upload event images" on storage.objects;
create policy "Authenticated users can upload event images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'event-images');

-- Allow public read access to event images
drop policy if exists "Public can view event images" on storage.objects;
create policy "Public can view event images"
on storage.objects for select
to public
using (bucket_id = 'event-images');

-- Allow authenticated users to update/delete their uploaded files
drop policy if exists "Authenticated users can update event images" on storage.objects;
create policy "Authenticated users can update event images"
on storage.objects for update
to authenticated
using (bucket_id = 'event-images')
with check (bucket_id = 'event-images');

drop policy if exists "Authenticated users can delete event images" on storage.objects;
create policy "Authenticated users can delete event images"
on storage.objects for delete
to authenticated
using (bucket_id = 'event-images');
