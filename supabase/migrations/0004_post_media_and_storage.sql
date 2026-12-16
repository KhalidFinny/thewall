alter table public.posts
  add column media_url text,
  add column media_type text;

alter table public.posts
  add constraint posts_media_pair check (
    (media_url is null and media_type is null)
    or (media_url is not null and media_type in ('image', 'video'))
  ),
  add constraint posts_media_url_scheme check (
    media_url is null or media_url ~ '^https://'
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wall-media',
  'wall-media',
  true,
  20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "anyone can view wall media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'wall-media');

create policy "anyone can upload wall media"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'wall-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif|mp4|webm|mov)$'
  );
