-- Nachweis: Creator bestätigen die Bildrechte (Checkbox im Creator-Bereich).
-- Gespeichert werden Zeitpunkt, Version und Wortlaut der Erklärung, IP-Adresse und Gerät.
-- Einträge werden nie überschrieben – jede Bestätigung ist eine eigene Zeile.
-- Gefahrlos mehrfach ausführbar.

create table if not exists public.creator_consents (
  id                 uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  kind               text not null,              -- z. B. 'image_rights'
  version            text not null,              -- Version des Wortlauts
  text               text not null,              -- Wortlaut zum Zeitpunkt der Bestätigung
  context            text,                       -- wo bestätigt: 'profil' oder 'beitrag'
  ip                 text,
  user_agent         text,
  accepted_at        timestamptz not null default now()
);

create index if not exists creator_consents_profile_idx on public.creator_consents (creator_profile_id, kind, accepted_at desc);

-- Nur der Server (Service-Schlüssel) darf lesen und schreiben
alter table public.creator_consents enable row level security;

select count(*) as bestaetigungen from public.creator_consents;
