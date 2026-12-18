-- Creator-Beitrag als Highlight ganz oben im Reiseblog (Aufmacher).
-- Es gibt immer höchstens ein Highlight; gesetzt wird es im Admin unter „Creator-Inhalte“.
-- Gefahrlos mehrfach ausführbar.

alter table public.creator_submissions add column if not exists highlighted_at timestamptz;

select count(*) filter (where highlighted_at is not null) as highlights from public.creator_submissions;
