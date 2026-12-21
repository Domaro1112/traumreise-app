-- ─────────────────────────────────────────────────────────────────────────────
-- Reiseblog: Artikel zeitgesteuert veröffentlichen
--
-- Ein Entwurf mit scheduled_at wird automatisch veröffentlicht, sobald der
-- Zeitpunkt erreicht ist. Das übernimmt der bestehende Zeitplan-Job
-- (/api/cron/newsletter, alle 5 Minuten – siehe newsletter-zeitplan.sql).
--
-- Im Supabase SQL-Editor einmal ausführen. Mehrfaches Ausführen schadet nicht.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.blog_articles add column if not exists scheduled_at timestamptz;

create index if not exists blog_articles_scheduled_idx
  on public.blog_articles (scheduled_at)
  where scheduled_at is not null;

-- Kontrolle: geplante Artikel
-- select title, status, scheduled_at from public.blog_articles where scheduled_at is not null order by scheduled_at;
