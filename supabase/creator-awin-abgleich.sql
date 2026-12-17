-- ─────────────────────────────────────────────────────────────────────────────
-- Automatischer Awin-Abgleich für das Creator-Programm
--
-- Ruft jede Nacht um 3:17 Uhr (deutsche Zeit, ca.) https://apearound.de/api/cron/creator-awin
-- auf. Der Knopf „Awin abgleichen“ im Admin funktioniert weiterhin.
--
-- Nutzt dasselbe CRON_SECRET wie der Newsletter-Zeitplan. Ist der Newsletter-Job
-- schon eingerichtet, wird das Secret automatisch von dort übernommen.
-- Sonst: unten DEIN_CRON_SECRET durch den Wert aus Vercel (CRON_SECRET) ersetzen.
-- Voraussetzung: In Supabase unter Database → Extensions „pg_cron“ und „pg_net“ aktiv.
-- Erneutes Ausführen ersetzt den Job.
-- ─────────────────────────────────────────────────────────────────────────────

-- Protokoll: wann zuletzt abgeglichen wurde (wird im Admin angezeigt)
create table if not exists public.creator_sync_log (
  id       bigserial primary key,
  source   text not null default 'awin',
  trigger  text not null default 'manual',
  ok       boolean not null default true,
  total    integer,
  created  integer,
  updated  integer,
  error    text,
  ran_at   timestamptz not null default now()
);
alter table public.creator_sync_log enable row level security;
create index if not exists creator_sync_log_ran_at on public.creator_sync_log (source, ran_at desc);

create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
declare
  secret text;
begin
  -- Secret aus dem Newsletter-Job übernehmen, falls vorhanden
  select substring(command from 'Bearer ([^'']+)') into secret
    from cron.job where jobname = 'apearound-newsletter' limit 1;
  if secret is null or secret = 'DEIN_CRON_SECRET' then
    secret := 'DEIN_CRON_SECRET';
  end if;

  begin
    perform cron.unschedule('apearound-creator-awin');
  exception when others then null;
  end;

  perform cron.schedule(
    'apearound-creator-awin',
    '17 2 * * *',  -- 02:17 UTC = 03:17 Uhr Winterzeit / 04:17 Uhr Sommerzeit
    format($job$
      select net.http_post(
        url     := 'https://apearound.de/api/cron/creator-awin',
        headers := jsonb_build_object('Authorization', %L),
        body    := '{}'::jsonb,
        timeout_milliseconds := 60000
      );
    $job$, 'Bearer ' || secret)
  );

  if secret = 'DEIN_CRON_SECRET' then
    raise notice 'Kein Newsletter-Job gefunden: Bitte DEIN_CRON_SECRET im Skript ersetzen und erneut ausführen.';
  end if;
end $$;

-- Kontrolle:
-- select jobname, schedule from cron.job;
-- select * from public.creator_sync_log order by ran_at desc limit 10;
