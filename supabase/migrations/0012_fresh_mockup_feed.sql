-- Fresh mockup feed with media, comments, and demo interactions.
-- Existing posts, comments, and their cascaded interactions are replaced.

delete from public.posts;

insert into public.posts (id, author, body, media, created_at) values
  (
    'a1111111-1111-4111-8111-111111111101',
    'Priya',
    'Golden hour on campus and the wall is looking sharp in blue. ✨',
    '[]'::jsonb,
    now() - interval '20 minutes'
  ),
  (
    'a1111111-1111-4111-8111-111111111102',
    'Adelaida',
    'Moodboard for the next project — clean grids, loud type, tiny details.',
    jsonb_build_array(
      jsonb_build_object(
        'url',
        'https://cpteklwkuqejyttfddrm.supabase.co/storage/v1/object/public/wall-media/c011faff-35a2-409a-925f-aa1eb7a25807.webp',
        'type',
        'image'
      ),
      jsonb_build_object(
        'url',
        'https://cpteklwkuqejyttfddrm.supabase.co/storage/v1/object/public/wall-media/6db06735-783b-430b-9c7c-084b18c5b1eb.webp',
        'type',
        'image'
      )
    ),
    now() - interval '45 minutes'
  ),
  (
    'a1111111-1111-4111-8111-111111111103',
    'Juho',
    'Print night. Testing poster layouts and losing track of time.',
    jsonb_build_array(
      jsonb_build_object(
        'url',
        'https://cpteklwkuqejyttfddrm.supabase.co/storage/v1/object/public/wall-media/45cc32f5-0bfd-46db-a3cb-f3d52c7c379b.png',
        'type',
        'image'
      )
    ),
    now() - interval '1 hour 20 minutes'
  ),
  (
    'a1111111-1111-4111-8111-111111111104',
    'Maija',
    'Question of the day: what is one tiny UI detail you always notice?',
    '[]'::jsonb,
    now() - interval '2 hours'
  ),
  (
    'a1111111-1111-4111-8111-111111111105',
    'Alex',
    'Pulled an all-nighter debugging. Turns out sleep is a feature, not a bug.',
    '[]'::jsonb,
    now() - interval '3 hours'
  ),
  (
    'a1111111-1111-4111-8111-111111111106',
    'Anna',
    'Coffee first, then deploy. The wall is live and updating by itself now. ☕',
    '[]'::jsonb,
    now() - interval '5 hours'
  ),
  (
    'a1111111-1111-4111-8111-111111111107',
    'Omar',
    'Testing the feed from the other side of the city. Looking good.',
    '[]'::jsonb,
    now() - interval '8 hours'
  ),
  (
    'a1111111-1111-4111-8111-111111111108',
    'Nadia',
    'New here — hi from Jakarta! 👋',
    '[]'::jsonb,
    now() - interval '1 day'
  );

insert into public.comments (id, post_id, author, body, created_at) values
  (
    'b2222222-2222-4222-8222-222222222201',
    'a1111111-1111-4111-8111-111111111102',
    'Priya',
    'That board is unreal. Saving this for inspiration.',
    now() - interval '16 minutes'
  ),
  (
    'b2222222-2222-4222-8222-222222222202',
    'a1111111-1111-4111-8111-111111111102',
    'Juho',
    'The type and grid combo is so clean.',
    now() - interval '12 minutes'
  ),
  (
    'b2222222-2222-4222-8222-222222222203',
    'a1111111-1111-4111-8111-111111111103',
    'Maija',
    'The poster weight is perfect. Print it!',
    now() - interval '30 minutes'
  );

insert into public.post_interactions (post_id, actor, kind, created_at) values
  -- Demo viewer interactions for both the current profile name and the default profile.
  ('a1111111-1111-4111-8111-111111111105', 'Greg Wientjes', 'like', now() - interval '1 minute'),
  ('a1111111-1111-4111-8111-111111111102', 'Greg Wientjes', 'like', now() - interval '5 minutes'),
  ('a1111111-1111-4111-8111-111111111107', 'Greg Wientjes', 'like', now() - interval '10 minutes'),
  ('a1111111-1111-4111-8111-111111111108', 'Greg Wientjes', 'repost', now() - interval '2 minutes'),
  ('a1111111-1111-4111-8111-111111111103', 'Greg Wientjes', 'repost', now() - interval '6 minutes'),
  ('a1111111-1111-4111-8111-111111111104', 'Greg Wientjes', 'repost', now() - interval '8 minutes'),
  ('a1111111-1111-4111-8111-111111111106', 'Greg Wientjes', 'save', now() - interval '3 minutes'),

  ('a1111111-1111-4111-8111-111111111105', 'Lebron James', 'like', now() - interval '1 minute'),
  ('a1111111-1111-4111-8111-111111111102', 'Lebron James', 'like', now() - interval '5 minutes'),
  ('a1111111-1111-4111-8111-111111111107', 'Lebron James', 'like', now() - interval '10 minutes'),
  ('a1111111-1111-4111-8111-111111111108', 'Lebron James', 'repost', now() - interval '2 minutes'),
  ('a1111111-1111-4111-8111-111111111103', 'Lebron James', 'repost', now() - interval '6 minutes'),
  ('a1111111-1111-4111-8111-111111111104', 'Lebron James', 'repost', now() - interval '8 minutes'),
  ('a1111111-1111-4111-8111-111111111106', 'Lebron James', 'save', now() - interval '3 minutes'),

  -- Mockup community reactions.
  ('a1111111-1111-4111-8111-111111111102', 'Anna', 'like', now() - interval '12 minutes'),
  ('a1111111-1111-4111-8111-111111111103', 'Anna', 'like', now() - interval '20 minutes'),
  ('a1111111-1111-4111-8111-111111111101', 'Priya', 'like', now() - interval '5 minutes'),
  ('a1111111-1111-4111-8111-111111111103', 'Priya', 'like', now() - interval '11 minutes'),
  ('a1111111-1111-4111-8111-111111111102', 'Juho', 'like', now() - interval '14 minutes'),
  ('a1111111-1111-4111-8111-111111111102', 'Maija', 'like', now() - interval '18 minutes'),
  ('a1111111-1111-4111-8111-111111111104', 'Maija', 'like', now() - interval '25 minutes'),
  ('a1111111-1111-4111-8111-111111111103', 'Omar', 'like', now() - interval '30 minutes'),
  ('a1111111-1111-4111-8111-111111111102', 'Alex', 'repost', now() - interval '9 minutes'),
  ('a1111111-1111-4111-8111-111111111103', 'Adelaida', 'repost', now() - interval '40 minutes');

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
  ('b2222222-2222-4222-8222-222222222202', 'Greg Wientjes', now() - interval '4 minutes'),
  ('b2222222-2222-4222-8222-222222222203', 'Greg Wientjes', now() - interval '7 minutes'),
  ('b2222222-2222-4222-8222-222222222202', 'Lebron James', now() - interval '4 minutes'),
  ('b2222222-2222-4222-8222-222222222202', 'Priya', now() - interval '10 minutes');

update public.comments c
set likes = (
  select count(*)::integer
  from public.comment_likes cl
  where cl.comment_id = c.id
);
