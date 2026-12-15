-- ─────────────────────────────────────────────────────────────────────────────
-- Creator-Videos: eingebettete Reels, TikToks und YouTube-Videos
-- Einmal im Supabase SQL-Editor ausführen. Kann gefahrlos mehrfach laufen.
--
-- Gespeichert wird nur der Link (kein Video-Upload). Auf der Website wird der
-- Player erst nach einem Klick geladen (Zwei-Klick-Lösung, DSGVO).
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.creator_videos (
  id                 uuid        primary key default gen_random_uuid(),
  creator_profile_id uuid        not null references public.creator_profiles(id) on delete cascade,
  platform           text        not null check (platform in ('instagram', 'tiktok', 'youtube')),
  url                text        not null,
  video_id           text        not null,
  orientation        text        not null default 'portrait' check (orientation in ('portrait', 'landscape')),
  title              text        not null,
  destination_slug   text,
  cover_image_url    text,
  status             text        not null default 'submitted' check (status in ('submitted', 'published', 'rejected', 'archived')),
  rejection_reason   text,
  submitted_at       timestamptz not null default now(),
  published_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists idx_creator_videos_profile     on public.creator_videos (creator_profile_id);
create index if not exists idx_creator_videos_status      on public.creator_videos (status);
create index if not exists idx_creator_videos_destination on public.creator_videos (destination_slug) where status = 'published';

-- Dasselbe Video nur einmal pro Creator
create unique index if not exists creator_videos_profile_video_key
  on public.creator_videos (creator_profile_id, platform, video_id);

create or replace function public.set_creator_videos_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_creator_videos_updated_at on public.creator_videos;
create trigger trg_creator_videos_updated_at
  before update on public.creator_videos
  for each row execute function public.set_creator_videos_updated_at();

-- RLS: öffentlich nur freigegebene Videos, alles andere läuft über den Server (service_role)
alter table public.creator_videos enable row level security;

drop policy if exists "creator_videos_anon_select" on public.creator_videos;
create policy "creator_videos_anon_select"
  on public.creator_videos for select to anon
  using (status = 'published');

revoke all on public.creator_videos from anon;
revoke all on public.creator_videos from authenticated;
grant select on public.creator_videos to anon;
grant all    on public.creator_videos to service_role;
