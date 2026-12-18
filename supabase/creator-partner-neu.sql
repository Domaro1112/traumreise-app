-- „Neu“-Abzeichen im Creator-Bereich: merkt sich, seit wann ein Partnerprogramm aktiv ist.
-- Wird ein Partner (wieder) aktiv geschaltet, setzt die Datenbank das Datum automatisch.
-- Gefahrlos mehrfach ausführbar.

alter table public.creator_programs add column if not exists active_since timestamptz;

-- Bestehende aktive Partner gelten nicht als neu (Datum vor mehr als 30 Tagen).
-- Soll ein bestehender Partner doch „Neu“ zeigen, z. B. Eurocamp:
--   update public.creator_programs set active_since = now() where key = 'ferienparks';
update public.creator_programs
   set active_since = now() - interval '31 days'
 where active and active_since is null;

create or replace function public.creator_programs_active_since()
returns trigger language plpgsql as $$
begin
  if new.active and (tg_op = 'INSERT' or coalesce(old.active, false) = false) then
    new.active_since := now();
  end if;
  return new;
end $$;

drop trigger if exists trg_creator_programs_active_since on public.creator_programs;
create trigger trg_creator_programs_active_since
  before insert or update of active on public.creator_programs
  for each row execute function public.creator_programs_active_since();

select key, label, active, active_since from public.creator_programs order by sort;
