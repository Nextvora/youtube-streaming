# StreamHub

A modern YouTube-style streaming platform built with Next.js, Supabase, and Vercel Blob.

## Features

- Auth with Supabase (sign up, login, session handling)
- Creator Studio with real video upload flow
- Video metadata stored in Supabase (`public.videos`)
- Video files stored in Vercel Blob
- Watch page with real streaming endpoint
- Settings page backed by real profile data
- Toast-based UX feedback and professional dialogs

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Supabase (Auth + Postgres)
- Vercel Blob
- Tailwind CSS + Radix UI

## Project Structure

- `app/` - pages and API routes
- `components/` - UI and feature components
- `contexts/` - session/user context
- `lib/` - Supabase clients and schema bootstrap helpers
- `scripts/` - SQL/bootstrap scripts

## Prerequisites

- Node.js 20+
- npm 10+
- Supabase project
- Vercel Blob store + token

## Environment Variables

Create `.env` in the project root.

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `POSTGRES_URL` or `POSTGRES_URL_NON_POOLING`
- `BLOB_READ_WRITE_TOKEN`

Optional variables:

- `BLOB_UPLOAD_ACCESS` (`private` default, or `public`)
- `PG_SSL_ALLOW_SELF_SIGNED` (`true` default behavior)

## Local Development

Install dependencies:

```bash
npm install
```

Run dev server:

```bash
npm run dev
```

Type check:

```bash
npx tsc --noEmit
```

Production build:

```bash
npm run build
```

## Database Bootstrapping

The app can auto-bootstrap required tables/policies when missing.

Manual bootstrap endpoint:

- `GET /api/db-init`

This creates/ensures core schema:

- `public.profiles`
- `public.videos`
- related RLS policies
- auth profile trigger (`handle_new_user`)

## Upload & Storage Flow

1. User uploads a video from Studio.
2. File is uploaded to Vercel Blob.
3. Metadata is inserted into `public.videos`.
4. Studio fetches videos from `/api/videos`.
5. Watch page streams video from `/api/videos/[id]/stream`.

## Deployment (Vercel)

1. Push this repo to GitHub.
2. Import project in Vercel.
3. Add all required environment variables in Vercel Project Settings.
4. Deploy.

This repo includes a `vercel.json` for deployment defaults.

## API Routes (Core)

- `GET /api/videos`
- `POST /api/videos`
- `GET /api/videos/[id]`
- `PATCH /api/videos/[id]`
- `DELETE /api/videos/[id]`
- `GET /api/videos/[id]/stream`
- `GET /api/settings/profile`
- `PATCH /api/settings/profile`
- `GET /api/db-init`

## Notes

- If you see schema cache errors (`public.profiles` / `public.videos`), call `/api/db-init` once.
- If SSL chain errors appear in local dev, verify your Postgres URL and SSL settings.
