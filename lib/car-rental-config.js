// CHECK24-Mietwagenrechner auf der Partner-Plattform check24.net. Nur dorthin
// leitet Awin (Programm 9364) Deeplinks samt Suchangaben weiter (geprüft 13.12.2026).
export const CHECK24_CAR_RENTAL_AFFILIATE_URL = 'https://p350s0.mietwagen.check24.net/';

export const CAR_RENTAL_FAQ = [
  {
    question: 'Wann sind Mietwagen am günstigsten zu buchen?',
    answer: '3–6 Monate vor der Reise buchst du oft 30–50% günstiger. Außerhalb der Hauptsaison und unter der Woche sind die Preise deutlich niedriger. Flughafenstationen sind meist teurer als Stationen in der Stadtmitte.',
  },
  {
    question: 'Welche Versicherung sollte ich beim Mietwagen wählen?',
    answer: 'Empfehlenswert ist eine Vollkaskoversicherung ohne Selbstbeteiligung (CDW/LDW ohne Franchise). Diese schützt dich vor hohen Kosten bei Unfällen oder Schäden. Prüfe vorab, ob deine Kreditkarte bereits eine Mietwagen-Kaskoversicherung einschließt.',
  },
  {
    question: 'Brauche ich eine Kreditkarte für den Mietwagen?',
    answer: 'Ja, fast alle Mietwagenunternehmen weltweit verlangen eine echte Kreditkarte (kein Debit-/EC-Card) als Sicherheitsleistung. Der blockierte Betrag liegt je nach Fahrzeugklasse zwischen 200 und 2.000 Euro und muss auf den Hauptfahrer ausgestellt sein.',
  },
  {
    question: 'Ab welchem Alter kann ich einen Mietwagen mieten?',
    answer: 'Das Mindestalter liegt in den meisten Ländern bei 21 Jahren. Für Fahrer unter 25 Jahren fällt oft ein "Young Driver Surcharge" an – ein täglicher Aufpreis. In einigen Ländern wie den USA sind auch 18-Jährige buchungsberechtigt, zahlen aber höhere Gebühren.',
  },
  {
    question: 'Lohnt sich ein Mietwagen im Urlaub wirklich?',
    answer: 'Absolut – besonders wenn du flexibel sein und abseits der touristischen Hauptwege erkunden möchtest. Auf Inseln wie Mallorca, Kreta oder Teneriffa erschließt sich die schönste Landschaft nur mit eigenem Fahrzeug. Für Familien mit Gepäck ist ein Mietwagen ohnehin kaum wegzudenken.',
  },
  {
    question: 'Was sind die häufigsten Fallen bei Mietwagen-Buchungen?',
    answer: 'Achte besonders auf: die Tankregelung ("Full to Full" ist am fairsten), versteckte Zusatzversicherungen direkt an der Station, teure Zusatzfahrer-Gebühren (vorab online deutlich günstiger) sowie Einschränkungen bei Auslandsfahrten. Dokumentiere immer den Fahrzeugzustand mit Fotos vor der Abfahrt.',
  },
];

