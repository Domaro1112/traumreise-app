// Ferienpark-Bereich (/ferienparks): Ausstattung, Anbieter, Startorte, Startdaten und Ratgeber-Texte.
// Die Parks selbst pflegst du im Admin unter „Ferienparks“. Solange die Tabelle fehlt,
// zeigt die Seite die Startdaten unten (SEED_PARKS).

export const PARK_FEATURES = [
  { id: 'badeparadies', label: 'Badeparadies',     short: 'Badeparadies', hint: 'Erlebnisbad mit Rutschen, wetterunabhängig' },
  { id: 'hallenbad',    label: 'Hallenbad',        short: 'Hallenbad',    hint: 'Schwimmbad im Park' },
  { id: 'meer',         label: 'Am Meer',          short: 'Meer',         hint: 'Strand in der Nähe' },
  { id: 'see',          label: 'Am See',           short: 'See',          hint: 'See am oder im Park' },
  { id: 'natur',        label: 'Wald & Natur',     short: 'Natur',        hint: 'Viel Grün, Wander- und Radwege' },
  { id: 'berge',        label: 'Berge & Wandern',  short: 'Berge',        hint: 'Mittelgebirge oder Hügel' },
  { id: 'winter',       label: 'Wintersport',      short: 'Winter',       hint: 'Skipisten oder Loipen in der Nähe' },
  { id: 'wellness',     label: 'Sauna & Wellness', short: 'Wellness',     hint: 'Sauna oder Spa im Park' },
  { id: 'kinderclub',   label: 'Kinderprogramm',   short: 'Kinderclub',   hint: 'Kinderclub, Animation oder Indoor-Spielplatz' },
  { id: 'hund',         label: 'Hund möglich',     short: 'Hund',         hint: 'In ausgewählten Unterkünften, meist gegen Gebühr' },
];
export const FEATURE_IDS = PARK_FEATURES.map(f => f.id);
export const featureLabel = id => PARK_FEATURES.find(f => f.id === id)?.label ?? id;

export const PARK_COUNTRIES = [
  { id: 'DE', label: 'Deutschland', flag: '🇩🇪' },
  { id: 'NL', label: 'Niederlande', flag: '🇳🇱' },
  { id: 'BE', label: 'Belgien',     flag: '🇧🇪' },
  { id: 'DK', label: 'Dänemark',    flag: '🇩🇰' },
  { id: 'FR', label: 'Frankreich',  flag: '🇫🇷' },
  { id: 'IT', label: 'Italien',     flag: '🇮🇹' },
  { id: 'ES', label: 'Spanien',     flag: '🇪🇸' },
  { id: 'HR', label: 'Kroatien',    flag: '🇭🇷' },
];
export const COUNTRY_IDS = PARK_COUNTRIES.map(c => c.id);
export const countryLabel = id => PARK_COUNTRIES.find(c => c.id === id)?.label ?? id;

// Anbieter-Schlüssel = Schlüssel in lib/affiliate-config.js → Klicks laufen über /go/<anbieter>
export const PARK_PROVIDERS = [
  { id: 'centerparcs', name: 'Center Parcs',      color: '#005EB8', home: 'https://www.centerparcs.de/', guide: '/urlaub-fuer-alleinerziehende/center-parcs' },
  { id: 'landal',      name: 'Landal GreenParks', color: '#00843D', home: 'https://www.landal.de/',      guide: '/urlaub-fuer-alleinerziehende/landal' },
  { id: 'roompot',     name: 'Roompot',           color: '#E87722', home: 'https://www.roompot.de/',     guide: '/urlaub-fuer-alleinerziehende/roompot' },
  { id: 'sunparks',    name: 'Sunparks',          color: '#CA8A04', home: 'https://www.sunparks.com/',   guide: '/urlaub-fuer-alleinerziehende/sunparks' },
  { id: 'topparken',   name: 'TopParken',         color: '#1D6FA4', home: 'https://www.topparken.de/',   guide: '/urlaub-fuer-alleinerziehende/topparken' },
  { id: 'eurocamp',    name: 'Eurocamp',          color: '#DB2777', home: 'https://www.eurocamp.de/',    guide: null },
  { id: 'check24',     name: 'Andere Anbieter',   color: '#475569', home: 'https://urlaub.check24.de/',  guide: null },
];
export const PROVIDER_IDS = PARK_PROVIDERS.map(p => p.id);
export const providerById = id => PARK_PROVIDERS.find(p => p.id === id) ?? PARK_PROVIDERS[PARK_PROVIDERS.length - 1];

