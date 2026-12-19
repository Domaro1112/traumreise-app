-- ─────────────────────────────────────────────────────────────────────────────
-- Creator „online / zuletzt aktiv“ im Admin.
-- Wird gesetzt, solange ein Creator seinen Creator-Bereich geöffnet hat
-- (höchstens einmal pro Minute aktualisiert). Nur ein Zeitstempel, keine IP.
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.creator_profiles add column if not exists hub_last_seen_at timestamptz;

notify pgrst, 'reload schema';
