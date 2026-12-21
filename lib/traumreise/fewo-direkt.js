// ─────────────────────────────────────────────────────────────────────────────
// FeWo-direkt (CJ, Advertiser 2691623, Expedia Group) – Ferienhaus-Hinweise
// (Reisefinder-Ergebnis, Reiseziel-Seiten, Ferienparks, Alleinerziehende).
//
// Regeln aus den Expedia-Programmbedingungen (Stand 12/2026), bitte beim Ändern beachten:
// • Links nur in der Form, die CJ für dieses Programm bereitstellt (8.1/8.2):
//   – Deeplink über den Programm-Link „DEEPLINK GENERATOR“ (Link-ID 10950920,
//     „Link-Text und Target-URL manuell eingeben“): click-<PID>-10950920?url=<Zielseite>
//   – Startseite über den Programm-Link „Homepage“ (Link-ID 12653796).
//   Keine weiteren Parameter, keine Kürzer.
// • Direkter CJ-Link statt /go/, bis CJ die eigene Weiterleitung schriftlich erlaubt.
// • Kein Tracking-Pixel (<img …/image-…>) einbinden: Das wäre ein Aufruf bei CJ
//   ohne Klick und ohne Einwilligung.
// • Keine Marke in Seitentitel oder Meta-Tags (5.1.7), keine Logos (5.1.9),
//   keine Pop-ups/Layer (5.1.4), keine Preise oder Gutscheine.
// • Nicht im Newsletter oder in E-Mails verwenden (5.1.22), bis CJ das erlaubt.
// • Creator werden nicht beteiligt (3.2.11, 5.1.27) – keine /go/-Zuordnung.
//
// Zielseite ist die FeWo-direkt-Suche mit dem Ortsnamen (geprüft 21.12.2026:
// fewo-direkt.de/search?destination=Kreta%2C%20Griechenland zeigt direkt Ergebnisse).
// Die alten Regionen-Textlinks aus dem CJ-Export führten teils nur auf die Startseite.
// ─────────────────────────────────────────────────────────────────────────────

export const FEWO_HOME_LINK = '12653796';  // „Homepage“
const FEWO_DEEPLINK_AID = '10950920';      // „DEEPLINK GENERATOR“
const FEWO_SEARCH = 'https://www.fewo-direkt.de/search?destination=';

// Suchbegriff je Katalog-ID, wo der Anzeigename nicht direkt passt
const SEARCH_TERMS = {
  ostsee: 'Ostsee, Deutschland',
  daenemark: 'Nordjütland, Dänemark',
  slowenien: 'Bled, Slowenien',
  azoren: 'Azoren, Portugal',
  andalusien: 'Andalusien, Spanien',
  kroatien: 'Dalmatien, Kroatien',
  albanien: 'Albanien',
  montenegro: 'Kotor, Montenegro',
  antalya: 'Antalya, Türkei',
  norwegen: 'Norwegen',
  schottland: 'Schottland, Vereinigtes Königreich',
  kapverden: 'Kap Verde',
  thailand: 'Thailand',
  yucatan: 'Yucatán, Mexiko',
  kanada: 'Kanada',
  kapstadt: 'Kapstadt, Südafrika',
  'berner-oberland': 'Interlaken, Schweiz',
  'tuerkische-aegaeis': 'Bodrum, Türkei',
  porto: 'Porto, Portugal',
  smaland: 'Småland, Schweden',
  masuren: 'Masuren, Polen',
  faeroer: 'Färöer',
  'usa-westkueste': 'Kalifornien, USA',
  'australien-ostkueste': 'Queensland, Australien',
  'new-york': 'New York, USA',
};

// Ziele, bei denen ein Ferienhaus kaum passt (Pauschal-/Hotelinseln, Rundreisen)
const NO_FEWO = new Set(['malediven', 'hurghada', 'dubai', 'kenia', 'lappland', 'japan', 'vietnam']);

const PID_RX = /^\d{5,10}$/;

/** Startseiten-Link (Programm-Link „Homepage“), oder null bei ungültiger PID. */
export function fewoDirektUrl(pid) {
  const p = String(pid ?? '').trim();
  return PID_RX.test(p) ? `https://www.anrdoezrs.net/click-${p}-${FEWO_HOME_LINK}` : null;
}

/** Deeplink auf die FeWo-direkt-Suche für einen Ort, oder null bei ungültiger PID. */
export function fewoDirektSearchUrl(pid, term) {
  const p = String(pid ?? '').trim();
  const t = String(term ?? '').trim();
  if (!PID_RX.test(p)) return null;
  if (!t) return fewoDirektUrl(p);
  const target = FEWO_SEARCH + encodeURIComponent(t);
  return `https://www.anrdoezrs.net/click-${p}-${FEWO_DEEPLINK_AID}?url=${encodeURIComponent(target)}`;
}

const keyOf = s => String(s ?? '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** „Mallorca“ + „Spanien“ → „Mallorca, Spanien“ (Klammerzusätze entfernt) */
function termFrom(name, country) {
  const n = String(name ?? '').replace(/\s*\([^)]*\)/g, '').trim();
  const c = String(country ?? '').replace(/\s*\([^)]*\)/g, '').trim();
  if (!n) return c;
  return c && keyOf(c) !== keyOf(n) ? `${n}, ${c}` : n;
}

/**
 * CJ-Link für ein Reisefinder-Ziel, oder null.
 * @param {{ catalogId?: string, destination?: string, country?: string }} dest
 * @param {string} pid  CJ-Website-ID (PID) aus dem Admin
 */
export function fewoDirektUrlFor(dest, pid) {
  const id = String(dest?.catalogId ?? '');
  if (NO_FEWO.has(id)) return null;
  return fewoDirektSearchUrl(pid, SEARCH_TERMS[id] ?? termFrom(dest?.destination, dest?.country));
}

/**
 * CJ-Link für eine Reiseziel-Seite aus dem Admin. Null bei Fernzielen ohne Ferienhaus-Bezug.
 * @param {{ slug?: string, name?: string, country?: string }} page
 */
export function fewoDirektUrlForPage(page, pid) {
  const keys = [keyOf(page?.slug), keyOf(page?.name)].filter(Boolean);
  if (keys.some(k => NO_FEWO.has(k))) return null;
  const hit = keys.find(k => SEARCH_TERMS[k]);
  return fewoDirektSearchUrl(pid, hit ? SEARCH_TERMS[hit] : termFrom(page?.name, page?.country));
}
