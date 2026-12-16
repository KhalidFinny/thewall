alter table public.posts
  add column reposts integer not null default 0 check (reposts >= 0);

create or replace function public.adjust_post_repost(target_post uuid, delta integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if delta not in (1, -1) then
    raise exception 'Invalid repost delta';
  end if;

  update public.posts
  set reposts = greatest(0, reposts + delta)
  where id = target_post;
end;
$$;

revoke all on function public.adjust_post_repost(uuid, integer) from public;
grant execute on function public.adjust_post_repost(uuid, integer) to anon, authenticated;

notify pgrst, 'reload schema';
