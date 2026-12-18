-- ApeAround: Gutschriften für Creator-Auszahlungen
-- Einmal im Supabase SQL Editor ausführen.
--
-- 1. creator_billing:      Auszahlungs- und Steuerangaben, die der Creator selbst einträgt
-- 2. creator_credit_notes: erstellte Gutschriften (fortlaufend nummeriert, unveränderlich)
-- Gutschriften werden NICHT automatisch gelöscht – Aufbewahrungspflicht 10 Jahre (§ 147 AO).

create table if not exists public.creator_billing (
  creator_id      uuid primary key references public.creator_profiles(id) on delete restrict,
  full_name       text not null,
  street          text not null,
  zip             text not null,
  city            text not null,
  country         text not null default 'Deutschland',
  vat_status      text not null check (vat_status in ('kleinunternehmer', 'regelbesteuert')),
  tax_number      text,
  vat_id          text,
  account_holder  text not null,
  iban            text not null,
  updated_at      timestamptz not null default now()
);

create sequence if not exists public.creator_credit_note_seq start 1;

create table if not exists public.creator_credit_notes (
  id               uuid primary key default gen_random_uuid(),
  number           text not null unique,
  payout_id        uuid not null unique references public.creator_payouts(id) on delete restrict,
  creator_id       uuid not null references public.creator_profiles(id) on delete restrict,
  issued_at        timestamptz not null default now(),
  service_from     date,
  service_to       date,
  gross            numeric(10,2) not null,
  net              numeric(10,2) not null,
  vat_rate         numeric(4,2)  not null default 0,
  vat              numeric(10,2) not null default 0,
  vat_status       text not null,
  recipient        jsonb not null,   -- Angaben des Creators zum Zeitpunkt der Gutschrift
  issuer           jsonb not null,   -- deine Angaben zum Zeitpunkt der Gutschrift
  items            jsonb not null default '[]'::jsonb,
  sent_at          timestamptz,
  sent_to          text,
  created_at       timestamptz not null default now()
);

create index if not exists creator_credit_notes_creator_idx on public.creator_credit_notes (creator_id, issued_at desc);

-- Fortlaufende Nummer: GS-2027-0001, GS-2027-0002, …
create or replace function public.next_credit_note_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'GS-' || to_char(now() at time zone 'Europe/Berlin', 'YYYY') || '-' || lpad(nextval('public.creator_credit_note_seq')::text, 4, '0');
$$;

-- Nur der Server (Service-Rolle) liest und schreibt
alter table public.creator_billing      enable row level security;
alter table public.creator_credit_notes enable row level security;
revoke all on public.creator_billing, public.creator_credit_notes from anon, authenticated;
grant all  on public.creator_billing, public.creator_credit_notes to service_role;
revoke all on function public.next_credit_note_number() from public, anon, authenticated;
grant execute on function public.next_credit_note_number() to service_role;
grant usage on sequence public.creator_credit_note_seq to service_role;

notify pgrst, 'reload schema';

-- Kontrolle: sollte „gutschriften: 0“ zeigen
select count(*) as gutschriften from public.creator_credit_notes;
