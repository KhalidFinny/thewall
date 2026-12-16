-- Serve demo media from app assets and persist the profile in Supabase.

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
        or not (
          element->>'url' ~ '^https://'
          or (
            element->>'url' ~ '^/[A-Za-z0-9._/-]+$'
            and element->>'url' !~ '^//'
          )
        )
    );
$$;

update public.posts
set media = jsonb_build_array(
  jsonb_build_object('url', '/mockup/design-board.webp', 'type', 'image'),
  jsonb_build_object('url', '/mockup/editorial-slide.webp', 'type', 'image')
)
where id = 'a1111111-1111-4111-8111-111111111102';

update public.posts
set media = jsonb_build_array(
  jsonb_build_object('url', '/mockup/poster.webp', 'type', 'image')
)
where id = 'a1111111-1111-4111-8111-111111111103';

create table public.wall_profile (
  id integer primary key default 1 check (id = 1),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  about text not null default '' check (char_length(about) <= 60),
  work text not null default '' check (char_length(work) <= 60),
  networks text not null default '' check (char_length(networks) <= 60),
  city text not null default '' check (char_length(city) <= 60),
  following integer not null default 128 check (following between 0 and 999999),
  followers integer not null default 482 check (followers between 0 and 999999),
  photo text check (
    photo is null
    or (photo like 'data:image/%' and char_length(photo) <= 1500000)
  ),
  updated_at timestamptz not null default now()
);

alter table public.wall_profile enable row level security;

create policy "wall profile is public to read"
  on public.wall_profile for select
  to anon, authenticated
  using (true);

revoke all on table public.wall_profile from anon, authenticated;
grant select on table public.wall_profile to anon, authenticated;

create or replace function public.save_wall_profile(
  profile_name text,
  profile_about text,
  profile_work text,
  profile_networks text,
  profile_city text,
  profile_following integer,
  profile_followers integer,
  profile_photo text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  trimmed_name text := btrim(coalesce(profile_name, ''));
begin
  if char_length(trimmed_name) not between 1 and 60 then
    raise exception 'Invalid profile name';
  end if;

  if char_length(coalesce(profile_about, '')) > 60
    or char_length(coalesce(profile_work, '')) > 60
    or char_length(coalesce(profile_networks, '')) > 60
    or char_length(coalesce(profile_city, '')) > 60 then
    raise exception 'Profile field too long';
  end if;

  if profile_following is null
    or profile_following not between 0 and 999999
    or profile_followers is null
    or profile_followers not between 0 and 999999 then
    raise exception 'Invalid profile counts';
  end if;

  if profile_photo is not null and (
    profile_photo not like 'data:image/%'
    or char_length(profile_photo) > 1500000
  ) then
    raise exception 'Invalid profile photo';
  end if;

  insert into public.wall_profile (
    id, name, about, work, networks, city, following, followers, photo, updated_at
  )
  values (
    1,
    trimmed_name,
    btrim(coalesce(profile_about, '')),
    btrim(coalesce(profile_work, '')),
    btrim(coalesce(profile_networks, '')),
    btrim(coalesce(profile_city, '')),
    profile_following,
    profile_followers,
    profile_photo,
    now()
  )
  on conflict (id) do update
  set name = excluded.name,
      about = excluded.about,
      work = excluded.work,
      networks = excluded.networks,
      city = excluded.city,
      following = excluded.following,
      followers = excluded.followers,
      photo = excluded.photo,
      updated_at = now();
end;
$$;

revoke all on function public.save_wall_profile(
  text, text, text, text, text, integer, integer, text
) from public;
grant execute on function public.save_wall_profile(
  text, text, text, text, text, integer, integer, text
) to anon, authenticated;

notify pgrst, 'reload schema';
