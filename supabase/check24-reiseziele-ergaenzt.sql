-- CHECK24-Links für Reiseziele, die bisher keinen hatten (Stand 18.12.2026).
-- Nummern über die offizielle CHECK24-Zielsuche (urlaub.check24.de/autocompleter) ermittelt.
-- Überschreibt nichts: Es werden nur leere Felder gefüllt. Gefahrlos mehrfach ausführbar.

update public.destinations d
   set check24_url = v.url
  from (values
    ('barcelona',       'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=570&c24pp_city_id=5152'),   -- Barcelona (Stadt), Region Barcelona & Umgebung
    ('sevilla',         'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=565&c24pp_city_id=5390'),   -- Sevilla (Stadt), Region Andalusien Inland
    ('porto',           'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=555'),                      -- Region Porto
    ('bernkastel-kues', 'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1179&c24pp_city_id=18023'), -- Bernkastel-Kues (Stadt), Region Mosel
    ('yellowstone',     'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1277'),                     -- Wyoming
    ('grand-teton',     'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1277'),                     -- Wyoming
    ('zion',            'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1248'),                     -- Utah
    ('bryce-canyon',    'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1248'),                     -- Utah
    ('monument-valley', 'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=725'),                      -- Arizona
    ('antelope-canyon', 'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=725'),                      -- Arizona (Page)
    ('sequoia',         'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1272'),                     -- Kalifornien: Sierra Nevada
    ('kings-canyon',    'https://www.check24.net/pauschalreisen-vergleich/?c24pp_region_id=1272')                      -- Kalifornien: Sierra Nevada
  ) as v(slug, url)
 where d.slug = v.slug
   and coalesce(trim(d.check24_url), '') = '';

-- Kontrolle: veröffentlichte Reiseziele ohne CHECK24-Link (sollte nur noch Russland sein)
select slug, name from public.destinations
 where status = 'published' and coalesce(trim(check24_url), '') = ''
 order by name;
