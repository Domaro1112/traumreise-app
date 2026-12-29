import { buildCheck24CarRentalUrl } from './car-rental-config';
/**
 * Affiliate-Konfiguration für ApeAround.
 *
 * URLs werden immer serverseitig erzeugt (via /api/travel-finder/affiliate-click).
 * Der Client nutzt diese Datei nur für Display-Daten (Name, Farbe, Label).
 */

// ── Provider definitions ──────────────────────────────────────────────────────
// buildUrl(searchQuery, destination) is called SERVER-SIDE only.
// searchQuery  = clean English search term (from affiliateSearchIntent or fallback)
// destination  = { name, country, region, affiliateSearchIntent }

export const AFFILIATE_PROVIDERS = {
  booking: {
    name:    'Booking.com',
    label:   'Hotels ansehen',
    color:   '#003580',
    bgColor: '#EEF3FB',
    // Combine name + country for the best hotel search match
    buildUrl: (searchQuery, destination) => {
      const country = destination?.country;
      const q = country && !searchQuery.toLowerCase().includes(String(country).toLowerCase())
        ? `${searchQuery}, ${country}`
        : searchQuery;
      return `https://www.booking.com/searchresults.de.html?ss=${encodeURIComponent(q)}&lang=de&selected_currency=EUR`;
    },
  },
  trivago: {
    name:    'trivago',
    label:   'Hotels vergleichen',
    color:   '#007DB8',
    bgColor: '#EEF7FB',
    buildUrl: (searchQuery) =>
      `https://www.trivago.de/?query=${encodeURIComponent(searchQuery)}&iPathCombination=am`,
  },
  skyscanner: {
    name:    'Skyscanner',
    label:   'Flüge & Hotels',
    color:   '#0770E3',
    bgColor: '#EEF4FF',
    buildUrl: (searchQuery) =>
      `https://www.skyscanner.de/hotels/search?place=${encodeURIComponent(searchQuery)}&locale=de-DE`,
  },
  getyourguide: {
    name:    'GetYourGuide',
    label:   'Aktivitäten',
    color:   '#FF5533',
    bgColor: '#FFF3F0',
    // Nur der Ortsname (z. B. „Menorca“) – längere Suchbegriffe findet GetYourGuide schlecht.
    buildUrl: (searchQuery, destination) =>
      `https://www.getyourguide.de/s/?q=${encodeURIComponent(cleanPlaceName(destination?.name) || searchQuery)}`,
  },
  check24: {
    name:    'CHECK24',
    label:   'Pauschalreisen',
    color:   '#E2001A',
    bgColor: '#FEF2F2',
    // CHECK24 kennt keine Textsuche per URL (Suchseiten brauchen interne Orts-IDs).
    // Vorausgefüllte Links pflegt man je Reiseziel im Admin (destinations.check24_url).
    buildUrl: () => 'https://urlaub.check24.de/',
  },
  // ── AWIN: Ferienparks & Familienurlaub ───────────────────────────────────────
  // buildUrl returns a full AWIN deeplink; awinaffid= is injected by generateAffiliateUrl.
  centerparcs: {
    name:    'Center Parcs',
    label:   'Ferienpark buchen',
    color:   '#005EB8',
    bgColor: '#EBF4FF',
    network: 'awin',
    awinMerchantId: 13639,
    category: 'Ferienparks & Familienurlaub',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=13639&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.centerparcs.de/ferienparks/')}`,
  },
  landal: {
    name:    'Landal GreenParks',
    label:   'Park entdecken',
    color:   '#00843D',
    bgColor: '#ECFDF5',
    network: 'awin',
    awinMerchantId: 9118,
    category: 'Ferienparks & Familienurlaub',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=9118&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.landal.de/ferienparks/')}`,
  },
  roompot: {
    name:    'Roompot',
    label:   'Urlaub entdecken',
    color:   '#E87722',
    bgColor: '#FFF7ED',
    network: 'awin',
    awinMerchantId: 84299,
    category: 'Ferienparks & Familienurlaub',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=84299&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.roompot.de/ferienwohnungen/')}`,
  },
  topparken: {
    name:    'TopParken',
    label:   'Parks ansehen',
    color:   '#1D6FA4',
    bgColor: '#EFF6FF',
    network: 'awin',
    awinMerchantId: 117131,
    category: 'Ferienparks & Familienurlaub',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=117131&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.topparken.de/')}`,
  },
  sunparks: {
    name:    'Sunparks',
    label:   'Angebote ansehen',
    color:   '#F5A623',
    bgColor: '#FFFBEB',
    network: 'awin',
    awinMerchantId: 14749,
    category: 'Ferienparks & Familienurlaub',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=14749&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.sunparks.de/ferienparks/')}`,
  },
  eurocamp: {
    name:    'Eurocamp',
    label:   'Camping entdecken',
    color:   '#2E7D32',
    bgColor: '#F0FDF4',
    network: 'awin',
    awinMerchantId: 14888,
    category: 'Camping & Mobilheime',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=14888&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.eurocamp.de/campingplatze/')}`,
  },
  roadsurfer: {
    name:    'roadsurfer',
    label:   'Camper mieten',
    color:   '#0F766E',
    bgColor: '#F0FDFA',
    network: 'awin',
    awinMerchantId: 76432,
    category: 'Camping & Mobilheime',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=76432&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://roadsurfer.com/de/')}`,
  },
  tuicamper: {
    name:    'TUI CAMPER',
    label:   'Wohnmobil mieten',
    color:   '#092A5E',
    bgColor: '#EFF6FF',
    network: 'awin',
    awinMerchantId: 11934,
    category: 'Camping & Mobilheime',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=11934&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.tuicamper.com/')}`,
  },
  campinginfo: {
    name:    'camping.info',
    label:   'Campingplätze vergleichen',
    color:   '#4D9E2F',
    bgColor: '#F0FDF4',
    network: 'awin',
    awinMerchantId: 44063,
    category: 'Camping & Mobilheime',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=44063&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.camping.info/de')}`,
  },
  novasol: {
    name:    'NOVASOL',
    label:   'Ferienhaus finden',
    color:   '#C0392B',
    bgColor: '#FEF2F2',
    network: 'awin',
    awinMerchantId: 118655,
    category: 'Ferienhäuser',
    buildUrl: (targetUrl) =>
      `https://www.awin1.com/cread.php?awinmid=118655&awinaffid=&ued=${encodeURIComponent(targetUrl && targetUrl.startsWith('http') ? targetUrl : 'https://www.novasol.de/ferienhaeuser')}`,
  },

  // Not in RESULT_CARD_PROVIDERS — used only for car-rental clicks from TravelResultCard
  check24_car_rental: {
    name:    'CHECK24 Mietwagen',
    label:   'Mietwagen vergleichen',
    color:   '#E2001A',
    bgColor: '#FEF2F2',
    // Abholort (passender Flughafen) und Standard-Zeitraum: CHECK24 zeigt direkt Angebote
    buildUrl: (_searchQuery, destination) => buildCheck24CarRentalUrl({ pickupLocation: destination?.name }),
  },
};