// Top 10 destinations displayed on /mietwagen page
export const CAR_RENTAL_DESTINATIONS = [
  {
    id: 'mallorca',
    name: 'Mallorca',
    country: 'Spanien',
    flag: '🇪🇸',
    description: 'Strände, Bergdörfer und versteckte Buchten – Mallorca ist das ideale Ziel für eine Inselrundfahrt auf eigene Faust.',
    searchQuery: 'Mallorca',
  },
  {
    id: 'kreta',
    name: 'Kreta',
    country: 'Griechenland',
    flag: '🇬🇷',
    description: 'Schluchtenwanderungen, antike Stätten und einsame Strände im Süden – Kreta begeistert Entdecker.',
    searchQuery: 'Heraklion Kreta',
  },
  {
    id: 'teneriffa',
    name: 'Teneriffa',
    country: 'Spanien',
    flag: '🇪🇸',
    description: 'Der Teide, schwarze Strände und tropische Wälder – perfekt für eine abwechslungsreiche Inselrundreise.',
    searchQuery: 'Teneriffa',
  },
  {
    id: 'algarve',
    name: 'Algarve',
    country: 'Portugal',
    flag: '🇵🇹',
    description: 'Spektakuläre Felsenküsten, goldene Strände und charmante Fischerdörfer entlang der portugiesischen Südküste.',
    searchQuery: 'Faro Algarve',
  },
  {
    id: 'sardinien',
    name: 'Sardinien',
    country: 'Italien',
    flag: '🇮🇹',
    description: 'Türkisfarbenes Wasser, Nuraghen-Ruinen und unberührte Küstenstraßen – Sardinien wartet auf Entdecker.',
    searchQuery: 'Cagliari Sardinien',
  },
  {
    id: 'island',
    name: 'Island',
    country: 'Island',
    flag: '🇮🇸',
    description: 'Die Ringstraße, Gletscher, Wasserfälle und Geysire – Island ist der ultimative Roadtrip-Traum.',
    searchQuery: 'Reykjavik Island',
  },
  {
    id: 'madeira',
    name: 'Madeira',
    country: 'Portugal',
    flag: '🇵🇹',
    description: 'Levada-Wanderwege, Vulkanlandschaften und subtropische Gärten – Madeira erkundet man am besten per Mietwagen.',
    searchQuery: 'Funchal Madeira',
  },
  {
    id: 'florida',
    name: 'Florida',
    country: 'USA',
    flag: '🇺🇸',
    description: 'Keys, Everglades, Miami Beach und Orlando – Florida bietet endlose Roadtrip-Möglichkeiten.',
    searchQuery: 'Miami Florida',
  },
  {
    id: 'andalusien',
    name: 'Andalusien',
    country: 'Spanien',
    flag: '🇪🇸',
    description: 'Sevilla, Ronda, Granada und weiße Dörfer in den Bergen – Andalusien ist Spaniens schönste Roadtrip-Region.',
    searchQuery: 'Sevilla Andalusien',
  },
  {
    id: 'costa-rica',
    name: 'Costa Rica',
    country: 'Costa Rica',
    flag: '🇨🇷',
    description: 'Regenwald, Vulkane, Pazifik- und Karibikküste – Costa Rica lässt sich am besten selbst fahrend erkunden.',
    searchQuery: 'San José Costa Rica',
  },
];

// Full list of destinations eligible for car rental hints in result cards
export const CAR_RENTAL_ELIGIBLE_DESTINATIONS = [
  'Mallorca', 'Kreta', 'Fuerteventura', 'Teneriffa', 'Lanzarote', 'Gran Canaria',
  'Ibiza', 'Zypern', 'Sizilien', 'Sardinien', 'Korsika',
  'Algarve', 'Portugal', 'Madeira', 'Lissabon', 'Azoren',
  'Andalusien', 'Spanien',
  'Italien', 'Toskana', 'Amalfi',
  'Island',
  'USA', 'Florida', 'Kanada',
  'Australien', 'Neuseeland',
  'Südafrika',
  'Thailand', 'Phuket',
  'Marokko',
  'Costa Rica',
  'Schottland', 'Irland', 'Norwegen',
];

