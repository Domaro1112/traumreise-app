-- ApeAround: Produkte für die Seite „Koffer & Gepäck“ (/koffer-gepaeck)
-- Einmal im Supabase SQL Editor ausführen.

create table if not exists public.luggage_products (
  id          uuid primary key default gen_random_uuid(),
  section     text not null check (section in ('handgepaeck', 'familie', 'kinder', 'camping', 'zubehoer')),
  name        text not null,
  description text,
  facts       text[] not null default '{}',
  badge       text,
  amazon_url  text not null,
  image_url   text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists luggage_products_section_idx on public.luggage_products (section, sort_order);

-- Nur der Server (Service-Rolle) liest und schreibt – kein Zugriff von außen
alter table public.luggage_products enable row level security;

-- Nachtrag: Hinweis „Beispielbild“ auf dem Produktbild (Standard: an)
alter table public.luggage_products add column if not exists image_is_example boolean not null default true;
