create or replace function public.is_valid_post_media(items jsonb)
returns boolean
language sql
immutable
as $$
  select jsonb_typeof(items) = 'array'
    and jsonb_array_length(items) <= 4
    and not exists (
      select 1
      from jsonb_array_elements(items) as element
      where jsonb_typeof(element) <> 'object'
        or element->>'type' not in ('image', 'video')
        or element->>'url' is null
        or element->>'url' !~ '^https://'
    );
$$;

alter table public.posts add column media jsonb not null default '[]'::jsonb;

update public.posts
set media = jsonb_build_array(
  jsonb_build_object('url', media_url, 'type', media_type)
)
where media_url is not null and media_type is not null;

alter table public.posts drop constraint if exists posts_media_pair;
alter table public.posts drop constraint if exists posts_media_url_scheme;
alter table public.posts drop column media_url;
alter table public.posts drop column media_type;

alter table public.posts drop constraint if exists posts_body_check;
alter table public.posts add constraint posts_body_check check (
  (char_length(btrim(body)) between 1 and 280)
  or (btrim(body) = '' and jsonb_array_length(media) > 0)
);
alter table public.posts add constraint posts_media_valid check (
  public.is_valid_post_media(media)
);

drop policy if exists "anyone can share a post" on public.posts;
create policy "anyone can share a post"
  on public.posts for insert
  to anon, authenticated
  with check (
    char_length(btrim(author)) between 1 and 60
    and char_length(btrim(body)) <= 280
    and (char_length(btrim(body)) >= 1 or jsonb_array_length(media) > 0)
    and public.is_valid_post_media(media)
  );

notify pgrst, 'reload schema';
