# The Wall

A modern personal wall and social feed built with **Next.js App Router**, **React 19**, **Supabase**, **Tailwind CSS v4**, and **shadcn/ui**. Share short posts with photos or videos, react and repost, comment in threads, and watch everything update live.

## Features

- **Rich composer** — share an optional caption with up to 4 photos or videos. Images are resized in the browser, uploaded in parallel to Supabase Storage, and served with long-lived cache headers.
- **Live feed** — posts, reactions, comments, and comment likes sync in real time through Supabase Realtime.
- **Persistent interactions** — likes, reposts, saves, comments, and comment likes are stored in Supabase with optimistic UI and rollback on failure.
- **Sorted tabs** — Liked and Reposts tabs are sorted by post time, newest first, matching the timestamps shown on cards.
- **Media viewer** — open feed images and the Images tab in a Twitter-style lightbox with previous/next controls, keyboard arrows, Escape/backdrop close, and scroll lock.
- **Threaded comments** — compact latest-comment previews outside the thread, full threads inside, and persisted likes on comments.
- **Editable profile** — name, bio, work, networks, city, and a square photo cropper with drag, pinch/scroll scaling, and zoom buttons. The profile is saved in Supabase and mirrored locally, so deployments and browsers load the same profile; editing the name updates earlier posts, comments, and interactions.
- **Polished UX** — toast notifications for success, warning, and error states, responsive blue theme, reduced-motion support, accessible labels, and smooth transitions.

## Tech Stack

- [Next.js 16](https://nextjs.org/) with the App Router and Turbopack
- [React 19](https://react.dev/)
- [Supabase](https://supabase.com/) — Postgres, Realtime, Storage, RLS, and RPCs
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) and [Radix UI](https://www.radix-ui.com/)
- [Bun](https://bun.sh/) and [Biome](https://biomejs.dev/)

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed
- A Supabase project

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Set these values in `.env.local`:

| Variable                        | Description                        |
| ------------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Your Supabase project URL          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase publishable/anon key |

Use only the publishable/anon key in the app. Never put a `service_role` or `sb_secret_` key in client code or commit `.env.local`.

### 3. Set up the database

Run the SQL files in `supabase/migrations/` in numbered order using the Supabase SQL Editor or CLI:

1. `0001_init_posts.sql` — posts table, indexes, RLS, Realtime
2. `0002_seed_posts.sql` — sample posts
3. `0003_today_simulation.sql` — optional `pg_cron` demo schedule that unschedules itself
4. `0004_post_media_and_storage.sql` — media storage bucket and policies
5. `0005_threads_reactions.sql` — comments, reactions, and triggers
6. `0006_reposts.sql` — repost counter and RPC
7. `0007_mockup_seed.sql` — sample seed data
8. `0008_last_comment_preview.sql` — latest-comment preview columns on posts
9. `0009_post_media_array.sql` — `media` JSON array (up to 4 attachments) and optional captions
10. `0010_persistent_interactions.sql` — persisted post interactions, comment likes, and RPCs
11. `0011_rename_profile_identity.sql` — rename profile content and interactions when the profile name changes
12. `0012_fresh_mockup_feed.sql` — resets the wall and seeds the demo feed, comments, and reactions
13. `0013_profile_persistence_and_repo_media.sql` — serves demo images from `public/mockup/` and adds the Supabase-backed profile table and RPC
14. `0014_account_only_mockup_media.sql` — resets the demo feed so all media posts belong to the wall profile account and mock accounts are text-only

> `0007_mockup_seed.sql`, `0012_fresh_mockup_feed.sql`, and `0014_account_only_mockup_media.sql` replace existing wall data. Skip them if you want to keep your own content.

The migrations create the public `wall-media` Storage bucket (20 MB limit, image/video MIME allowlist) and the `post_interactions`, `comment_likes`, `wall_profile`, `set_post_interaction`, `set_comment_like`, `save_wall_profile`, and `rename_wall_profile` database objects. Demo feed images ship in `public/mockup/`, so deployments do not depend on the development Supabase bucket.

### 4. Run locally

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
bun run dev        # Start the development server
bun run build      # Production build
bun run lint       # Biome checks
bun run typecheck  # TypeScript checks
bun run format     # Format with Biome
```

## Project Structure

```text
src/
  app/                      Next.js App Router entry points
  features/
    wall/
      components/
        composer/           Post composer and media attachments
        feed/               Feed, post cards, comment threads
        header/             Sticky header, showcase nav, profile menu
        icons/              Inline SVG icon set
        media/              Shared media lightbox viewer
        profile/            Profile card, tabs, photo crop, edit dialog, gallery
        screen/             Main wall screen composition
      hooks/                Profile, session, and feed state hooks
      lib/                  Supabase client, typed queries, validation, uploads
  shared/
    components/ui/          Shared UI primitives, including toasts and menus
    hooks/                  Copy-link helper
    utils/                  `cn` utility
  styles/                   Global styles and design tokens
supabase/
  migrations/               Numbered SQL migrations
```

## How It Works

- **Profile** — saved in the single-row `public.wall_profile` table through the `save_wall_profile` RPC and mirrored to `localStorage` (`my-wall/profile/v1`). There is no authentication layer; posts, comments, and interactions use the profile name as the actor. On first load, a local profile with no Supabase row is synced up automatically. Renaming the profile calls `rename_wall_profile` to keep earlier content in sync.
- **Storage** — demo feed media is served from the repo at `public/mockup/` (relative URLs). User uploads go to the public Supabase Storage bucket `wall-media` with UUID filenames and insert/select policies only.
- **Database security** — RLS allows public reads and insert-only writes for posts/comments; counters and interaction changes go through security-definer RPC functions. No service-role key belongs in the app.
- **Realtime** — Supabase Realtime subscriptions keep posts and comment threads updated without refreshing.

## Deployment

Deploy to any Next.js-compatible host (for example Vercel). Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the project environment variables. Do not commit `.env.local`; it is ignored by git.

## License

[MIT](LICENSE)
