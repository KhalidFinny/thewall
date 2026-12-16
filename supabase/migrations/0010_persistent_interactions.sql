-- Persist per-profile post interactions and comment likes.

alter table public.comments
  add column likes integer not null default 0 check (likes >= 0);

create table public.post_interactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  actor text not null check (char_length(btrim(actor)) between 1 and 60),
  kind text not null check (kind in ('like', 'repost', 'save')),
  created_at timestamptz not null default now(),
  primary key (post_id, actor, kind)
);

create index post_interactions_actor_idx
  on public.post_interactions (actor, kind, created_at desc);

alter table public.post_interactions enable row level security;

create policy "post interactions are public to read"
  on public.post_interactions for select
  to anon, authenticated
  using (true);

revoke all on table public.post_interactions from anon, authenticated;
grant select on table public.post_interactions to anon, authenticated;

create table public.comment_likes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  actor text not null check (char_length(btrim(actor)) between 1 and 60),
  created_at timestamptz not null default now(),
  primary key (comment_id, actor)
);

create index comment_likes_actor_idx
  on public.comment_likes (actor);

alter table public.comment_likes enable row level security;

create policy "comment likes are public to read"
  on public.comment_likes for select
  to anon, authenticated
  using (true);

revoke all on table public.comment_likes from anon, authenticated;
grant select on table public.comment_likes to anon, authenticated;

create or replace function public.set_post_interaction(
  target_post uuid,
  actor_name text,
  interaction_kind text,
  active boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  trimmed_actor text := btrim(coalesce(actor_name, ''));
  affected boolean := false;
begin
  if interaction_kind is null or interaction_kind not in ('like', 'repost', 'save') then
    raise exception 'Invalid interaction';
  end if;

  if char_length(trimmed_actor) not between 1 and 60 then
    raise exception 'Invalid actor';
  end if;

  if active is null then
    raise exception 'Invalid active state';
  end if;

  if not exists (select 1 from public.posts where id = target_post) then
    raise exception 'Post not found';
  end if;

  if active then
    insert into public.post_interactions (post_id, actor, kind)
    values (target_post, trimmed_actor, interaction_kind)
    on conflict (post_id, actor, kind) do nothing;
    affected := found;
  else
    delete from public.post_interactions
    where post_id = target_post
      and actor = trimmed_actor
      and kind = interaction_kind;
    affected := found;
  end if;

  if affected then
    if interaction_kind = 'like' then
      update public.posts
      set likes = greatest(0, likes + case when active then 1 else -1 end)
      where id = target_post;
    elsif interaction_kind = 'repost' then
      update public.posts
      set reposts = greatest(0, reposts + case when active then 1 else -1 end)
      where id = target_post;
    end if;
  end if;
end;
$$;

revoke all on function public.set_post_interaction(uuid, text, text, boolean) from public;
grant execute on function public.set_post_interaction(uuid, text, text, boolean) to anon, authenticated;

create or replace function public.set_comment_like(
  target_comment uuid,
  actor_name text,
  active boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  trimmed_actor text := btrim(coalesce(actor_name, ''));
  affected boolean := false;
begin
  if char_length(trimmed_actor) not between 1 and 60 then
    raise exception 'Invalid actor';
  end if;

  if active is null then
    raise exception 'Invalid active state';
  end if;

  if not exists (select 1 from public.comments where id = target_comment) then
    raise exception 'Comment not found';
  end if;

  if active then
    insert into public.comment_likes (comment_id, actor)
    values (target_comment, trimmed_actor)
    on conflict (comment_id, actor) do nothing;
    affected := found;
  else
    delete from public.comment_likes
    where comment_id = target_comment
      and actor = trimmed_actor;
    affected := found;
  end if;

  if affected then
    update public.comments
    set likes = greatest(0, likes + case when active then 1 else -1 end)
    where id = target_comment;
  end if;
end;
$$;

revoke all on function public.set_comment_like(uuid, text, boolean) from public;
grant execute on function public.set_comment_like(uuid, text, boolean) to anon, authenticated;

drop function if exists public.adjust_post_reaction(uuid, text, integer);
drop function if exists public.adjust_post_repost(uuid, integer);

notify pgrst, 'reload schema';
