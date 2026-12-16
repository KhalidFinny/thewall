# The Wall — Contributor and AI Agent Guide

General guidance for working on this repository. The Wall is a small public social wall built with **React 19**, **Next.js App Router**, **Supabase**, **Tailwind CSS v4**, and **shadcn/ui**, with **Bun** and **Biome** for tooling.

## Structure

- `src/app/`: App Router entry points, metadata, loading state, icon.
- `src/features/wall/`: self-contained wall feature module.
  - `components/<group>/`: UI grouped by area (`composer`, `feed`, `header`, `icons`, `media`, `profile`, `screen`).
  - `hooks/`: feature state hooks (profile, session, feed/posts).
  - `lib/`: Supabase client, typed queries, validation, uploads, profile helpers.
- `src/shared/`: cross-feature code.
  - `components/ui/`: shared UI primitives, including toasts and dropdown menus.
  - `hooks/`, `utils/`: shared hooks and utilities (`cn`, copy-link).
- `src/styles/`: global styles and design tokens in `theme.css`.
- `supabase/migrations/`: SQL migrations, applied in numbered order.

Use the `@/*` alias for internal imports. Features import shared primitives from `@/shared/...`; do not re-implement them in multiple places.

## Commands

```bash
bun run dev
bun run build
bun run lint
bun run typecheck
bun run format
```

## Environment and Security

`.env.local` (gitignored) needs:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Use the Supabase publishable/anon key only. Never put a `service_role`, `sb_secret_`, or personal access token in the app or commit environment files. Keep `.env.local`, local notes, `.amp/`, and build artifacts untracked.

## Backend

- `public.posts` has `id`, `author`, `body`, `media` (JSON array of up to 4 `{ url, type }` items), `likes`, `dislikes`, `reposts`, `comment_count`, `last_comment_author`, `last_comment_body`, and `created_at`.
- `public.comments` holds threaded comments with `likes`.
- `public.post_interactions` stores `like`, `repost`, and `save` rows per `(post_id, actor, kind)`.
- `public.comment_likes` stores comment likes per `(comment_id, actor)`.
- `public.wall_profile` stores the single shared profile row (`id = 1`), written through the `save_wall_profile` RPC.
- Public reads are allowed through RLS. Posts and comments allow insert-only writes for anon/authenticated; interaction, profile, and counter changes use security-definer RPCs (`set_post_interaction`, `set_comment_like`, `save_wall_profile`, `rename_wall_profile`) and the comment-count trigger. Do not expose broad update/delete policies.
- Realtime is enabled for `posts` and `comments`.
- Media uploads go to the public Supabase Storage bucket `wall-media` (20 MB limit, image/video MIME allowlist, UUID names, insert/select policies only).

Keep SQL changes in `supabase/migrations/` as new numbered files. Never edit an already-applied migration.

## Client Conventions

- The app has no auth backend. The profile lives in Supabase (`public.wall_profile`) and is mirrored to `localStorage` for instant startup/offline fallback; a local profile with no DB row is synced up on load. Interactions are keyed by the profile name. Saving a changed profile name calls `rename_wall_profile` so previous posts, comments, and interaction rows follow the rename.
- Demo media ships in `public/mockup/` and uses relative `/mockup/...` URLs so deployments do not depend on a dev Supabase bucket. User uploads still go to the configured Supabase Storage project.
- Shared feedback uses `ToastProvider` / `useToast` from `src/shared/components/ui/toast.tsx`; use toasts for success, warning, and error outcomes.
- Media previews and the Images tab use the shared `MediaLightbox` from `components/media/media-lightbox.tsx`.
- Respect reduced-motion preferences and keep accessible labels/focus styles on interactive controls.
- Keep files focused and small; avoid speculative abstractions or unused configuration.

## Before Opening a Pull Request

Run:

```bash
bun run format
bun run typecheck
bun run lint
bun run build
```

Remove or clean up any temporary test data and make sure no secrets or local notes are staged.
