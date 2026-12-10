// Shared affiliate URL building logic — used by HomeTravelWizard and the result page.
import { buildHolidayParkUrls } from './holidayParkUrls.js';

export const BUDGET_MAP = {
  budget:  'low',
  mid:     'mid',
  comfort: 'high',
  luxury:  'luxury',
  open:    'open',
};

export const DURATION_MAP = {
  short_trip: 'weekend',
  one_week:   'week',
  two_weeks:  'twoweeks',
  long_trip:  'long',
  flexible:   'week',
};

// Returns check-in / check-out date strings for affiliate links.
// Accepts raw funnel values (e.g. 'one_week', 'flex') or already-mapped API values.
export function getDefaultDates({ season, duration }) {
  const apiDuration = DURATION_MAP[duration] ?? duration;
  const apiSeason   = season === 'flex' ? 'spring' : season;
  const now  = new Date();
  const year = now.getFullYear();
  const nights = { weekend: 4, week: 7, twoweeks: 14, long: 21 }[apiDuration] ?? 7;
  const seasonStart = {
    spring: new Date(year, 3, 15),
    summer: new Date(year, 6, 10),
    autumn: new Date(year, 9, 10),
    winter: new Date(year, 11, 20),
  }[apiSeason] ?? new Date(now.getTime() + 30 * 86400000);
  if (seasonStart < now) seasonStart.setFullYear(year + 1);
  const end = new Date(seasonStart.getTime() + nights * 86400000);
  // Lokales Datum (toISOString würde in Deutschland um einen Tag nach vorn rutschen)
  const fmt = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { ci: fmt(seasonStart), co: fmt(end) };
}

// Builds all affiliate URLs for a single destination.
// budget / season / duration accept raw funnel values or already-mapped API values.
// adults / children default to 2 / 0 (main funnel). Pass 1 / 1 for alleinerziehende.
// childAge: mapped integer age (e.g. 8) used by providers that support it; null = omit.
// isSingleParent: only true for 'single_parent' funnel sessions — gates holidayParkUrls.
// ── CHECK24 Pauschalreisen ────────────────────────────────────────────────────
// CHECK24 hat keine Text-Suche per URL. Es gibt aber Angebotsseiten je Land und für
// viele Urlaubsregionen: urlaub.check24.de/pauschalreisen/<slug>. Alle Adressen unten
// wurden am 10.12.2026 einzeln geprüft (unbekannte Slugs zeigen nur die allgemeine Seite).
const CHECK24_REGION_SLUG = {
  suedtirol: 'suedtirol', gardasee: 'gardasee', mallorca: 'mallorca', teneriffa: 'teneriffa',
  'gran-canaria': 'gran-canaria', fuerteventura: 'fuerteventura', algarve: 'algarve',
  madeira: 'madeira', azoren: 'azoren', andalusien: 'andalusien', kreta: 'kreta',
  rhodos: 'rhodos', santorini: 'santorini', sizilien: 'sizilien', sardinien: 'sardinien',
  toskana: 'toskana', kroatien: 'dalmatien', schottland: 'schottland', bali: 'bali',
};
const CHECK24_COUNTRY_SLUG = {
  'deutschland': 'deutschland', 'italien': 'italien', 'österreich': 'oesterreich',
  'niederlande': 'niederlande', 'dänemark': 'daenemark', 'frankreich': 'frankreich',
  'tschechien': 'tschechien', 'slowenien': 'slowenien', 'spanien': 'spanien',
  'portugal': 'portugal', 'griechenland': 'griechenland', 'zypern': 'zypern', 'malta': 'malta',
  'kroatien': 'kroatien', 'albanien': 'albanien', 'montenegro': 'montenegro', 'türkei': 'tuerkei',
  'island': 'island', 'norwegen': 'norwegen', 'finnland': 'finnland', 'schweden': 'schweden',
  'vereinigtes königreich': 'grossbritannien', 'großbritannien': 'grossbritannien',
  'ungarn': 'ungarn', 'ägypten': 'aegypten', 'marokko': 'marokko', 'tunesien': 'tunesien',
  'vereinigte arabische emirate': 'vereinigte-arabische-emirate', 'kap verde': 'kap-verde',
  'thailand': 'thailand', 'indonesien': 'indonesien', 'malediven': 'malediven',
  'mauritius': 'mauritius', 'japan': 'japan', 'vietnam': 'vietnam', 'sri lanka': 'sri-lanka',
  'mexiko': 'mexiko', 'costa rica': 'costa-rica', 'usa': 'usa', 'kanada': 'kanada',
  'südafrika': 'suedafrika', 'kenia': 'kenia', 'bulgarien': 'bulgarien', 'belgien': 'belgien',
  'dominikanische republik': 'dominikanische-republik', 'kuba': 'kuba',
};

