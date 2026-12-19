-- ─────────────────────────────────────────────────────────────────────────────
-- Newsletter für Creator
--  1. Kampagnen bekommen eine Zielgruppe: Abonnenten (wie bisher) oder Creator.
--  2. Creator-Rundmails gehen an alle freigeschalteten Creator – außer sie haben
--     sie abbestellt (program_mails_opt_out_at). Eigenes Versandprotokoll.
-- Der normale Newsletter bleibt davon unberührt (weiter mit Double-Opt-in).
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.newsletter_campaigns
  add column if not exists audience text not null default 'subscribers';
do $$ begin
  alter table public.newsletter_campaigns
    add constraint newsletter_campaigns_audience_check check (audience in ('subscribers', 'creators'));
exception when duplicate_object then null; end $$;

alter table public.creator_profiles
  add column if not exists program_mails_opt_out_at timestamptz;

create table if not exists public.newsletter_creator_sends (
  id           uuid primary key default gen_random_uuid(),
  campaign_id  uuid not null references public.newsletter_campaigns(id) on delete cascade,
  creator_id   uuid not null references public.creator_profiles(id) on delete cascade,
  status       text not null default 'queued',   -- queued | sent | failed
  resend_id    text,
  error        text,
  created_at   timestamptz not null default now(),
  sent_at      timestamptz,
  unique (campaign_id, creator_id)
);
create index if not exists newsletter_creator_sends_campaign_idx on public.newsletter_creator_sends (campaign_id, status);
alter table public.newsletter_creator_sends enable row level security;
grant select, insert, update, delete on public.newsletter_creator_sends to service_role;

-- Nächste Creator-Empfänger einer Kampagne (Adresse: eigene Kontaktadresse, sonst die der Bewerbung)
create or replace function public.newsletter_next_creator_recipients(p_campaign uuid, p_limit int)
returns table (id uuid, email text)
language sql stable security definer set search_path = public as $$
  select p.id, lower(coalesce(nullif(trim(p.contact_email), ''), a.email)) as email
  from public.creator_profiles p
  left join public.creator_applications a on a.id = p.application_id
  where p.status = 'published'
    and p.program_mails_opt_out_at is null
    and coalesce(nullif(trim(p.contact_email), ''), a.email) is not null
    and not exists (
      select 1 from public.newsletter_creator_sends s
      where s.campaign_id = p_campaign and s.creator_id = p.id
    )
  order by p.published_at nulls last, p.id
  limit greatest(1, least(p_limit, 500));
$$;

create or replace function public.newsletter_count_creator_recipients()
returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int
  from public.creator_profiles p
  left join public.creator_applications a on a.id = p.application_id
  where p.status = 'published'
    and p.program_mails_opt_out_at is null
    and coalesce(nullif(trim(p.contact_email), ''), a.email) is not null;
$$;

revoke all on function public.newsletter_next_creator_recipients(uuid, int) from public, anon, authenticated;
revoke all on function public.newsletter_count_creator_recipients() from public, anon, authenticated;
grant execute on function public.newsletter_next_creator_recipients(uuid, int) to service_role;
grant execute on function public.newsletter_count_creator_recipients() to service_role;

notify pgrst, 'reload schema';
