-- ─────────────────────────────────────────────────────────────────────────────
-- KI-Reisefinder: Schalter, Monatslimit, Protokoll und Ideenliste
-- Einmal im Supabase SQL-Editor ausführen. Kann gefahrlos mehrfach laufen.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) Einstellungen (Admin → KI-Reisefinder)
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS ki_finder_mode text NOT NULL DEFAULT 'off';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS ki_finder_monthly_limit integer NOT NULL DEFAULT 500;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS ki_idea_threshold integer NOT NULL DEFAULT 5;

DO $$ BEGIN
  ALTER TABLE site_settings ADD CONSTRAINT site_settings_ki_finder_mode_chk
    CHECK (ki_finder_mode IN ('off', 'preview', 'on'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Protokoll jeder Anfrage (für Monatslimit, Kosten und Fehlersuche).
--    Es werden KEINE Freitexte und keine IP-Adressen gespeichert, nur ein
--    gekürzter, gesalzener Hash zur Begrenzung pro Besucher. Der Hash wird nach
--    24 Stunden gelöscht (ki_finder_purge, läuft bei jeder Anfrage mit).
CREATE TABLE IF NOT EXISTS ki_finder_log (
  id             bigserial   PRIMARY KEY,
  created_at     timestamptz NOT NULL DEFAULT now(),
  mode           text        NOT NULL,
  status         text        NOT NULL,   -- ok | fallback | limit | busy | error | offtopic
  reason         text,
  input_tokens   integer     NOT NULL DEFAULT 0,
  output_tokens  integer     NOT NULL DEFAULT 0,
  ms             integer,
  ip_hash        text
);
CREATE INDEX IF NOT EXISTS ki_finder_log_created_idx ON ki_finder_log (created_at DESC);
CREATE INDEX IF NOT EXISTS ki_finder_log_ip_idx ON ki_finder_log (ip_hash, created_at) WHERE ip_hash IS NOT NULL;

-- 3) Ideenliste: Ziele, die die KI vorschlägt, die es im Katalog noch nicht gibt
CREATE TABLE IF NOT EXISTS ki_destination_ideas (
  key            text        PRIMARY KEY,
  destination    text        NOT NULL,
  country        text        NOT NULL,
  times          integer     NOT NULL DEFAULT 1,
  last_reason    text,
  status         text        NOT NULL DEFAULT 'new',   -- new | later | ignored | created
  snooze_until   timestamptz,
  first_seen     timestamptz NOT NULL DEFAULT now(),
  last_seen      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ki_destination_ideas_status_chk CHECK (status IN ('new', 'later', 'ignored', 'created'))
);
CREATE INDEX IF NOT EXISTS ki_destination_ideas_times_idx ON ki_destination_ideas (status, times DESC);

-- Vorschlag zählen (legt ihn an oder erhöht den Zähler)
CREATE OR REPLACE FUNCTION ki_note_idea(p_key text, p_destination text, p_country text, p_reason text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO ki_destination_ideas (key, destination, country, last_reason)
  VALUES (left(p_key, 120), left(p_destination, 120), left(p_country, 80), left(p_reason, 400))
  ON CONFLICT (key) DO UPDATE
    SET times = ki_destination_ideas.times + 1,
        last_reason = EXCLUDED.last_reason,
        last_seen = now();
$$;

-- IP-Hashes nach 24 Stunden entfernen, Protokoll nach 13 Monaten
CREATE OR REPLACE FUNCTION ki_finder_purge()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE ki_finder_log SET ip_hash = NULL
    WHERE ip_hash IS NOT NULL AND created_at < now() - interval '24 hours';
  DELETE FROM ki_finder_log WHERE created_at < now() - interval '13 months';
$$;

-- Nur der Server (service_role) darf lesen und schreiben
ALTER TABLE ki_finder_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE ki_destination_ideas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ki_finder_log, ki_destination_ideas FROM anon, authenticated;
GRANT ALL ON ki_finder_log, ki_destination_ideas TO service_role;
GRANT USAGE, SELECT ON SEQUENCE ki_finder_log_id_seq TO service_role;
REVOKE ALL ON FUNCTION ki_note_idea(text, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION ki_finder_purge() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION ki_note_idea(text, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION ki_finder_purge() TO service_role;