/** Passende CHECK24-Pauschalreisen-Seite: erst Region, dann Land, sonst Startseite. */
export function check24PackageUrl(dest) {
  const base = 'https://urlaub.check24.de/';
  const slug = CHECK24_REGION_SLUG[String(dest?.catalogId ?? '')]
    ?? CHECK24_COUNTRY_SLUG[String(dest?.country ?? '').trim().toLowerCase()];
  return slug ? `${base}pauschalreisen/${slug}` : base;
}

export function buildAffiliateUrls(dest, { budget, season, duration, adults = 2, children = 0, childAge = null, isSingleParent = false }) {
  const apiBudget  = BUDGET_MAP[budget] ?? budget ?? 'mid';
  const { ci, co } = getDefaultDates({ season, duration });
  const searchCity = dest.skySearch || dest.destination;
  const iata       = (dest.iata || '').toUpperCase().trim();
  // Business nur bei „Luxus“ – „Komfort“ (bis 5.000 €) fliegt realistisch Economy
  const skyClass   = apiBudget === 'luxury' ? 'business' : 'economy';
  const BOOKING_ORDER = { low: 'price', mid: 'popularity', high: 'popularity', luxury: 'class', open: 'popularity' };

  // Child-age suffixes for providers that support the parameter
  const bookingAgeParam      = children > 0 && childAge !== null ? `&age=${childAge}` : '';
  const expediaChildAgeParam = children > 0 && childAge !== null ? `&child-ages=${childAge}` : '';
  const hcChildAgeParam      = children > 0 && childAge !== null ? `&age_1=${childAge}` : '';

  const encodedCity    = encodeURIComponent(searchCity);
  const encodedDestHC  = encodeURIComponent(dest.destination);
  const encodedDestExp = encodeURIComponent(`${dest.destination}, ${dest.country || ''}`);

  const trivagoUrl     = `https://www.trivago.de/?sQuery=${encodedCity}&aDateRange%5Barr%5D=${ci}&aDateRange%5Bdep%5D=${co}&adults=${adults}&children=${children}&iRoomType=7`;
  const bookingUrl     = `https://www.booking.com/searchresults.de.html?ss=${encodedCity}&checkin=${ci}&checkout=${co}&group_adults=${adults}&group_children=${children}&no_rooms=1${bookingAgeParam}&order=${BOOKING_ORDER[apiBudget] ?? 'popularity'}&lang=de`;
  // Ziele ohne Flughafen (Nordsee, Allgäu …) bekommen keinen Flug-Link
  const flightPossible = iata && (!Array.isArray(dest.reach) || dest.reach.includes('flug'));
  const skyUrl = flightPossible
    ? `https://www.skyscanner.de/fluge-nach/${iata}/?adults=${adults}&children=${children}&cabinclass=${skyClass}`
    : null;
  const gygUrl         = `https://www.getyourguide.de/s/?q=${encodeURIComponent(dest.destination)}&date_from=${ci}&date_to=${co}`;
  const check24Url     = check24PackageUrl(dest);
  const expediaUrl     = `https://www.expedia.de/Hotel-Search?destination=${encodedDestExp}&adults=${adults}&children=${children}&rooms=1&startDate=${ci}&endDate=${co}${expediaChildAgeParam}`;
  const holidaycheckUrl = `https://www.holidaycheck.de/hotel-search?countryId=0&terms=${encodedDestHC}&adults=${adults}&kids=${children}${hcChildAgeParam}`;

  // holidayParkUrls are only generated for single-parent funnel sessions.
  // Regular travel sessions always receive null here so FerienparkSection never renders.
  const holidayParkUrls = isSingleParent
    ? buildHolidayParkUrls(dest, { adults, children, childAge, ci, co })
    : null;

  return { trivagoUrl, bookingUrl, skyUrl, gygUrl, check24Url, expediaUrl, holidaycheckUrl, holidayParkUrls };
}