// ── AWIN-Programme ohne eigenen Deeplink-Builder ─────────────────────────────
// CHECK24 läuft über AWIN (Programm-ID 9364). Alle CHECK24-Links (Urlaub, Hotel,
// Mietwagen) werden als AWIN-Deeplink mit ued=<CHECK24-Zielseite> ausgeliefert.
export const AWIN_MERCHANT_IDS = {
  check24:      9364,
  holidaycheck: 13877, // HolidayCheck DE+AT+CH
};

/** Baut einen AWIN-Deeplink: awin1.com/cread.php?awinmid=…&awinaffid=…&ued=<Ziel-URL> */
export function buildAwinDeeplink(merchantId, affiliateId, targetUrl) {
  const params = new URLSearchParams({ awinmid: String(merchantId), awinaffid: String(affiliateId) });
  if (targetUrl) params.set('ued', targetUrl);
  return `https://www.awin1.com/cread.php?${params.toString()}`;
}

// Ordered list used for result cards
export const RESULT_CARD_PROVIDERS = ['booking', 'trivago', 'skyscanner', 'getyourguide', 'check24'];

// ── Search query builder ──────────────────────────────────────────────────────
/**
 * Derives a clean search query from a destination object.
 * Priority: affiliateSearchIntent (English) → name → name + country
 *
 * @param {{ affiliateSearchIntent?: string, name?: string, country?: string }} destination
 * @returns {string}
 */
