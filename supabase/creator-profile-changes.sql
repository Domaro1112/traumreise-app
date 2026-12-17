-- Änderungen an veröffentlichten Creator-Profilen: werden erst nach Prüfung übernommen
alter table public.creator_profiles add column if not exists pending_changes jsonb;
alter table public.creator_profiles add column if not exists pending_submitted_at timestamptz;
notify pgrst, 'reload schema';
