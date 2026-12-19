-- ─────────────────────────────────────────────────────────────────────────────
-- Creator-Login per Mail-Link: Anfragen zählen (Schutz vor Missbrauch).
-- Gespeichert werden nur Hash-Werte von IP+Browser und E-Mail, keine Klartexte.
-- Einträge werden nach 24 Stunden automatisch von der Website gelöscht.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.creator_login_requests (
  id          bigint generated always as identity primary key,
  ip_hash     text not null,
  email_hash  text not null,
  created_at  timestamptz not null default now()
);
create index if not exists creator_login_requests_ip_idx    on public.creator_login_requests (ip_hash, created_at);
create index if not exists creator_login_requests_email_idx on public.creator_login_requests (email_hash, created_at);

alter table public.creator_login_requests enable row level security;
-- Keine Policies: nur der Server (Service-Rolle) darf lesen und schreiben.
grant select, insert, delete on public.creator_login_requests to service_role;

notify pgrst, 'reload schema';
