-- ─────────────────────────────────────────────────────────────────────────────
-- Creator-Programm: Direktabrechnung mit eigener Awin-ID
--
-- Manche Partner (z. B. CHECK24) erlauben nicht, dass ApeAround Provisionen an
-- Creator weitergibt. Dort meldet sich der Creator selbst bei Awin an. Klicks
-- über seine Beiträge und Empfehlungslinks laufen dann mit SEINER Awin-ID,
-- der Partner zahlt direkt an ihn.
--
-- Im Supabase SQL-Editor einmal ausführen. Mehrfaches Ausführen schadet nicht.
-- ─────────────────────────────────────────────────────────────────────────────

-- Awin-Publisher-ID des Creators und die Programme, für die er bei Awin freigeschaltet ist
alter table public.creator_profiles add column if not exists awin_publisher_id    text;
alter table public.creator_profiles add column if not exists awin_direct_programs text[] not null default '{}';

-- Abrechnungsart je Partnerprogramm:
--   share  = Buchung über ApeAround, Creator bekommt seinen Anteil (z. B. camping.info)
--   direct = Creator rechnet mit eigener Awin-ID selbst ab (z. B. CHECK24)
alter table public.creator_programs add column if not exists settlement text not null default 'share';
do $$ begin
  alter table public.creator_programs add constraint creator_programs_settlement_check check (settlement in ('share', 'direct'));
exception when duplicate_object then null; end $$;

-- CHECK24 erlaubt keine Weitergabe → Direktabrechnung, Programm wieder aktiv
update public.creator_programs set settlement = 'direct', active = true where key = 'check24';
