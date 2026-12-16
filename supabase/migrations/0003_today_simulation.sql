-- Temporary demo: queues a few posts for today and inserts them via pg_cron,
-- then unschedules itself when the queue is empty. Safe to drop after today.
create extension if not exists pg_cron;

create table public.sim_posts_queue (
  id bigserial primary key,
  author text not null,
  body text not null,
  send_at timestamptz not null
);

alter table public.sim_posts_queue enable row level security;
revoke all on public.sim_posts_queue from anon, authenticated;

create or replace function public.flush_sim_posts()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.posts (author, body, created_at)
  select author, body, now()
  from public.sim_posts_queue
  where send_at <= now();

  delete from public.sim_posts_queue where send_at <= now();

  if not exists (select 1 from public.sim_posts_queue) then
    perform cron.unschedule('simulate-wall-posts');
  end if;
end;
$$;

revoke all on function public.flush_sim_posts() from public, anon, authenticated;

insert into public.sim_posts_queue (author, body, send_at) values
  ('Nadia', 'Greg, your wall is live. Posting this from another tab, no refresh needed.', now() + interval '8 minutes'),
  ('Omar', 'Just pulled up the wall. Who let Greg pick the blue?', now() + interval '20 minutes'),
  ('Priya', 'Testing the live feed from Jakarta. It works.', now() + interval '38 minutes'),
  ('Ben', 'Somebody check if the feed updates by itself. Oh, it did.', now() + interval '58 minutes');

select cron.schedule('simulate-wall-posts', '* * * * *', $$select public.flush_sim_posts()$$);
