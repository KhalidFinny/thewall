-- Reset the demo feed so media posts belong only to the wall profile account.
-- Demo images are served from public/mockup/ via relative URLs.

delete from public.posts;

do $$
declare
  account_name text;
begin
  select btrim(name) into account_name
  from public.wall_profile
  where id = 1;

  if account_name is null or account_name = '' then
    account_name := 'Greg Wientjes';
  end if;

  insert into public.posts (id, author, body, media, created_at) values
    (
      'c3333333-3333-4333-8333-333333333301',
      account_name,
      'Moodboard for the next project — clean grids, loud type, tiny details.',
      jsonb_build_array(
        jsonb_build_object('url', '/mockup/design-board.webp', 'type', 'image'),
        jsonb_build_object('url', '/mockup/editorial-slide.webp', 'type', 'image')
      ),
      now() - interval '20 minutes'
    ),
    (
      'c3333333-3333-4333-8333-333333333302',
      account_name,
      'Print night. Testing poster layouts and losing track of time.',
      jsonb_build_array(
        jsonb_build_object('url', '/mockup/poster.webp', 'type', 'image')
      ),
      now() - interval '45 minutes'
    ),
    (
      'c3333333-3333-4333-8333-333333333303',
      'Priya',
      'Golden hour on campus and the wall is looking sharp in blue. ✨',
      '[]'::jsonb,
      now() - interval '1 hour'
    ),
    (
      'c3333333-3333-4333-8333-333333333304',
      'Adelaida',
      'Saving this layout for the next zine. The grid is so clean.',
      '[]'::jsonb,
      now() - interval '2 hours'
    ),
    (
      'c3333333-3333-4333-8333-333333333305',
      'Juho',
      'Late-night type experiments. Nothing beats a good grid.',
      '[]'::jsonb,
      now() - interval '3 hours'
    ),
    (
      'c3333333-3333-4333-8333-333333333306',
      'Maija',
      'Question of the day: what is one tiny UI detail you always notice?',
      '[]'::jsonb,
      now() - interval '5 hours'
    ),
    (
      'c3333333-3333-4333-8333-333333333307',
      'Alex',
      'Pulled an all-nighter debugging. Turns out sleep is a feature, not a bug.',
      '[]'::jsonb,
      now() - interval '8 hours'
    ),
    (
      'c3333333-3333-4333-8333-333333333308',
      'Anna',
      'Coffee first, then deploy. The wall is live and updating by itself now. ☕',
      '[]'::jsonb,
      now() - interval '1 day'
    ),
    (
      'c3333333-3333-4333-8333-333333333309',
      'Omar',
      'Testing the feed from the other side of the city. Looking good.',
      '[]'::jsonb,
      now() - interval '2 days'
    ),
    (
      'c3333333-3333-4333-8333-333333333310',
      'Nadia',
      'New here — hi from Jakarta! 👋',
      '[]'::jsonb,
      now() - interval '3 days'
    );

  insert into public.comments (id, post_id, author, body, created_at) values
    (
      'd4444444-4444-4444-8444-444444444401',
      'c3333333-3333-4333-8333-333333333301',
      'Priya',
      'That board is unreal. Saving this for inspiration.',
      now() - interval '16 minutes'
    ),
    (
      'd4444444-4444-4444-8444-444444444402',
      'c3333333-3333-4333-8333-333333333301',
      'Juho',
      'The type and grid combo is so clean.',
      now() - interval '12 minutes'
    ),
    (
      'd4444444-4444-4444-8444-444444444403',
      'c3333333-3333-4333-8333-333333333302',
      'Maija',
      'The poster weight is perfect. Print it!',
      now() - interval '30 minutes'
    );

  insert into public.post_interactions (post_id, actor, kind, created_at) values
    ('c3333333-3333-4333-8333-333333333307', account_name, 'like', now() - interval '1 minute'),
    ('c3333333-3333-4333-8333-333333333304', account_name, 'like', now() - interval '5 minutes'),
    ('c3333333-3333-4333-8333-333333333309', account_name, 'like', now() - interval '10 minutes'),
    ('c3333333-3333-4333-8333-333333333310', account_name, 'repost', now() - interval '2 minutes'),
    ('c3333333-3333-4333-8333-333333333308', account_name, 'repost', now() - interval '6 minutes'),
    ('c3333333-3333-4333-8333-333333333305', account_name, 'repost', now() - interval '8 minutes'),
    ('c3333333-3333-4333-8333-333333333306', account_name, 'save', now() - interval '3 minutes'),

    ('c3333333-3333-4333-8333-333333333301', 'Priya', 'like', now() - interval '12 minutes'),
    ('c3333333-3333-4333-8333-333333333301', 'Anna', 'like', now() - interval '14 minutes'),
    ('c3333333-3333-4333-8333-333333333301', 'Juho', 'like', now() - interval '17 minutes'),
    ('c3333333-3333-4333-8333-333333333302', 'Maija', 'like', now() - interval '25 minutes'),
    ('c3333333-3333-4333-8333-333333333302', 'Omar', 'like', now() - interval '30 minutes'),
    ('c3333333-3333-4333-8333-333333333303', 'Priya', 'like', now() - interval '5 minutes'),
    ('c3333333-3333-4333-8333-333333333304', 'Maija', 'like', now() - interval '18 minutes'),
    ('c3333333-3333-4333-8333-333333333305', 'Anna', 'like', now() - interval '20 minutes'),
    ('c3333333-3333-4333-8333-333333333301', 'Alex', 'repost', now() - interval '9 minutes'),
    ('c3333333-3333-4333-8333-333333333302', 'Adelaida', 'repost', now() - interval '40 minutes');

  update public.posts p
  set likes = (
    select count(*)::integer
    from public.post_interactions pi
    where pi.post_id = p.id and pi.kind = 'like'
  ),
  reposts = (
    select count(*)::integer
    from public.post_interactions pi
    where pi.post_id = p.id and pi.kind = 'repost'
  );

  insert into public.comment_likes (comment_id, actor, created_at) values
    ('d4444444-4444-4444-8444-444444444402', account_name, now() - interval '4 minutes'),
    ('d4444444-4444-4444-8444-444444444403', account_name, now() - interval '7 minutes'),
    ('d4444444-4444-4444-8444-444444444402', 'Priya', now() - interval '10 minutes');

  update public.comments c
  set likes = (
    select count(*)::integer
    from public.comment_likes cl
    where cl.comment_id = c.id
  );
end;
$$;
