// ─────────────────────────────────────────────────────────────────────────────
// FeWo-direkt (CJ, Advertiser 2691623, Expedia Group) – Ferienhaus-Hinweis
// auf der Reisefinder-Ergebnisseite.
//
// Regeln aus den Expedia-Programmbedingungen (Stand 12/2026), bitte beim Ändern beachten:
// • Links unverändert lassen (8.1): Es werden nur die Textlinks aus dem CJ-Export
//   verwendet (click-<PID>-<Link-ID>), ohne Zusatzparameter und ohne Kürzer.
// • Direkter CJ-Link statt /go/, bis CJ die eigene Weiterleitung schriftlich erlaubt.
// • Kein Tracking-Pixel (<img …/image-…>) einbinden: Das wäre ein Aufruf bei CJ
//   ohne Klick und ohne Einwilligung.
// • Keine Marke in Seitentitel oder Meta-Tags (5.1.7), keine Logos (5.1.9),
//   keine Pop-ups/Layer (5.1.4), keine Preise oder Gutscheine.
// • Nicht im Newsletter oder in E-Mails verwenden (5.1.22), bis CJ das erlaubt.
// • Creator werden nicht beteiligt (3.2.11, 5.1.27) – keine /go/-Zuordnung.
//
// Link-IDs aus dem CJ-Export „Links & Produkte“ (21.12.2026). Neue Einträge nur aus
// einem aktuellen Export übernehmen, keine IDs raten.
// ─────────────────────────────────────────────────────────────────────────────

export const FEWO_HOME_LINK = '12653796'; // „Homepage“

// Katalog-ID → CJ-Link-ID (nur eindeutig passende Ziele)
const FEWO_LINKS = {
  ostsee: '13185010',
  allgaeu: '13951698',
  schwarzwald: '13951693',
  berlin: '13180866',
  bodensee: '13141794',
  tirol: '14543513',
  gardasee: '13951697',
  suedtirol: '13951694',
  sardinien: '13951694',
  rom: '13951694',
  toskana: '13951694',
  apulien: '13951694',
  amalfikueste: '13951694',
  sizilien: '13980934',
  mallorca: '13184987',
  ibiza: '13573943',
  fuerteventura: '13141787',
  teneriffa: '13573931',
  'gran-canaria': '13573931',
  lanzarote: '13573931',
  'costa-brava': '13141757',
  barcelona: '13573935',
  andalusien: '13573935',
  valencia: '13573935',
  algarve: '13573924',
  lissabon: '13573924',
  porto: '13573924',
  madeira: '13573924',
  azoren: '13573924',
  kreta: '13573939',
  rhodos: '13573939',
  santorini: '13573939',
  korfu: '13573939',
  kos: '13573939',
  paris: '13573933',
  london: '13573916',
  'cote-azur': '13185005',
  provence: '13185005',
  bretagne: '13185006',
  'berner-oberland': '13951635',
  marrakesch: '13980923',
  kapstadt: '13980935',
  bali: '13951690',
  florida: '15094953',
  'usa-westkueste': '15094955',
};

// Ziele, bei denen ein Ferienhaus kaum passt (Pauschal-/Hotelinseln, Rundreisen)
const NO_FEWO = new Set(['malediven', 'hurghada', 'dubai', 'kenia', 'lappland', 'japan', 'vietnam']);

// Themen-Links (ebenfalls aus dem CJ-Export)
export const FEWO_THEME_LINKS = {
  familie: '13573948', // „Familienurlaub“
};

const PID_RX = /^\d{5,10}$/;

/** Unveränderter CJ-Textlink (click-<PID>-<Link-ID>), oder null bei ungültiger PID. */
export function fewoDirektUrl(pid, linkId = FEWO_HOME_LINK) {
  const p = String(pid ?? '').trim();
  if (!PID_RX.test(p) || !/^\d+$/.test(String(linkId))) return null;
  return `https://www.anrdoezrs.net/click-${p}-${linkId}`;
}

/**
 * CJ-Link für ein Ergebnis-Ziel, oder null.
 * @param {{ catalogId?: string }} dest
 * @param {string} pid  CJ-Website-ID (PID) aus dem Admin
 */
export function fewoDirektUrlFor(dest, pid) {
  const id = String(dest?.catalogId ?? '');
  if (NO_FEWO.has(id)) return null;
  return fewoDirektUrl(pid, FEWO_LINKS[id] ?? FEWO_HOME_LINK);
}

const keyOf = s => String(s ?? '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * CJ-Link für eine Reiseziel-Seite aus dem Admin (Abgleich über Slug oder Namen
 * mit den Katalog-IDs; sonst FeWo-direkt-Startseite). Null bei Fernzielen ohne Ferienhaus-Bezug.
 * @param {{ slug?: string, name?: string }} page
 */
export function fewoDirektUrlForPage(page, pid) {
  const keys = [keyOf(page?.slug), keyOf(page?.name)].filter(Boolean);
  if (keys.some(k => NO_FEWO.has(k))) return null;
  const hit = keys.find(k => FEWO_LINKS[k]);
  return fewoDirektUrl(pid, hit ? FEWO_LINKS[hit] : FEWO_HOME_LINK);
}
