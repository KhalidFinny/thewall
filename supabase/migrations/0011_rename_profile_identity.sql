-- Rename a profile's existing posts, comments, and interactions when the local profile name changes.

create or replace function public.rename_wall_profile(
  previous_name text,
  next_name text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  old_actor text := btrim(coalesce(previous_name, ''));
  new_actor text := btrim(coalesce(next_name, ''));
begin
  if char_length(old_actor) not between 1 and 60
    or char_length(new_actor) not between 1 and 60 then
    raise exception 'Invalid profile name';
  end if;

  if old_actor = new_actor then
    return;
  end if;

  update public.posts
  set author = new_actor
  where author = old_actor;

  update public.posts
  set last_comment_author = new_actor
  where last_comment_author = old_actor;

  update public.comments
  set author = new_actor
  where author = old_actor;

  insert into public.post_interactions (post_id, actor, kind, created_at)
  select post_id, new_actor, kind, created_at
  from public.post_interactions
  where actor = old_actor
  on conflict (post_id, actor, kind) do nothing;

  delete from public.post_interactions
  where actor = old_actor;

  insert into public.comment_likes (comment_id, actor, created_at)
  select comment_id, new_actor, created_at
  from public.comment_likes
  where actor = old_actor
  on conflict (comment_id, actor) do nothing;

  delete from public.comment_likes
  where actor = old_actor;
end;
$$;

revoke all on function public.rename_wall_profile(text, text) from public;
grant execute on function public.rename_wall_profile(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