// Startorte für die Fahrzeit-Schätzung (Stadtmitte)
export const START_CITIES = [
  ['Aachen', 50.78, 6.08], ['Augsburg', 48.37, 10.90], ['Berlin', 52.52, 13.40], ['Bielefeld', 52.02, 8.53],
  ['Bonn', 50.74, 7.10], ['Braunschweig', 52.27, 10.52], ['Bremen', 53.08, 8.80], ['Dortmund', 51.51, 7.47],
  ['Dresden', 51.05, 13.74], ['Düsseldorf', 51.23, 6.78], ['Erfurt', 50.98, 11.03], ['Essen', 51.46, 7.01],
  ['Frankfurt am Main', 50.11, 8.68], ['Freiburg', 47.99, 7.84], ['Hamburg', 53.55, 9.99], ['Hannover', 52.37, 9.73],
  ['Karlsruhe', 49.01, 8.40], ['Kassel', 51.31, 9.48], ['Kiel', 54.32, 10.13], ['Koblenz', 50.36, 7.59],
  ['Köln', 50.94, 6.96], ['Leipzig', 51.34, 12.37], ['Lübeck', 53.87, 10.69], ['Magdeburg', 52.12, 11.63],
  ['Mainz', 49.99, 8.27], ['Mannheim', 49.49, 8.47], ['München', 48.14, 11.58], ['Münster', 51.96, 7.63],
  ['Nürnberg', 49.45, 11.08], ['Oldenburg', 53.14, 8.21], ['Osnabrück', 52.28, 8.05], ['Regensburg', 49.01, 12.10],
  ['Rostock', 54.09, 12.10], ['Saarbrücken', 49.24, 6.99], ['Siegen', 50.87, 8.02], ['Stuttgart', 48.78, 9.18],
  ['Trier', 49.75, 6.64], ['Ulm', 48.40, 9.99], ['Wiesbaden', 50.08, 8.24], ['Würzburg', 49.79, 9.95],
].map(([name, lat, lng]) => ({ name, lat, lng }));

