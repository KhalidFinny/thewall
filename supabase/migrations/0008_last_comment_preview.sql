alter table public.posts
  add column last_comment_author text,
  add column last_comment_body text;

create or replace function public.increment_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.posts
  set comment_count = comment_count + 1,
      last_comment_author = new.author,
      last_comment_body = new.body
  where id = new.post_id;
  return new;
end;
$$;

notify pgrst, 'reload schema';
