-- ─────────────────────────────────────────────────────────────────────────────
-- TUI CAMPER (Awin, Händler-ID 11934) als Partner anlegen
--
-- 1) Affiliate: Links laufen ab sofort über deine Awin-Publisher-ID 3096363.
--    (Kann im Admin unter „Affiliate“ jederzeit geändert oder deaktiviert werden.)
-- 2) Creator-Programm: TUI CAMPER wird als Programm angelegt, aber AUS.
--    Ob Creator beteiligt werden dürfen, im Admin unter Creator-Programm →
--    Partnerprogramme entscheiden (erst nach Prüfung der Awin-Bedingungen).
-- Erneutes Ausführen ist unschädlich.
-- ─────────────────────────────────────────────────────────────────────────────

insert into public.affiliate_settings (provider, affiliate_id, enabled) values
  ('tuicamper', '3096363', true)
on conflict (provider) do update
  set affiliate_id = excluded.affiliate_id, enabled = true
  where coalesce(public.affiliate_settings.affiliate_id, '') = '';

insert into public.creator_programs (key, label, network, providers, merchant_ids, active, sort) values
  ('tuicamper', 'TUI CAMPER', 'awin', array['tuicamper'], array['11934'], false, 6)
on conflict (key) do update set merchant_ids = excluded.merchant_ids;
