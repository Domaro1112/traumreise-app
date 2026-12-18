-- ─────────────────────────────────────────────────────────────────────────────
-- ApeAround: Automatische Löschung nach den Fristen der Datenschutzerklärung
--
-- Läuft jede Nacht um 03:17 Uhr (UTC) direkt in der Datenbank – ohne Website-Aufruf.
--   • Reisefinder-Ergebnisse inkl. Freitext und E-Mail      → nach 12 Monaten
--   • Reiseplaner-Anfragen (travel_leads)                   → nach 12 Monaten
--   • Kontakt- und Partneranfragen                          → nach 12 Monaten
--   • Klick- und Aufrufstatistiken                          → nach 24 Monaten
--   • abgelehnte Creator-Bewerbungen                        → 6 Monate nach der Entscheidung
--   • Newsletter: nie bestätigte Anmeldungen                → nach 30 Tagen
--   • Newsletter: Abmeldungen (Einwilligungsnachweis)       → nach 3 Jahren
--   • Fragen an Creator, nicht veröffentlicht               → nach 12 Monaten
--   • Fragen an Creator: Spam-Prüfkürzel                    → nach 24 Stunden
--
-- VOR DEM AUSFÜHREN: In Supabase unter Database → Extensions „pg_cron“ aktivieren
-- (ist schon aktiv, wenn du newsletter-zeitplan.sql ausgeführt hast).
-- Dann dieses Skript im SQL-Editor ausführen. Erneutes Ausführen ersetzt den Job.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pg_cron;

create or replace function public.apearound_datenaufbewahrung()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb := '{}'::jsonb;
  n integer;

  -- Löscht nur, wenn Tabelle und Spalte existieren – so läuft der Job auch,
  -- wenn ein Bereich (noch) nicht angelegt ist.
  procedure_sql text;
begin
  -- Hilfsblock: (Name, Tabelle, Bedingung)
  for procedure_sql in
    select unnest(array[
      'reisefinder_ergebnisse|travel_funnel_sessions|created_at < now() - interval ''12 months''',
      'reiseplaner_anfragen|travel_leads|created_at < now() - interval ''12 months''',
      'kontaktanfragen|contact_inquiries|created_at < now() - interval ''12 months''',
      'partneranfragen|partner_inquiries|created_at < now() - interval ''12 months''',
      'affiliate_klicks|affiliate_clicks|created_at < now() - interval ''24 months''',
      'blog_aufrufe|blog_article_views|created_at < now() - interval ''24 months''',
      'creator_bewerbungen_abgelehnt|creator_applications|status = ''rejected'' and updated_at < now() - interval ''6 months''',
      'newsletter_unbestaetigt|newsletter_subscribers|status = ''pending'' and created_at < now() - interval ''30 days''',
      'newsletter_abgemeldet|newsletter_subscribers|status = ''unsubscribed'' and coalesce(unsubscribed_at, created_at) < now() - interval ''3 years''',
      'creator_fragen_unveroeffentlicht|creator_questions|status <> ''published'' and created_at < now() - interval ''12 months'''
    ])
  loop
    declare
      label text := split_part(procedure_sql, '|', 1);
      tbl   text := split_part(procedure_sql, '|', 2);
      cond  text := split_part(procedure_sql, '|', 3);
    begin
      if to_regclass('public.' || tbl) is null then
        result := result || jsonb_build_object(label, 'Tabelle fehlt');
        continue;
      end if;
      execute format('delete from public.%I where %s', tbl, cond);
      get diagnostics n = row_count;
      result := result || jsonb_build_object(label, n);
    exception when others then
      -- z. B. fehlende Spalte: diesen Bereich überspringen, die anderen weiter löschen
      result := result || jsonb_build_object(label, 'Fehler: ' || sqlerrm);
    end;
  end loop;

  -- Fragen an Creator: Spam-Prüfkürzel nach 24 Stunden entfernen (wird nur für die Stundengrenze gebraucht)
  if to_regclass('public.creator_questions') is not null then
    begin
      update public.creator_questions set ip_hash = null
        where ip_hash is not null and created_at < now() - interval '24 hours';
      get diagnostics n = row_count;
      result := result || jsonb_build_object('creator_fragen_pruefkuerzel', n);
    exception when others then
      result := result || jsonb_build_object('creator_fragen_pruefkuerzel', 'Fehler: ' || sqlerrm);
    end;
  end if;

  return result;
end;
$$;

-- Nur der Server darf die Funktion aufrufen
revoke all on function public.apearound_datenaufbewahrung() from public, anon, authenticated;

-- Nächtlicher Job
do $$ begin
  perform cron.unschedule('apearound-datenaufbewahrung');
exception when others then null; end $$;

select cron.schedule('apearound-datenaufbewahrung', '17 3 * * *', $$ select public.apearound_datenaufbewahrung(); $$);

-- Einmal sofort ausführen und anzeigen, was gelöscht wurde:
select public.apearound_datenaufbewahrung() as geloescht;

-- Kontrolle später: letzte Läufe ansehen
-- select start_time, status, return_message from cron.job_run_details
--   where jobid = (select jobid from cron.job where jobname = 'apearound-datenaufbewahrung')
--   order by start_time desc limit 10;
