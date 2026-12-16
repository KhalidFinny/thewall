create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author text not null default 'Guest' check (char_length(btrim(author)) between 1 and 60),
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now()
);

create index posts_created_at_idx on public.posts (created_at desc);

alter table public.posts enable row level security;

create policy "posts are public to read"
  on public.posts for select
  to anon, authenticated
  using (true);

create policy "anyone can share a post"
  on public.posts for insert
  to anon, authenticated
  with check (
    char_length(btrim(body)) between 1 and 280
    and char_length(btrim(author)) between 1 and 60
  );

grant select, insert on public.posts to anon, authenticated;
revoke update, delete on public.posts from anon, authenticated;

alter publication supabase_realtime add table public.posts;
