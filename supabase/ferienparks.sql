-- ApeAround: Ferienparks für die Seite /ferienparks
-- Einmal im Supabase SQL Editor ausführen. Legt die Tabelle an und füllt sie mit 20 Startparks.
-- Mehrfaches Ausführen ist unproblematisch (vorhandene Parks bleiben unverändert).

create table if not exists public.holiday_parks (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name             text not null,
  provider         text not null default 'check24',
  country          text not null check (country in ('DE', 'NL', 'BE')),
  region           text,
  place            text,
  lat              double precision not null,
  lng              double precision not null,
  summary          text,
  highlights       text[] not null default '{}',
  features         text[] not null default '{}',
  booking_url      text,
  image_url        text,
  image_is_example boolean not null default true,
  badge            text,
  sort_order       integer not null default 0,
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists holiday_parks_sort_idx on public.holiday_parks (sort_order);

-- Nur der Server (Service-Rolle) liest und schreibt – kein Zugriff von außen
alter table public.holiday_parks enable row level security;

-- Startbestand (Stand November 2026)
insert into public.holiday_parks (slug, name, provider, country, region, place, lat, lng, summary, highlights, features, sort_order) values
  ('center-parcs-bispinger-heide', 'Center Parcs Bispinger Heide', 'centerparcs', 'DE', 'Lüneburger Heide', 'Bispingen', 53.1, 9.99, 'Waldpark in der Lüneburger Heide mit Aqua Mundo – gut erreichbar aus Hamburg, Bremen und Hannover.', array['Aqua Mundo mit zusätzlichem 25-m-Becken', 'Heidelandschaft direkt vor der Tür']::text[], array['badeparadies', 'natur', 'kinderclub']::text[], 10),
  ('center-parcs-park-hochsauerland', 'Center Parcs Park Hochsauerland', 'centerparcs', 'DE', 'Sauerland', 'Medebach', 51.19, 8.7, 'Ferienpark im Hochsauerland zwischen Wäldern und Hügeln, mit Aqua Mundo für Regentage.', array['Hügel und Wälder des Sauerlands', 'Aqua Mundo im Park']::text[], array['badeparadies', 'natur', 'berge', 'kinderclub']::text[], 20),
  ('center-parcs-park-allgaeu', 'Center Parcs Park Allgäu', 'centerparcs', 'DE', 'Allgäu', 'Leutkirch im Allgäu', 47.83, 10.07, 'Großer Waldpark im Allgäu mit Blick Richtung Alpen. Die Ferienhäuser werden ab November 2026 schrittweise renoviert.', array['Aqua Mundo', 'Alpenvorland zum Wandern und Radfahren']::text[], array['badeparadies', 'natur', 'berge', 'kinderclub']::text[], 30),
  ('center-parcs-park-bostalsee', 'Center Parcs Park Bostalsee', 'centerparcs', 'DE', 'Saarland', 'Nohfelden', 49.56, 7.06, 'Ferienpark am Bostalsee im Saarland – manche Häuser haben Blick aufs Wasser.', array['Lage direkt am Bostalsee', 'Aqua Mundo']::text[], array['badeparadies', 'see', 'natur']::text[], 40),
  ('center-parcs-park-eifel', 'Center Parcs Park Eifel', 'centerparcs', 'DE', 'Eifel', 'Gunderath', 50.25, 6.97, 'Kompakter Park in der Vulkaneifel – kurze Anreise aus Köln, Bonn und dem Rheinland.', array['Aqua Mundo', 'Maare und Wälder der Eifel']::text[], array['badeparadies', 'natur', 'berge']::text[], 50),
  ('center-parcs-park-nordseekueste', 'Center Parcs Park Nordseeküste', 'centerparcs', 'DE', 'Nordseeküste', 'Butjadingen (Tossens)', 53.57, 8.36, 'Ferienpark auf der Halbinsel Butjadingen, wenige Gehminuten vom Strand in Tossens und vom Wattenmeer.', array['Tropisches Aqua Mundo (rund 4.000 m²)', 'Strand und Wattenmeer zu Fuß', 'Saunalandschaft']::text[], array['badeparadies', 'meer', 'wellness']::text[], 60),
  ('center-parcs-het-heijderbos', 'Center Parcs Het Heijderbos', 'centerparcs', 'NL', 'Limburg', 'Heijen', 51.67, 5.99, 'Waldpark direkt an der deutschen Grenze bei Kleve – mit Jungle Dome und der schnellsten Wildwasserbahn von Center Parcs.', array['Schnellste Wildwasserbahn von Center Parcs', 'Jungle Dome', 'Nationalpark De Maasduinen']::text[], array['badeparadies', 'natur', 'hund']::text[], 70),
  ('center-parcs-de-vossemeren', 'Center Parcs De Vossemeren', 'centerparcs', 'BE', 'Limburg', 'Lommel', 51.25, 5.3, 'Park im Norden Belgiens an zwei großen Seen, mit tropisch gestaltetem Aqua Mundo.', array['Zwei große Seen', 'Aqua Mundo mit Korallenriff-Optik']::text[], array['badeparadies', 'see', 'natur']::text[], 80),
  ('center-parcs-erperheide', 'Center Parcs Erperheide', 'centerparcs', 'BE', 'Limburg', 'Peer', 51.14, 5.48, 'Ruhiger Park im Nordosten Belgiens, etwa 50 km von Lüttich – mit Schwimmbad und viel Wald.', array['Ruhige Waldlage', 'Schwimmbad im Park']::text[], array['hallenbad', 'natur']::text[], 90),
  ('center-parcs-de-haan', 'Center Parcs De Haan', 'centerparcs', 'BE', 'Belgische Küste', 'De Haan', 51.27, 3.03, 'Park an der belgischen Küste westlich von Brügge – zum Strand geht es zu Fuß.', array['Strand zu Fuß erreichbar', 'Brügge in der Nähe']::text[], array['hallenbad', 'meer', 'see']::text[], 100),
  ('center-parcs-les-ardennes', 'Center Parcs Les Ardennes', 'centerparcs', 'BE', 'Ardennen', 'Vielsalm', 50.28, 5.92, 'Park in den belgischen Ardennen mit ganzjährig geöffnetem Hallenbad – ideal zum Wandern.', array['Hügel und Wälder der Ardennen', 'Hallenbad das ganze Jahr']::text[], array['hallenbad', 'natur', 'berge']::text[], 110),
  ('sunparks-oostduinkerke-aan-zee', 'Sunparks Oostduinkerke aan Zee', 'sunparks', 'BE', 'Belgische Küste', 'Koksijde', 51.12, 2.67, 'Ferienpark an der belgischen Küste mit Aquafun-Wasserpark, großem Indoor-Spielplatz und dem Freizeitpark Plopsaland in der Nähe.', array['Direkter Weg zum Strand', 'Indoor-Spielplatz (rund 500 m²)', 'Plopsaland De Panne nah']::text[], array['badeparadies', 'meer', 'kinderclub', 'wellness']::text[], 120),
  ('sunparks-kempense-meren', 'Sunparks Kempense Meren', 'sunparks', 'BE', 'Kempen', 'Mol', 51.2, 5.13, 'Park zwischen Seen und Wäldern der Kempen nahe der niederländischen Grenze – mit Wasserpark und Stand-up-Paddling auf dem See.', array['See zum Baden und Paddeln', 'Lagerfeuer-Abende', 'Bobbejaanland in der Nähe']::text[], array['badeparadies', 'see', 'natur']::text[], 130),
  ('landal-salztal-paradies', 'Landal Salztal Paradies', 'landal', 'DE', 'Harz', 'Bad Sachsa', 51.6, 10.55, 'Park im Südharz mit großem Erlebnisbad – im Winter direkt an Pisten und Loipen.', array['Wellenbad, Rutschen und Wildwasserbahn', 'Ski und Langlauf direkt am Park']::text[], array['badeparadies', 'berge', 'winter', 'natur']::text[], 140),
  ('landal-mont-royal', 'Landal Mont Royal', 'landal', 'DE', 'Mosel', 'Kröv', 49.97, 7.09, 'Ferienpark hoch über dem Moseltal zwischen Weinbergen, mit Hallenbad und Planschbecken.', array['Blick über die Mosel', 'Hallenbad mit Planschbecken']::text[], array['hallenbad', 'natur', 'berge']::text[], 150),
  ('landal-winterberg', 'Landal Winterberg', 'landal', 'DE', 'Sauerland', 'Winterberg', 51.2, 8.52, 'Park im Wintersportort Winterberg – im Sommer zum Wandern, im Winter direkt an Piste und Loipe.', array['Pisten und Loipen direkt erreichbar', 'Hallenbad mit Planschbecken']::text[], array['hallenbad', 'berge', 'winter', 'natur']::text[], 160),
  ('landal-beach-resort-travemuende', 'Landal Beach-Resort Travemünde', 'landal', 'DE', 'Ostsee', 'Lübeck-Travemünde', 53.95, 10.9, 'Resort an der Ostsee in Strandnähe – mit Schwimmbad, Kinderbetreuung und Indoor-Spielplatz.', array['Ostseestrand in der Nähe', 'Kinderbetreuung und Indoor-Spielplatz']::text[], array['hallenbad', 'meer', 'kinderclub']::text[], 170),
  ('landal-eifeler-tor', 'Landal Eifeler Tor', 'landal', 'DE', 'Eifel', 'Heimbach', 50.64, 6.45, 'Ferienpark am Rursee bei Heimbach, am Rand des Nationalparks Eifel.', array['Rursee in der Nähe', 'Nationalpark Eifel']::text[], array['see', 'natur', 'berge']::text[], 180),
  ('roompot-eifelpark-kronenburger-see', 'Roompot Eifelpark Kronenburger See', 'roompot', 'DE', 'Eifel', 'Dahlem-Kronenburg', 50.36, 6.48, 'Park am Südhang über dem Kronenburger See in der Nordeifel – mit Hallenbad, Sauna und Kinderbecken.', array['Baden und Angeln im Kronenburger See', 'Hallenbad und Sauna']::text[], array['hallenbad', 'see', 'natur', 'wellness', 'hund']::text[], 190),
  ('roompot-beach-resort-nieuwvliet-bad', 'Roompot Beach Resort Nieuwvliet-Bad', 'roompot', 'NL', 'Zeeland', 'Nieuwvliet-Bad', 51.38, 3.46, 'Strandpark an der Küste von Zeeuws-Vlaanderen nahe der belgischen Grenze – mit Schwimmbad, Kinderclub und Hunde-Unterkünften.', array['Breiter Nordseestrand', 'Kinderclub und Treff für Teenager']::text[], array['hallenbad', 'meer', 'kinderclub', 'hund']::text[], 200)
on conflict (slug) do nothing;
