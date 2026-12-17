-- Eigene Partnerlinks von Creatorn pro Beitrag (z. B. GetYourGuide, CJ)
-- Werden auf der Beitragsseite als „Anzeige“ mit rel="sponsored" gezeigt.
alter table public.creator_submissions
  add column if not exists partner_links jsonb not null default '[]'::jsonb;

-- Schema-Cache von PostgREST neu laden, damit die Spalte sofort nutzbar ist
notify pgrst, 'reload schema';