// Abholstationen bei CHECK24 (destination_id aus der CHECK24-Ortssuche, geprüft 13.12.2026).
// Inseln, Regionen und Länder sind bei CHECK24 nicht direkt buchbar – dafür der Hauptflughafen.
export const CAR_RENTAL_PICKUPS = {
  'mallorca':      { id: 13993, label: 'Mallorca Flughafen (PMI)' },
  'palma':         { id: 13993, label: 'Mallorca Flughafen (PMI)' },
  'kreta':         { id: 10658, label: 'Heraklion Flughafen (HER)' },
  'heraklion':     { id: 10658, label: 'Heraklion Flughafen (HER)' },
  'fuerteventura': { id: 6248,  label: 'Fuerteventura Flughafen (FUE)' },
  'teneriffa':     { id: 6908,  label: 'Teneriffa Süd Flughafen (TFS)' },
  'lanzarote':     { id: 6432,  label: 'Lanzarote Flughafen (ACE)' },
  'gran canaria':  { id: 8101,  label: 'Gran Canaria Flughafen (LPA)' },
  'ibiza':         { id: 10720, label: 'Ibiza Flughafen (IBZ)' },
  'zypern':        { id: 11068, label: 'Larnaca Flughafen (LCA)' },
  'sizilien':      { id: 9941,  label: 'Catania Flughafen (CTA)' },
  'sardinien':     { id: 9895,  label: 'Cagliari Flughafen (CAG)' },
  'korsika':       { id: 9364,  label: 'Ajaccio Flughafen (AJA)' },
  'algarve':       { id: 10358, label: 'Faro Flughafen (FAO)' },
  'faro':          { id: 10358, label: 'Faro Flughafen (FAO)' },
  'portugal':      { id: 11156, label: 'Lissabon Flughafen (LIS)' },
  'lissabon':      { id: 11156, label: 'Lissabon Flughafen (LIS)' },
  'madeira':       { id: 6249,  label: 'Funchal Flughafen (FNC)' },
  'azoren':        { id: 11933, label: 'Ponta Delgada Flughafen (PDL)' },
  'andalusien':    { id: 6517,  label: 'Malaga Flughafen (AGP)' },
  'malaga':        { id: 6517,  label: 'Malaga Flughafen (AGP)' },
  'spanien':       { id: 6517,  label: 'Malaga Flughafen (AGP)' },
  'italien':       { id: 29458, label: 'Rom Fiumicino Flughafen (FCO)' },
  'rom':           { id: 29458, label: 'Rom Fiumicino Flughafen (FCO)' },
  'toskana':       { id: 10377, label: 'Florenz Flughafen (FLR)' },
  'florenz':       { id: 10377, label: 'Florenz Flughafen (FLR)' },
  'amalfi':        { id: 11586, label: 'Neapel Flughafen (NAP)' },
  'neapel':        { id: 11586, label: 'Neapel Flughafen (NAP)' },
  'island':        { id: 10886, label: 'Keflavik Flughafen (KEF)' },
  'reykjavik':     { id: 10886, label: 'Keflavik Flughafen (KEF)' },
  'usa':           { id: 6488,  label: 'Los Angeles Flughafen (LAX)' },
  'kalifornien':   { id: 6488,  label: 'Los Angeles Flughafen (LAX)' },
  'florida':       { id: 6546,  label: 'Miami Flughafen (MIA)' },
  'miami':         { id: 6546,  label: 'Miami Flughafen (MIA)' },
  'kanada':        { id: 29127, label: 'Vancouver Flughafen (YVR)' },
  'australien':    { id: 12545, label: 'Sydney Flughafen (SYD)' },
  'neuseeland':    { id: 9522,  label: 'Auckland Flughafen (AKL)' },
  'südafrika':     { id: 6091,  label: 'Kapstadt Flughafen (CPT)' },
  'kapstadt':      { id: 6091,  label: 'Kapstadt Flughafen (CPT)' },
  'thailand':      { id: 11867, label: 'Phuket Flughafen (HKT)' },
  'phuket':        { id: 11867, label: 'Phuket Flughafen (HKT)' },
  'marokko':       { id: 11262, label: 'Marrakesch Flughafen (RAK)' },
  'marrakesch':    { id: 11262, label: 'Marrakesch Flughafen (RAK)' },
  'costa rica':    { id: 29110, label: 'San José Flughafen (SJO)' },
  'schottland':    { id: 7236,  label: 'Edinburgh Flughafen (EDI)' },
  'irland':        { id: 10247, label: 'Dublin Flughafen (DUB)' },
  'norwegen':      { id: 11739, label: 'Oslo Flughafen (OSL)' },
  'albanien':      { id: 12635, label: 'Tirana Flughafen (TIA)' },
  'kroatien':      { id: 12462, label: 'Split Flughafen (SPU)' },
  'griechenland':  { id: 9514,  label: 'Athen Flughafen (ATH)' },
  'rhodos':        { id: 12057, label: 'Rhodos Flughafen (RHO)' },
  'korfu':         { id: 10068, label: 'Korfu Flughafen (CFU)' },
  'malta':         { id: 11310, label: 'Malta Flughafen (MLA)' },
  'türkei':        { id: 9466,  label: 'Antalya Flughafen (AYT)' },
  'antalya':       { id: 9466,  label: 'Antalya Flughafen (AYT)' },
};