export function buildDestinationSearchQuery(destination) {
  if (!destination) return 'travel';
  const { affiliateSearchIntent, name, country } = destination;
  const intent = String(affiliateSearchIntent ?? '').trim();
  if (isUsableSearchIntent(intent)) return intent;
  const place = cleanPlaceName(name);
  if (place && country) return `${place}, ${country}`;
  return place || country || 'travel';
}

/** Ortsname ohne Klammerzusätze, z. B. „Menorca (Balearen)“ → „Menorca“. */
export function cleanPlaceName(name) {
  return String(name ?? '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Taugt der hinterlegte Suchbegriff für eine Anbieter-Suche?
 * Stichwortlisten aus dem SEO-Import („Menorca Urlaub buchen, Hotel Menorca, …“)
 * würden sonst wörtlich gesucht und liefern keine Treffer.
 */
function isUsableSearchIntent(intent) {
  if (!intent || intent.length > 60) return false;
  if (intent.split(',').length > 2) return false;
  return !/\b(buchen|urlaub|hotel|ferienwohnung|flug|mietwagen|pauschalreise)\b/i.test(intent);
}

// ── Server-side URL builder ───────────────────────────────────────────────────
/**
 * Builds the provider redirect URL for a specific destination.
 * Called SERVER-SIDE only (API route).
 *
 * @param {string} providerId
 * @param {{ affiliateSearchIntent?, name?, country?, region? }} destination
 * @returns {string|null}
 */
export function buildProviderUrl(providerId, destination) {
  const provider = AFFILIATE_PROVIDERS[providerId];
  if (!provider) return null;
  const searchQuery = buildDestinationSearchQuery(destination);
  return provider.buildUrl(searchQuery, destination);
}

// ── Client display list ───────────────────────────────────────────────────────
/**
 * Returns provider display metadata (name, colors, label) without any URLs.
 * Safe to use on the client – no URL logic here.
 *
 * @returns {{ id, name, label, color, bgColor }[]}
 */
export function getProviderDisplayList() {
  return RESULT_CARD_PROVIDERS.map(id => ({
    id,
    name:    AFFILIATE_PROVIDERS[id].name,
    label:   AFFILIATE_PROVIDERS[id].label,
    color:   AFFILIATE_PROVIDERS[id].color,
    bgColor: AFFILIATE_PROVIDERS[id].bgColor,
  }));
}

// ── Legacy helpers (server-side only) ────────────────────────────────────────
/**
 * Returns all providers with pre-built URLs for a given destination.
 * @deprecated Use buildProviderUrl() per provider in server routes.
 * @param {{ affiliateSearchIntent?, name?, country? }} destination
 */
export function getAllProviders(destination) {
  const searchQuery = buildDestinationSearchQuery(
    typeof destination === 'string'
      ? { affiliateSearchIntent: destination }
      : destination
  );
  return RESULT_CARD_PROVIDERS.map(id => ({
    id,
    ...AFFILIATE_PROVIDERS[id],
    url: AFFILIATE_PROVIDERS[id].buildUrl(searchQuery, destination),
  }));
}