/** Luftlinie in km */
export function distanceKm(a, b) {
  const R = 6371, rad = d => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Grobe Schätzung der Autofahrt: Straße ≈ Luftlinie × 1,3, Schnitt ≈ 85 km/h */
export function driveEstimate(from, park) {
  const km = Math.round(distanceKm(from, park) * 1.3 / 10) * 10;
  const minutes = Math.round((km / 85) * 60 / 15) * 15;
  const h = Math.floor(minutes / 60), m = minutes % 60;
  const time = h === 0 ? `${Math.max(m, 15)} Min.` : m === 0 ? `${h} Std.` : `${h} Std. ${m} Min.`;
  return { km, minutes, label: `ca. ${km} km · ca. ${time}` };
}

// Wer reist mit? → welche Ausstattung zählt besonders
export const FINDER_WHO = [
  { id: 'kleinkind', label: 'Mit Kleinkind',      sub: '0 bis 5 Jahre',  boost: { badeparadies: 3, kinderclub: 3, hallenbad: 2 } },
  { id: 'schulkind', label: 'Mit Schulkind',      sub: '6 bis 12 Jahre', boost: { badeparadies: 3, kinderclub: 2, see: 1, meer: 1, natur: 1 } },
  { id: 'teens',     label: 'Mit Teenagern',      sub: 'ab 13 Jahre',    boost: { badeparadies: 2, meer: 2, berge: 2, winter: 1 } },
  { id: 'allein',    label: 'Allein mit Kind',    sub: 'kurze Wege, wenig Planung', boost: { badeparadies: 3, kinderclub: 3, hallenbad: 1 } },
  { id: 'paar',      label: 'Zu zweit',           sub: 'ohne Kinder',    boost: { wellness: 3, natur: 2, see: 2, meer: 1 } },
  { id: 'gruppe',    label: 'Große Familie',      sub: 'mit Großeltern oder Freunden', boost: { badeparadies: 2, natur: 2, see: 1, kinderclub: 1 } },
];

export const FINDER_WISHES = ['badeparadies', 'meer', 'see', 'natur', 'berge', 'wellness', 'winter', 'hund'];

export const FINDER_DRIVE = [
  { id: 120, label: 'bis 2 Std.' },
  { id: 180, label: 'bis 3 Std.' },
  { id: 240, label: 'bis 4 Std.' },
  { id: 0,   label: 'egal' },
];

/**
 * Bewertet einen Park für die Finder-Antworten. Gibt { score, percent, reasons } zurück.
 * Wünsche zählen am meisten, dann die Reisegruppe, dann die Fahrzeit.
 */
export function scorePark(park, { who, wishes = [], from, maxMinutes = 0 }) {
  const feats = new Set(park.features ?? []);
  const reasons = [];
  let score = 0, max = 0;

  for (const w of wishes) {
    max += 10;
    const hit = feats.has(w) || (w === 'badeparadies' && feats.has('hallenbad') ? 'half' : false);
    if (hit === true) { score += 10; reasons.push(featureLabel(w)); }
    else if (hit === 'half') { score += 5; reasons.push('Hallenbad'); }
  }
  const group = FINDER_WHO.find(g => g.id === who);
  if (group) {
    const total = Object.values(group.boost).reduce((a, b) => a + b, 0);
    const got = Object.entries(group.boost).reduce((a, [f, v]) => a + (feats.has(f) ? v : 0), 0);
    max += 6; score += 6 * (got / total);
  }
  let drive = null;
  if (from) {
    drive = driveEstimate(from, park);
    max += 6;
    if (maxMinutes && drive.minutes > maxMinutes) score -= 8 + (drive.minutes - maxMinutes) / 30;
    else score += 6 * Math.max(0, 1 - drive.minutes / 480);
  }
  const percent = max ? Math.max(0, Math.min(99, Math.round((score / max) * 100))) : 0;
  return { score, percent, reasons: [...new Set(reasons)].slice(0, 3), drive };
}

// Wann ist ein Ferienpark günstig und ruhig? (allgemeine Faustregel, keine Preise)
export const SEASON_MONTHS = [
  { m: 'Jan', level: 'ruhig' }, { m: 'Feb', level: 'mittel' }, { m: 'Mär', level: 'ruhig' }, { m: 'Apr', level: 'voll' },
  { m: 'Mai', level: 'mittel' }, { m: 'Jun', level: 'ruhig' }, { m: 'Jul', level: 'voll' }, { m: 'Aug', level: 'voll' },
  { m: 'Sep', level: 'ruhig' }, { m: 'Okt', level: 'voll' }, { m: 'Nov', level: 'ruhig' }, { m: 'Dez', level: 'voll' },
];

// Vor dem Buchen prüfen – was im Preis steckt, ist von Park zu Park verschieden
export const PRICE_CHECK = [
  { id: 'bettwaesche', label: 'Bettwäsche und Handtücher', text: 'Inklusive, gegen Aufpreis oder selbst mitbringen?' },
  { id: 'reinigung',   label: 'Endreinigung',              text: 'Pauschal enthalten oder extra berechnet?' },
  { id: 'energie',     label: 'Energie- und Nebenkosten',  text: 'Manche Anbieter rechnen Strom und Wasser separat ab.' },
  { id: 'kurtaxe',     label: 'Kurtaxe und Gebühren',      text: 'Wird oft pro Person und Nacht zusätzlich fällig.' },
  { id: 'bad',         label: 'Eintritt ins Schwimmbad',   text: 'Bei den meisten Parks inklusive, Extras wie Rutschen-Pässe nicht immer.' },
  { id: 'hund',        label: 'Hund',                      text: 'Nur in bestimmten Unterkünften erlaubt, meist mit Gebühr pro Tag.' },
  { id: 'storno',      label: 'Stornierung',               text: 'Wie lange kannst du kostenlos umbuchen oder stornieren?' },
];

export const PARK_COMPARE_TYPES = [
  { label: 'Ferienpark',  pros: ['Alles auf einem Gelände', 'Schwimmbad und Programm für Kinder', 'Kurze Wege, wenig Planung'], cons: ['In den Ferien teuer und voll', 'Extras kosten oft zusätzlich'] },
  { label: 'Ferienhaus',  pros: ['Viel Platz und Ruhe', 'Oft günstiger für große Gruppen', 'Freie Wahl der Lage'], cons: ['Kein Schwimmbad und Programm vor Ort', 'Ausflüge selbst planen'] },
  { label: 'Hotel',       pros: ['Frühstück und Service', 'Gut für kurze Städtetrips', 'Kein Kochen und Putzen'], cons: ['Wenig Platz mit Kindern', 'Abends kaum Rückzugsort'] },
];

export const PARK_FAQ = [
  { q: 'Was ist ein Ferienpark?', a: 'Ein Ferienpark ist eine Anlage mit vielen Ferienhäusern auf einem Gelände, meist mitten in der Natur. Dazu gehören oft ein Schwimmbad, Restaurants, ein kleiner Supermarkt, Spielplätze und Freizeitangebote. Du wohnst im eigenen Haus und hast trotzdem alles in der Nähe.' },
  { q: 'Welcher Ferienpark ist gut für Familien mit kleinen Kindern?', a: 'Für kleine Kinder lohnen sich Parks mit Badeparadies und Kinderprogramm, weil sie auch bei Regenwetter funktionieren und die Wege kurz sind. Im Park-Finder oben kannst du „Mit Kleinkind“ wählen – dann rücken solche Parks nach vorne.' },
  { q: 'Wann ist ein Ferienpark am günstigsten?', a: 'Außerhalb der Schulferien ist es meist deutlich günstiger und ruhiger, zum Beispiel im Juni, im September, im November und von Januar bis März. Unter der Woche (Montag bis Freitag) sind Aufenthalte oft günstiger als am Wochenende.' },
  { q: 'Darf ich meinen Hund mit in den Ferienpark nehmen?', a: 'In vielen Parks ja, aber meist nur in ausgewählten Ferienhäusern und gegen eine Gebühr pro Tag. Achte bei der Buchung auf den Hinweis „Hund erlaubt“ an der Unterkunft.' },
  { q: 'Lohnt sich ein Ferienpark für Alleinerziehende?', a: 'Oft ja: Alles liegt auf einem Gelände, du musst wenig planen, und Kinder können sich frei bewegen. Ausführliche Ratgeber zu den einzelnen Anbietern findest du im Bereich „Urlaub für Alleinerziehende“.' },
  { q: 'Sind die Angaben zu den Parks aktuell?', a: 'Wir prüfen Lage und Ausstattung sorgfältig, Angebote ändern sich aber. Preise, Verfügbarkeit und Details wie Haustier-Regeln prüfst du bitte immer direkt beim Anbieter, bevor du buchst.' },
];

// Startdaten (Stand November 2026). Werden nur genutzt, solange die Datenbank-Tabelle fehlt;
// supabase/ferienparks.sql legt dieselben Parks als Startbestand an.
export const SEED_PARKS = [
  // ── Center Parcs Deutschland ──
  { slug: 'center-parcs-bispinger-heide', name: 'Center Parcs Bispinger Heide', provider: 'centerparcs', country: 'DE', region: 'Lüneburger Heide', place: 'Bispingen', lat: 53.10, lng: 9.99,
    summary: 'Waldpark in der Lüneburger Heide mit Aqua Mundo – gut erreichbar aus Hamburg, Bremen und Hannover.',
    highlights: ['Aqua Mundo mit zusätzlichem 25-m-Becken', 'Heidelandschaft direkt vor der Tür'], features: ['badeparadies', 'natur', 'kinderclub'] },
  { slug: 'center-parcs-park-hochsauerland', name: 'Center Parcs Park Hochsauerland', provider: 'centerparcs', country: 'DE', region: 'Sauerland', place: 'Medebach', lat: 51.19, lng: 8.70,
    summary: 'Ferienpark im Hochsauerland zwischen Wäldern und Hügeln, mit Aqua Mundo für Regentage.',
    highlights: ['Hügel und Wälder des Sauerlands', 'Aqua Mundo im Park'], features: ['badeparadies', 'natur', 'berge', 'kinderclub'] },
  { slug: 'center-parcs-park-allgaeu', name: 'Center Parcs Park Allgäu', provider: 'centerparcs', country: 'DE', region: 'Allgäu', place: 'Leutkirch im Allgäu', lat: 47.83, lng: 10.07,
    summary: 'Großer Waldpark im Allgäu mit Blick Richtung Alpen. Die Ferienhäuser werden ab November 2026 schrittweise renoviert.',
    highlights: ['Aqua Mundo', 'Alpenvorland zum Wandern und Radfahren'], features: ['badeparadies', 'natur', 'berge', 'kinderclub'] },
  { slug: 'center-parcs-park-bostalsee', name: 'Center Parcs Park Bostalsee', provider: 'centerparcs', country: 'DE', region: 'Saarland', place: 'Nohfelden', lat: 49.56, lng: 7.06,
    summary: 'Ferienpark am Bostalsee im Saarland – manche Häuser haben Blick aufs Wasser.',
    highlights: ['Lage direkt am Bostalsee', 'Aqua Mundo'], features: ['badeparadies', 'see', 'natur'] },
  { slug: 'center-parcs-park-eifel', name: 'Center Parcs Park Eifel', provider: 'centerparcs', country: 'DE', region: 'Eifel', place: 'Gunderath', lat: 50.25, lng: 6.97,
    summary: 'Kompakter Park in der Vulkaneifel – kurze Anreise aus Köln, Bonn und dem Rheinland.',
    highlights: ['Aqua Mundo', 'Maare und Wälder der Eifel'], features: ['badeparadies', 'natur', 'berge'] },
  { slug: 'center-parcs-park-nordseekueste', name: 'Center Parcs Park Nordseeküste', provider: 'centerparcs', country: 'DE', region: 'Nordseeküste', place: 'Butjadingen (Tossens)', lat: 53.57, lng: 8.36,
    summary: 'Ferienpark auf der Halbinsel Butjadingen, wenige Gehminuten vom Strand in Tossens und vom Wattenmeer.',
    highlights: ['Tropisches Aqua Mundo (rund 4.000 m²)', 'Strand und Wattenmeer zu Fuß', 'Saunalandschaft'], features: ['badeparadies', 'meer', 'wellness'] },
  // ── Center Parcs Niederlande & Belgien ──
  { slug: 'center-parcs-het-heijderbos', name: 'Center Parcs Het Heijderbos', provider: 'centerparcs', country: 'NL', region: 'Limburg', place: 'Heijen', lat: 51.67, lng: 5.99,
    summary: 'Waldpark direkt an der deutschen Grenze bei Kleve – mit Jungle Dome und der schnellsten Wildwasserbahn von Center Parcs.',
    highlights: ['Schnellste Wildwasserbahn von Center Parcs', 'Jungle Dome', 'Nationalpark De Maasduinen'], features: ['badeparadies', 'natur', 'hund'] },
  { slug: 'center-parcs-de-vossemeren', name: 'Center Parcs De Vossemeren', provider: 'centerparcs', country: 'BE', region: 'Limburg', place: 'Lommel', lat: 51.25, lng: 5.30,
    summary: 'Park im Norden Belgiens an zwei großen Seen, mit tropisch gestaltetem Aqua Mundo.',
    highlights: ['Zwei große Seen', 'Aqua Mundo mit Korallenriff-Optik'], features: ['badeparadies', 'see', 'natur'] },
  { slug: 'center-parcs-erperheide', name: 'Center Parcs Erperheide', provider: 'centerparcs', country: 'BE', region: 'Limburg', place: 'Peer', lat: 51.14, lng: 5.48,
    summary: 'Ruhiger Park im Nordosten Belgiens, etwa 50 km von Lüttich – mit Schwimmbad und viel Wald.',
    highlights: ['Ruhige Waldlage', 'Schwimmbad im Park'], features: ['hallenbad', 'natur'] },
  { slug: 'center-parcs-de-haan', name: 'Center Parcs De Haan', provider: 'centerparcs', country: 'BE', region: 'Belgische Küste', place: 'De Haan', lat: 51.27, lng: 3.03,
    summary: 'Park an der belgischen Küste westlich von Brügge – zum Strand geht es zu Fuß.',
    highlights: ['Strand zu Fuß erreichbar', 'Brügge in der Nähe'], features: ['hallenbad', 'meer', 'see'] },
  { slug: 'center-parcs-les-ardennes', name: 'Center Parcs Les Ardennes', provider: 'centerparcs', country: 'BE', region: 'Ardennen', place: 'Vielsalm', lat: 50.28, lng: 5.92,
    summary: 'Park in den belgischen Ardennen mit ganzjährig geöffnetem Hallenbad – ideal zum Wandern.',
    highlights: ['Hügel und Wälder der Ardennen', 'Hallenbad das ganze Jahr'], features: ['hallenbad', 'natur', 'berge'] },
  // ── Sunparks ──
  { slug: 'sunparks-oostduinkerke-aan-zee', name: 'Sunparks Oostduinkerke aan Zee', provider: 'sunparks', country: 'BE', region: 'Belgische Küste', place: 'Koksijde', lat: 51.12, lng: 2.67,
    summary: 'Ferienpark an der belgischen Küste mit Aquafun-Wasserpark, großem Indoor-Spielplatz und dem Freizeitpark Plopsaland in der Nähe.',
    highlights: ['Direkter Weg zum Strand', 'Indoor-Spielplatz (rund 500 m²)', 'Plopsaland De Panne nah'], features: ['badeparadies', 'meer', 'kinderclub', 'wellness'] },
  { slug: 'sunparks-kempense-meren', name: 'Sunparks Kempense Meren', provider: 'sunparks', country: 'BE', region: 'Kempen', place: 'Mol', lat: 51.20, lng: 5.13,
    summary: 'Park zwischen Seen und Wäldern der Kempen nahe der niederländischen Grenze – mit Wasserpark und Stand-up-Paddling auf dem See.',
    highlights: ['See zum Baden und Paddeln', 'Lagerfeuer-Abende', 'Bobbejaanland in der Nähe'], features: ['badeparadies', 'see', 'natur'] },
  // ── Landal ──
  { slug: 'landal-salztal-paradies', name: 'Landal Salztal Paradies', provider: 'landal', country: 'DE', region: 'Harz', place: 'Bad Sachsa', lat: 51.60, lng: 10.55,
    summary: 'Park im Südharz mit großem Erlebnisbad – im Winter direkt an Pisten und Loipen.',
    highlights: ['Wellenbad, Rutschen und Wildwasserbahn', 'Ski und Langlauf direkt am Park'], features: ['badeparadies', 'berge', 'winter', 'natur'] },
  { slug: 'landal-mont-royal', name: 'Landal Mont Royal', provider: 'landal', country: 'DE', region: 'Mosel', place: 'Kröv', lat: 49.97, lng: 7.09,
    summary: 'Ferienpark hoch über dem Moseltal zwischen Weinbergen, mit Hallenbad und Planschbecken.',
    highlights: ['Blick über die Mosel', 'Hallenbad mit Planschbecken'], features: ['hallenbad', 'natur', 'berge'] },
  { slug: 'landal-winterberg', name: 'Landal Winterberg', provider: 'landal', country: 'DE', region: 'Sauerland', place: 'Winterberg', lat: 51.20, lng: 8.52,
    summary: 'Park im Wintersportort Winterberg – im Sommer zum Wandern, im Winter direkt an Piste und Loipe.',
    highlights: ['Pisten und Loipen direkt erreichbar', 'Hallenbad mit Planschbecken'], features: ['hallenbad', 'berge', 'winter', 'natur'] },
  { slug: 'landal-beach-resort-travemuende', name: 'Landal Beach-Resort Travemünde', provider: 'landal', country: 'DE', region: 'Ostsee', place: 'Lübeck-Travemünde', lat: 53.95, lng: 10.90,
    summary: 'Resort an der Ostsee in Strandnähe – mit Schwimmbad, Kinderbetreuung und Indoor-Spielplatz.',
    highlights: ['Ostseestrand in der Nähe', 'Kinderbetreuung und Indoor-Spielplatz'], features: ['hallenbad', 'meer', 'kinderclub'] },
  { slug: 'landal-eifeler-tor', name: 'Landal Eifeler Tor', provider: 'landal', country: 'DE', region: 'Eifel', place: 'Heimbach', lat: 50.64, lng: 6.45,
    summary: 'Ferienpark am Rursee bei Heimbach, am Rand des Nationalparks Eifel.',
    highlights: ['Rursee in der Nähe', 'Nationalpark Eifel'], features: ['see', 'natur', 'berge'] },
  // ── Roompot ──
  { slug: 'roompot-eifelpark-kronenburger-see', name: 'Roompot Eifelpark Kronenburger See', provider: 'roompot', country: 'DE', region: 'Eifel', place: 'Dahlem-Kronenburg', lat: 50.36, lng: 6.48,
    summary: 'Park am Südhang über dem Kronenburger See in der Nordeifel – mit Hallenbad, Sauna und Kinderbecken.',
    highlights: ['Baden und Angeln im Kronenburger See', 'Hallenbad und Sauna'], features: ['hallenbad', 'see', 'natur', 'wellness', 'hund'] },
  { slug: 'roompot-beach-resort-nieuwvliet-bad', name: 'Roompot Beach Resort Nieuwvliet-Bad', provider: 'roompot', country: 'NL', region: 'Zeeland', place: 'Nieuwvliet-Bad', lat: 51.38, lng: 3.46,
    summary: 'Strandpark an der Küste von Zeeuws-Vlaanderen nahe der belgischen Grenze – mit Schwimmbad, Kinderclub und Hunde-Unterkünften.',
    highlights: ['Breiter Nordseestrand', 'Kinderclub und Treff für Teenager'], features: ['hallenbad', 'meer', 'kinderclub', 'hund'] },
].map((p, i) => ({ id: p.slug, sort_order: (i + 1) * 10, is_active: true, booking_url: null, image_url: null, image_is_example: true, badge: null, ...p }));

/** Link zum Anbieter über /go (Klick-Zählung, Partnerlink sobald freigeschaltet) */
export function parkBookingHref(park) {
  const prov = providerById(park.provider);
  const url = park.booking_url || prov.home;
  return `/go/${prov.id}?url=${encodeURIComponent(url)}`;
}
