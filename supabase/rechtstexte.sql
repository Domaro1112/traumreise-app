-- Rechtstexte (Impressum, Datenschutz, AGB, Affiliate-Hinweis) im Admin pflegbar.
-- Einmal im Supabase SQL Editor ausführen. Solange eine Seite hier keine Zeile hat,
-- zeigt die Website den Standardtext aus lib/legal-defaults.js.
create table if not exists public.legal_pages (
  slug        text primary key check (slug in ('impressum', 'datenschutz', 'agb', 'affiliate-hinweis')),
  title       text not null default '',
  content     text not null default '',
  stand       text not null default '',
  updated_at  timestamptz not null default now()
);

-- Zugriff nur über den Server (Service-Key); keine öffentlichen Policies.
alter table public.legal_pages enable row level security;
