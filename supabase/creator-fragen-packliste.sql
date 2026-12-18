-- ApeAround: „Frag Lisa“ (Fragen an Creator), „Das packt … ein“ (Packliste)
-- und Reisestil-Steckbrief. Einmal im Supabase SQL Editor ausführen.

-- ── 1. Fragen an Creator ─────────────────────────────────────────────────────
-- Ablauf: Besucher fragt → Status 'new' → Creator antwortet → 'answered'
-- → du gibst frei → 'published' (öffentlich). 'rejected' = von dir abgelehnt,
-- 'dismissed' = vom Creator übersprungen.
create table if not exists public.creator_questions (
  id                 uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  submission_id      uuid references public.creator_submissions(id) on delete set null,
  question           text not null check (char_length(question) between 5 and 400),
  asker_name         text check (asker_name is null or char_length(asker_name) <= 40),
  answer             text check (answer is null or char_length(answer) <= 1500),
  status             text not null default 'new'
                     check (status in ('new', 'answered', 'published', 'rejected', 'dismissed')),
  ip_hash            text,
  created_at         timestamptz not null default now(),
  answered_at        timestamptz,
  published_at       timestamptz,
  updated_at         timestamptz not null default now()
);

create index if not exists creator_questions_profile_idx on public.creator_questions (creator_profile_id, status, created_at desc);
create index if not exists creator_questions_submission_idx on public.creator_questions (submission_id) where submission_id is not null;
create index if not exists creator_questions_ip_idx on public.creator_questions (ip_hash, created_at) where ip_hash is not null;

-- Nur der Server (Service-Rolle) liest und schreibt – kein Zugriff von außen
alter table public.creator_questions enable row level security;

-- ── 2. Packliste und Reisestil-Steckbrief im Creator-Profil ─────────────────
-- packing_list:  [{ "product_id": "…", "note": "Seit 3 Reisen dabei" }, …]
-- travel_profile: { "budget": "mittel", "pace": "entspannt", "party": "familie", "stay": ["camping"] }
alter table public.creator_profiles add column if not exists packing_list   jsonb not null default '[]'::jsonb;
alter table public.creator_profiles add column if not exists travel_profile jsonb not null default '{}'::jsonb;

notify pgrst, 'reload schema';

-- Kontrolle: sollte „fragen: 0“ zeigen
select count(*) as fragen from public.creator_questions;