const normalizePlace = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Findet eine geprüfte CHECK24-Abholstation zu einem Reiseziel-Namen (z. B. „Kreta“ → Heraklion). */
export function resolveCarRentalPickup(name) {
  const n = normalizePlace(name);
  if (!n) return null;
  if (CAR_RENTAL_PICKUPS[n]) return CAR_RENTAL_PICKUPS[n];
  const keys = Object.keys(CAR_RENTAL_PICKUPS).sort((a, b) => b.length - a.length);
  const hit = keys.find(k => new RegExp(`(^|[^a-zäöüß])${k}([^a-zäöüß]|$)`).test(n));
  return hit ? CAR_RENTAL_PICKUPS[hit] : null;
}

// CHECK24 erwartet ein konkretes Alter; unsere Auswahl nennt Altersgruppen.
const AGE_FOR_CHECK24 = { '18': 19, '21': 23, '25': 30, '65': 70 };

const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Standard-Zeitraum, wenn niemand Daten gewählt hat: in 3 Wochen, 7 Tage. */
export function defaultCarRentalDates(today = new Date()) {
  const from = new Date(today); from.setDate(from.getDate() + 21);
  const to = new Date(from); to.setDate(to.getDate() + 7);
  return { pickupDate: isoDate(from), returnDate: isoDate(to) };
}

/**
 * Baut den Link zum CHECK24-Mietwagenrechner. Mit Abholort und Zeitraum startet
 * CHECK24 direkt die Suche und zeigt die Angebote.
 * Parameter laut CHECK24-Suchformular: dep_destination_id | dep_destination_name,
 * dep_date / dest_date (JJJJ-MM-TT), dep_time / dest_time (HH:MM), customer_age.
 */
export function buildCheck24CarRentalUrl({
  pickupLocation, pickupId, pickupDate, returnDate,
  pickupTime = '10:00', returnTime = '10:00', driverAge,
} = {}) {
  const base = CHECK24_CAR_RENTAL_AFFILIATE_URL;
  const params = new URLSearchParams();
  const known = pickupId ? null : resolveCarRentalPickup(pickupLocation);
  const id = pickupId || known?.id;
  if (id) params.set('dep_destination_id', String(id));
  else if (pickupLocation) params.set('dep_destination_name', String(pickupLocation).trim());
  if (!id && !pickupLocation) return base;

  const def = defaultCarRentalDates();
  const from = /^\d{4}-\d{2}-\d{2}$/.test(pickupDate || '') ? pickupDate : def.pickupDate;
  let to = /^\d{4}-\d{2}-\d{2}$/.test(returnDate || '') ? returnDate : null;
  if (!to || to < from) {
    const d = new Date(`${from}T12:00:00`); d.setDate(d.getDate() + 7); to = isoDate(d);
  }
  params.set('dep_date', from);
  params.set('dest_date', to);
  params.set('dep_time', pickupTime);
  params.set('dest_time', returnTime);
  const age = AGE_FOR_CHECK24[String(driverAge || '25')] ?? 30;
  params.set('customer_age', String(age));
  // Uhrzeit lesbar lassen (10:00 statt 10%3A00) – so übersteht sie die Awin-Weiterleitung sicher
  return `${base}?${params.toString().replace(/%3A/g, ':')}`;
}

export function isCarRentalEligible(destinationName) {
  if (!destinationName) return false;
  const norm = destinationName.trim().toLowerCase();
  return CAR_RENTAL_ELIGIBLE_DESTINATIONS.some(
    d => norm.includes(d.toLowerCase()) || d.toLowerCase().includes(norm)
  );
}
