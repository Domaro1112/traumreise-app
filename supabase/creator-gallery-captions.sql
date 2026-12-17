-- Bildtexte für die Galerie im Creator-Profil (Bild-URL → Text)
alter table public.creator_profiles add column if not exists gallery_captions jsonb not null default '{}'::jsonb;
notify pgrst, 'reload schema';
