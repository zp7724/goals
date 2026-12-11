-- Run this once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.docs (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.docs enable row level security;

-- Only your one shared login can read or write. Change the email if you changed it in src/supabase.js.
create policy "shared login only" on public.docs
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 'us@zeelparth.app')
  with check ((auth.jwt() ->> 'email') = 'us@zeelparth.app');

-- Live sync between your two phones.
alter publication supabase_realtime add table public.docs;
