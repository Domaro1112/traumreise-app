-- „Erlebt-Siegel“ für Creator-Beiträge: wann, wie bezahlt und mit wem der Creator dort war.
-- Beispiel: {"visited":"2026-05","funding":"self","party":"family","kids":2}
-- Gefahrlos mehrfach ausführbar.

alter table public.creator_submissions add column if not exists experience jsonb;

select count(*) as beitraege, count(experience) as mit_siegel from public.creator_submissions;
