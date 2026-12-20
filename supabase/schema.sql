-- ============================================================
--  SEVEN. — Supabase schema
--  Run this once in your Supabase project's SQL editor.
--  The app uses the SERVICE ROLE key server-side, which bypasses
--  Row Level Security, so these policies only need to allow public
--  reads of your content.
--
--  Note: the `media` storage bucket is created automatically by the
--  backend on startup (it calls storage.createBucket). A public bucket
--  already serves its objects to anyone with the URL, so no extra
--  storage policy is required.
-- ============================================================

-- ---------- content table ----------
create table if not exists public.site_content (
  id          text primary key,
  content     jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- anyone (the public site) may read the content
drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content for select
  using (true);
