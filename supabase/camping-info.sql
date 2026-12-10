-- camping.info (AWIN, Programm-ID 44063) als Affiliate-Anbieter anlegen.
-- Die Awin-ID trägst du nach der Zusage im Admin unter „Affiliate“ ein.
-- Bis dahin führen die Links ganz normal (ohne Provision) zu camping.info.
INSERT INTO affiliate_settings (provider, affiliate_id, enabled) VALUES
  ('campinginfo', '', true)
ON CONFLICT (provider) DO NOTHING;
