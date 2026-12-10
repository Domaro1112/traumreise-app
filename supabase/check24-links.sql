-- CHECK24-Suchlink je Reiseziel (Button „Angebote bei CHECK24“ auf der Reiseziel-Seite)
alter table public.destinations add column if not exists check24_url text;
