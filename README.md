# SEVEN. — A Private Collection

A single-page, scrapbook-style web experience (React + Vite + Tailwind) with a
private admin panel you can use to change the **music** and **images** without
touching any code.

## Run it

```bash
npm install
npm run dev        # local development (http://localhost:5173)
```

To run the **persistent** version (changes saved on disk, visible to everyone):

```bash
npm run build      # produces dist/index.html (single file)
npm run start      # serves the site + admin API on http://localhost:3000
```

The live preview runs `npm run start`, so edits you make in the admin panel are
saved to `data/content.json` and uploaded media to `uploads/`.

## The admin panel

- Open it from the **ADMIN.** button in the top bar, or go to `#/admin`.
- Password: `Adam@123` (change it in `src/admin/Admin.tsx` and `server.js`,
  or set `ADMIN_PASSWORD` when starting the server).
- Once signed in you get tabs:
  - **Music** — paste a YouTube link (plays audio-only, hidden player) or upload
    an mp3/m4a file. Browsers only allow sound after a tap, so use the MUSIC
    button in the top bar to start it.
  - **Photos** — replace the archive photographs, the cinema ticket, and write
    captions/dates. You can upload a file or paste an image link.
  - **Months** — one card per month: photo, title, date, caption, message.
  - **Words** — the letter, the flower line, "little things", and the about text.
  - **Chapters** — switch optional chapters on/off, edit the cinema-day details,
    export/import a backup, or reset to the original placeholders.

The header shows **● LIVE** when changes are saving to the site, or **○ LOCAL**
when only this browser is being updated (e.g. running `npm run dev` without the
backend — in that mode changes still work via `localStorage`).

## Connect it to Supabase

By default the backend saves to local files (`data/content.json` + `uploads/`).
To store everything in your own Supabase project instead:

1. Create a Supabase project, then run **`supabase/schema.sql`** in the SQL editor
   (creates the `site_content` table, a public `media` bucket, and read policies).
2. Copy `.env.example` to `.env` and fill in:
   - `SUPABASE_URL` — e.g. `https://xxxx.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API → **service_role** key
     (server-side only; never shipped to the browser)
3. Run it:
   ```bash
   npm run build && npm run start
   ```

When `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are present, the backend
automatically writes content to the `site_content` table and uploads media to the
`media` bucket, returning public URLs. The `Adam@123` admin password still gates
writes — it's checked on the server, and the Supabase key never leaves it. If the
env vars are absent, it falls back to local files automatically.

> The Supabase service-role key bypasses Row Level Security, so the policies in
> the SQL only need to permit **public reads** (which they do). Keep the
> service-role key secret — only ever put it in `.env` on the server.

## How persistence works

- `server.js` is a tiny backend (Node built-ins + `@supabase/supabase-js`). It
  serves the built site and exposes a small API:
  - `GET  /api/content` — the saved content (from Supabase or local file)
  - `POST /api/content` — save content (password required)
  - `POST /api/upload` — save an image/audio file, returns a URL
- The storage target is chosen automatically: **Supabase** when its env vars are
  set, otherwise **local files**.
- The frontend (`src/lib/settings.tsx`) loads from the API first and falls back
  to `localStorage`, then saves every change back to the API when signed in.

## Project layout

```
src/
  data/content.ts     all editable content + types
  lib/settings.tsx    content state, persistence, upload helpers
  admin/Admin.tsx     the admin panel UI
  components/         MusicControl, Navigation, PhotoFrame, …
  chapters/           the experience's chapters
server.js             optional persistence backend
```
