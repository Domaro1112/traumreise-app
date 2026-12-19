-- ─────────────────────────────────────────────────────────────────────────────
-- Creator: Hinweise im Creator-Bereich und Prüfung der eigenen Awin-ID
--
-- 1) Awin-Prüfung: Bei Partnern mit Direktabrechnung (z. B. CHECK24) läuft ein
--    Klick erst dann mit der Awin-ID des Creators, wenn ApeAround im Admin
--    bestätigt hat, dass der Partner ihn bei Awin angenommen hat. Bis dahin
--    laufen seine Klicks über die eigene Publisher-ID von ApeAround.
--    Die Bestätigung gilt nur für genau die geprüfte Awin-ID. Ändert der Creator
--    seine ID, muss neu bestätigt werden.
-- 2) Hinweise: Kurze Mitteilungen, die Creator oben im Creator-Bereich sehen,
--    bis sie „Verstanden“ antippen.
--
-- Im Supabase SQL-Editor einmal ausführen. Mehrfaches Ausführen schadet nicht.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) Awin-Prüfung durch ApeAround
alter table public.creator_profiles add column if not exists awin_verified_programs  text[] not null default '{}';
alter table public.creator_profiles add column if not exists awin_verified_id        text;
alter table public.creator_profiles add column if not exists awin_check_requested_at timestamptz;

-- Wer bisher schon eine Freischaltung angehakt hat, erscheint im Admin als „zu prüfen“
update public.creator_profiles
   set awin_check_requested_at = coalesce(awin_check_requested_at, now())
 where awin_publisher_id is not null
   and coalesce(array_length(awin_direct_programs, 1), 0) > 0
   and coalesce(array_length(awin_verified_programs, 1), 0) = 0;

-- 2) Hinweise an Creator
create table if not exists public.creator_notices (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text not null,
  -- all = alle Creator, partner = Creator mit Freischaltung fürs Partnerprogramm,
  -- awin = Creator, die eine eigene Awin-ID eingetragen haben
  audience   text not null default 'all' check (audience in ('all', 'partner', 'awin')),
  active     boolean not null default true,
  ends_at    timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists creator_notices_active_idx on public.creator_notices (active, created_at desc);
alter table public.creator_notices enable row level security;
grant select, insert, update, delete on public.creator_notices to service_role;

create table if not exists public.creator_notice_reads (
  notice_id  uuid not null references public.creator_notices(id) on delete cascade,
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  read_at    timestamptz not null default now(),
  primary key (notice_id, creator_id)
);
alter table public.creator_notice_reads enable row level security;
grant select, insert, update, delete on public.creator_notice_reads to service_role;

-- Kontrolle:
-- select display_name, awin_publisher_id, awin_direct_programs, awin_verified_programs, awin_verified_id from public.creator_profiles where awin_publisher_id is not null;
