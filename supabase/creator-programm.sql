-- ─────────────────────────────────────────────────────────────────────────────
-- Creator-Programm: Beteiligung von Creatorn an Partner-Provisionen
-- Einmal im Supabase SQL-Editor ausführen. Kann gefahrlos mehrfach laufen.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) Creator-Profile: Freischaltung, Ref-Code und Beteiligung
alter table public.creator_profiles add column if not exists ref_code          text;
alter table public.creator_profiles add column if not exists partner_enabled   boolean      not null default false;
alter table public.creator_profiles add column if not exists partner_enabled_at timestamptz;
alter table public.creator_profiles add column if not exists commission_share  numeric(5,2) not null default 30;
-- Pro Programm: { "check24": { "enabled": true, "share": 35 }, … }  share = null → Standard-Beteiligung
alter table public.creator_profiles add column if not exists program_shares    jsonb        not null default '{}'::jsonb;

-- Zustimmung zu den Teilnahmebedingungen (im Creator-Bereich per Klick)
alter table public.creator_profiles add column if not exists terms_accepted_at timestamptz;

create unique index if not exists creator_profiles_ref_code_key on public.creator_profiles (lower(ref_code)) where ref_code is not null;

-- Ref-Code für bestehende Profile aus dem Slug vorschlagen (nur wo noch keiner gesetzt ist)
update public.creator_profiles p
   set ref_code = left(regexp_replace(lower(p.slug), '[^a-z0-9-]', '', 'g'), 30)
 where p.ref_code is null
   and not exists (select 1 from public.creator_profiles q
                    where lower(q.ref_code) = left(regexp_replace(lower(p.slug), '[^a-z0-9-]', '', 'g'), 30));

-- 2) Partnerprogramme, an denen Creator beteiligt werden können
create table if not exists public.creator_programs (
  key        text primary key,
  label      text        not null,
  network    text        not null default 'awin',
  providers  text[]      not null default '{}',   -- Anbieter-Schlüssel aus /go/[provider]
  merchant_ids text[]    not null default '{}',   -- Awin-Merchant-IDs für den Abgleich der Buchungen
  active     boolean     not null default true,
  sort       int         not null default 0,
  created_at timestamptz not null default now()
);

insert into public.creator_programs (key, label, network, providers, merchant_ids, active, sort) values
  ('check24',     'CHECK24',      'awin', array['check24','check24_hotel','check24_urlaub','check24_mietwagen','check24_car_rental'], array['9364'], true, 1),
  ('campinginfo', 'camping.info', 'awin', array['campinginfo'], array['44063'], true, 2),
  ('ferienparks', 'Ferienparks',  'awin', array['centerparcs','landal','roompot','topparken','sunparks','eurocamp','novasol'], array[]::text[], true, 3),
  ('roadsurfer',  'roadsurfer',   'awin', array['roadsurfer'], array[]::text[], false, 4),
  ('holidaycheck','HolidayCheck', 'awin', array['holidaycheck'], array['13877'], false, 5)
on conflict (key) do nothing;

-- 3) Besuche über Creator-Links (?ref=…)
create table if not exists public.creator_visits (
  id           uuid        primary key default gen_random_uuid(),
  creator_id   uuid        not null references public.creator_profiles(id) on delete cascade,
  path         text,
  visitor_hash text,
  device       text,
  created_at   timestamptz not null default now()
);
create index if not exists creator_visits_creator_idx on public.creator_visits (creator_id, created_at desc);

-- 4) Klicks zu Partnern: welchem Creator zugeordnet
alter table public.affiliate_clicks add column if not exists creator_id uuid references public.creator_profiles(id) on delete set null;
alter table public.affiliate_clicks add column if not exists source_path text;
create index if not exists affiliate_clicks_creator_idx on public.affiliate_clicks (creator_id, created_at desc) where creator_id is not null;

-- 5) Auszahlungen
create table if not exists public.creator_payouts (
  id           uuid          primary key default gen_random_uuid(),
  creator_id   uuid          not null references public.creator_profiles(id) on delete cascade,
  amount       numeric(10,2) not null,
  status       text          not null default 'requested' check (status in ('requested','paid','rejected')),
  note         text,
  requested_at timestamptz   not null default now(),
  paid_at      timestamptz
);
create index if not exists creator_payouts_creator_idx on public.creator_payouts (creator_id, requested_at desc);

-- 6) Provisionen (aus Awin übernommen oder von Hand eingetragen)
create table if not exists public.creator_commissions (
  id                 uuid          primary key default gen_random_uuid(),
  creator_id         uuid          not null references public.creator_profiles(id) on delete cascade,
  program_key        text,
  click_id           uuid,
  source             text          not null default 'manual' check (source in ('awin','manual')),
  external_id        text,                                   -- Awin-Transaktions-ID
  booked_at          timestamptz   not null default now(),
  status             text          not null default 'pending' check (status in ('pending','approved','declined')),
  partner_commission numeric(10,2) not null default 0,       -- was ApeAround vom Partner bekommt
  share_percent      numeric(5,2)  not null default 0,
  creator_amount     numeric(10,2) not null default 0,       -- Anteil des Creators
  currency           text          not null default 'EUR',
  payout_id          uuid          references public.creator_payouts(id) on delete set null,
  note               text,
  created_at         timestamptz   not null default now(),
  updated_at         timestamptz   not null default now()
);
create unique index if not exists creator_commissions_external_key on public.creator_commissions (source, external_id) where external_id is not null;
create index if not exists creator_commissions_creator_idx on public.creator_commissions (creator_id, booked_at desc);

-- 7) Rechtstexte: neue Seite „Teilnahmebedingungen Creator-Programm“ zulassen
do $$ begin
  if to_regclass('public.legal_pages') is not null then
    alter table public.legal_pages drop constraint if exists legal_pages_slug_check;
    alter table public.legal_pages add constraint legal_pages_slug_check
      check (slug in ('impressum', 'datenschutz', 'agb', 'affiliate-hinweis', 'creator-bedingungen'));
  end if;
end $$;

-- 8) Zugriff nur über den Server (Service-Role). Keine öffentlichen Policies.
alter table public.creator_programs    enable row level security;
alter table public.creator_visits      enable row level security;
alter table public.creator_payouts     enable row level security;
alter table public.creator_commissions enable row level security;

revoke all on public.creator_programs, public.creator_visits, public.creator_payouts, public.creator_commissions from anon, authenticated;
grant all  on public.creator_programs, public.creator_visits, public.creator_payouts, public.creator_commissions to service_role;
