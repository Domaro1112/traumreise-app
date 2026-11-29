-- Camping-Seite: roadsurfer (AWIN) als Affiliate-Anbieter anlegen.
-- Die Affiliate-ID trägst du nach der Zusage im Admin unter „Affiliate“ ein.
-- Bis dahin führen die Links ganz normal (ohne Provision) zu roadsurfer.
INSERT INTO affiliate_settings (provider, affiliate_id, enabled) VALUES
  ('roadsurfer', '', true)
ON CONFLICT (provider) DO NOTHING;
