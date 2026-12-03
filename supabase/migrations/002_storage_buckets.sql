-- SAIKO commission: Storage Buckets & Access Policies (Step 1)
-- Public bucket: shop branding & portfolio images
-- Private bucket: customer reference files, payment slips, and original deliverables

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-assets',
  'public-assets',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit)
values (
  'order-files',
  'order-files',
  false,
  15728640 -- 15 MB per file
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit;

-- Public-assets policies: everyone can view; only shop admins can upload/update/delete
drop policy if exists "public_assets_read" on storage.objects;
create policy "public_assets_read"
  on storage.objects
  for select
  using (bucket_id = 'public-assets');

drop policy if exists "public_assets_admin_insert" on storage.objects;
create policy "public_assets_admin_insert"
  on storage.objects
  for insert
  with check (bucket_id = 'public-assets' and public.is_shop_admin());

drop policy if exists "public_assets_admin_update" on storage.objects;
create policy "public_assets_admin_update"
  on storage.objects
  for update
  using (bucket_id = 'public-assets' and public.is_shop_admin())
  with check (bucket_id = 'public-assets' and public.is_shop_admin());

drop policy if exists "public_assets_admin_delete" on storage.objects;
create policy "public_assets_admin_delete"
  on storage.objects
  for delete
  using (bucket_id = 'public-assets' and public.is_shop_admin());

-- Order-files policies: private! Direct access for shop admins only.
-- Customers upload/download via Edge Functions using short-lived Signed URLs.
drop policy if exists "order_files_admin_all" on storage.objects;
create policy "order_files_admin_all"
  on storage.objects
  for all
  using (bucket_id = 'order-files' and public.is_shop_admin())
  with check (bucket_id = 'order-files' and public.is_shop_admin());
