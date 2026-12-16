alter table public.posts
  add column likes integer not null default 0 check (likes >= 0),
  add column dislikes integer not null default 0 check (dislikes >= 0),
  add column comment_count integer not null default 0 check (comment_count >= 0);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author text not null default 'Guest' check (char_length(btrim(author)) between 1 and 60),
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now()
);

create index comments_post_created_idx on public.comments (post_id, created_at);

alter table public.comments enable row level security;

create policy "comments are public to read"
  on public.comments for select
  to anon, authenticated
  using (true);

create policy "anyone can add a comment"
  on public.comments for insert
  to anon, authenticated
  with check (
    char_length(btrim(body)) between 1 and 280
    and char_length(btrim(author)) between 1 and 60
  );

grant select, insert on public.comments to anon, authenticated;
revoke update, delete on public.comments from anon, authenticated;

alter publication supabase_realtime add table public.comments;

create or replace function public.adjust_post_reaction(
  target_post uuid,
  reaction text,
  delta integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if reaction is null or reaction not in ('like', 'dislike') or delta not in (1, -1) then
    raise exception 'Invalid reaction';
  end if;

  update public.posts
  set likes = greatest(0, likes + case when reaction = 'like' then delta else 0 end),
      dislikes = greatest(0, dislikes + case when reaction = 'dislike' then delta else 0 end)
  where id = target_post;
end;
$$;

revoke all on function public.adjust_post_reaction(uuid, text, integer) from public;
grant execute on function public.adjust_post_reaction(uuid, text, integer) to anon, authenticated;

create or replace function public.increment_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.posts
  set comment_count = comment_count + 1
  where id = new.post_id;
  return new;
end;
$$;

revoke all on function public.increment_comment_count() from public;

create trigger comments_increment_count
  after insert on public.comments
  for each row
  execute function public.increment_comment_count();

notify pgrst, 'reload schema';
