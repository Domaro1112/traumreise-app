-- ─────────────────────────────────────────────────────────────────────────────
-- Eurocamp in der Ferienpark-Verwaltung (/ferienparks)
--
-- 1) Erlaubt weitere Länder: Dänemark, Frankreich, Italien, Spanien, Kroatien.
-- 2) Legt 10 beliebte Eurocamp-Campingplätze als Startliste an – AUSGEBLENDET.
--    Im Admin unter „Ferienparks“ prüfen (Texte, Lage, Bild) und dann einzeln
--    einblenden. „Zum Park“ läuft über /go/eurocamp mit deiner Awin-ID.
-- Quelle: Angaben auf eurocamp.de (Stand Dezember 2026). Koordinaten gerundet.
-- Erneutes Ausführen ist unschädlich (vorhandene Einträge bleiben unverändert).
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.holiday_parks drop constraint if exists holiday_parks_country_check;
alter table public.holiday_parks add constraint holiday_parks_country_check
  check (country in ('DE', 'NL', 'BE', 'DK', 'FR', 'IT', 'ES', 'HR'));

insert into public.holiday_parks
  (slug, name, provider, country, region, place, lat, lng, summary, highlights, features, booking_url, sort_order, is_active) values
  ('eurocamp-suedsee-camp', 'Südsee-Camp', 'eurocamp', 'DE', 'Lüneburger Heide', 'Wietzendorf', 52.936, 9.976,
   'Einer der bekanntesten Campingplätze Deutschlands: Naturbadesee mit Sandstrand und ein überdachtes Badeparadies mit Wellenbad.',
   array['Naturbadesee mit Sandstrand', 'Überdachtes Badeparadies mit Wellenbad und Sauna', 'Tier- und Erlebnisparks in der Nähe']::text[],
   array['see', 'badeparadies', 'hallenbad', 'wellness', 'natur', 'kinderclub']::text[],
   'https://www.eurocamp.de/camping/deutschland/lueneburger-heide/camping-sudsee-camp', 500, false),

  ('eurocamp-duinrell', 'Camping Duinrell', 'eurocamp', 'NL', 'Südholland', 'Wassenaar', 52.145, 4.383,
   'Campingplatz mit angeschlossenem Freizeitpark und dem Wasserrutschen-Paradies Tikibad – der Nordseestrand ist rund 4 km entfernt.',
   array['Freier Eintritt in den Freizeitpark', 'Tikibad mit vielen Rutschen (ermäßigt)', 'Strand ca. 4 km, Amsterdam ca. 40 Min.']::text[],
   array['badeparadies', 'kinderclub', 'meer', 'hund']::text[],
   'https://www.eurocamp.de/camping/holland/suedholland/camping-duinrell', 510, false),

  ('eurocamp-la-croix-du-vieux-pont', 'La Croix du Vieux Pont', 'eurocamp', 'FR', 'Nordfrankreich (bei Paris)', 'Berny-Rivière', 49.405, 3.130,
   'Großer, naturnaher Campingplatz an einem kleinen Fluss nördlich von Paris – mit Poolanlage und Badesee. Gut für Ausflüge ins Disneyland Paris.',
   array['Poolanlage und Badesee mit Sandstrand', 'Ruhige Lage direkt am Fluss', 'Disneyland Paris und Parc Astérix erreichbar']::text[],
   array['badeparadies', 'see', 'natur', 'kinderclub']::text[],
   'https://www.eurocamp.de/camping/frankreich/paris/camping-la-croix-du-vieux-pont', 520, false),

  ('eurocamp-la-baume', 'Camping La Baume', 'eurocamp', 'FR', 'Côte d''Azur', 'Fréjus', 43.456, 6.724,
   'Bekannt für die riesige Poolanlage mit mehreren Wasserrutschen – Strand und Aqualand liegen etwa 5 km entfernt.',
   array['Sechs Pools und mehrere Wasserrutschen', 'Strand und Aqualand ca. 5 km', 'Großes Sportangebot']::text[],
   array['badeparadies', 'meer']::text[],
   'https://www.eurocamp.de/camping/frankreich/cote-d-azur/camping-la-baume', 530, false),

  ('eurocamp-bella-italia', 'Camping Bella Italia', 'eurocamp', 'IT', 'Gardasee', 'Peschiera del Garda', 45.441, 10.672,
   '5-Sterne-Campingplatz direkt am Gardasee mit bunter Poollandschaft, Wasserrutschen und viel Animation.',
   array['Direkter Zugang zum See und Kiesstrand', 'Poollandschaft mit Lagune und Wasserspielen', 'Ausflüge nach Verona und Venedig']::text[],
   array['badeparadies', 'see', 'kinderclub']::text[],
   'https://www.eurocamp.de/camping/italien/gardasee/camping-bella-italia', 540, false),

  ('eurocamp-marina-di-venezia', 'Camping Marina di Venezia', 'eurocamp', 'IT', 'Italienische Adria', 'Punta Sabbioni (Cavallino-Treporti)', 45.437, 12.425,
   'Weitläufiger Campingplatz direkt am Adriastrand, nahe dem Fähranleger nach Venedig. Hunde sind nicht erlaubt.',
   array['Direkter Zugang zum Strand', 'Große Poollandschaft mit Wasserrutschen', 'Fähre nach Venedig in der Nähe']::text[],
   array['meer', 'badeparadies', 'kinderclub']::text[],
   'https://www.eurocamp.de/camping/italien/italienische-adria/camping-marina-di-venezia', 550, false),

  ('eurocamp-park-albatros', 'hu Park Albatros Village', 'eurocamp', 'IT', 'Toskana', 'San Vincenzo', 43.029, 10.534,
   'Großes Feriendorf im Pinienwald der Toskana mit fünf Pools, Animation und Kletterparcours – der Strand liegt rund 800 m entfernt.',
   array['5 Pools inklusive Olympiabecken und Lagunen', 'Animation und Kletterparcours', 'Tagesausflug nach Elba möglich']::text[],
   array['badeparadies', 'meer', 'natur', 'kinderclub']::text[],
   'https://www.eurocamp.de/camping/italien/toskana-elba/camping-park-albatros', 560, false),

  ('eurocamp-park-umag', 'Camping Park Umag', 'eurocamp', 'HR', 'Istrien', 'Umag', 45.383, 13.546,
   'Großer, lebhafter Campingplatz in Istrien mit direktem Zugang zur Adria, mehreren Pools und Wassersport. Hunde sind erlaubt.',
   array['Direkter Zugang zum Meer und Kiesstrand', 'Schwimmbadkomplex mit mehreren Pools', 'Viel Wassersport an der Küste']::text[],
   array['meer', 'badeparadies', 'hund']::text[],
   'https://www.eurocamp.de/camping/kroatien/istrien/camping-park-umag', 570, false),

  ('eurocamp-lanterna', 'Valamar Camping Lanterna', 'eurocamp', 'HR', 'Istrien', 'Tar (zwischen Poreč und Novigrad)', 45.297, 13.594,
   'Weitläufiges Resort direkt am Meer mit rund 3 km langem Kies- und Felsstrand – Venedig ist in unter zwei Stunden erreichbar.',
   array['Rund 3 km Kies- und Felsstrand', 'Pool mit Meerblick und Whirlpool', 'Unter 2 Std. bis Venedig']::text[],
   array['meer', 'natur']::text[],
   'https://www.eurocamp.de/camping/kroatien/istrien/camping-lanterna', 580, false),

  ('eurocamp-playa-montroig', 'Playa Montroig Camping Resort', 'eurocamp', 'ES', 'Costa Dorada', 'Miami Platja', 41.039, 0.965,
   'Großes Resort in tropischen Gärten direkt am Sandstrand, nicht weit vom Freizeitpark PortAventura. Hunde sind nicht erlaubt.',
   array['Tropische Gärten und feiner Sandstrand', 'Planschbecken für Kleinkinder', 'PortAventura in der Nähe']::text[],
   array['meer', 'badeparadies', 'kinderclub']::text[],
   'https://www.eurocamp.de/camping/spanien/costa-dorada/camping-playa-montroig', 590, false)
on conflict (slug) do nothing;
