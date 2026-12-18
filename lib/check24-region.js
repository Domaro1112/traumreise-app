// ─────────────────────────────────────────────────────────────────────────────
// CHECK24-Pauschalreisen mit vorausgefülltem Reiseziel
// check24.net kennt pro Reiseziel eine Nummer (c24pp_region_id, intern „areaId“),
// z. B. 546 = Mallorca. Mit dieser Nummer landet der Besucher direkt in den
// Ergebnissen für das Reiseziel; Zeitraum und Flughafen wählt CHECK24 selbst.
// Im Admin wird pro Reiseziel einfach die Adresse einer CHECK24-Suche eingefügt
// (Feld „CHECK24-Link“) – die Nummer wird hier herausgelesen. Gespeicherte Daten
// aus der kopierten Suche (Reisedatum usw.) werden bewusst nicht übernommen,
// damit der Link nicht veraltet.
// ─────────────────────────────────────────────────────────────────────────────

export const CHECK24_PACKAGE_BASE = 'https://www.check24.net/pauschalreisen-vergleich/';

// Länder wie die Türkei bestehen bei CHECK24 aus mehreren Regionen – dann steht
// eine Liste im Link (areaId=577,578,…). Die ganze Liste wird übernommen.
const ID_LIST = '(\\d{1,9}(?:(?:,|%2C)\\d{1,9}){0,60})';

// Städte (z. B. Trier in der Region „Mosel“) haben zusätzlich eine eigene Nummer.
// Sie wird als „Region@Stadt“ weitergegeben, z. B. „1179@16244“.
const CITY_RE = /[?&#](?:c24pp_city_id|cityId)=(\d{1,9})\b/i;

/**
 * Liest die Reiseziel-Nummer(n) aus einem CHECK24-Link (oder einer reinen Zahl/Liste).
 * Ergebnis: „546“, „577,578,…“ oder mit Stadt „1179@16244“.
 */
export function check24RegionIdFrom(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  if (/^\d{1,9}(,\d{1,9}){0,60}(@\d{1,9})?$/.test(s)) return s;
  for (const key of ['c24pp_region_id', 'areaId', 'region_id']) {
    const m = s.match(new RegExp(`[?&#]${key}=${ID_LIST}`, 'i'));
    if (m) {
      const region = m[1].replace(/%2C/gi, ',');
      const city = s.match(CITY_RE)?.[1];
      // Stadt nur zusammen mit genau einer Region (sonst ist unklar, wozu sie gehört)
      return city && !region.includes(',') ? `${region}@${city}` : region;
    }
  }
  return null;
}

/** Nur die Regionen (ohne Stadt), z. B. für Zählungen und Zusammenführungen. */
export const check24Regions = id => String(id ?? '').split('@')[0].split(',').filter(Boolean);

/** Link zum Pauschalreise-Vergleich auf check24.net mit eingetragenem Reiseziel. */
export function check24PackageUrl(regionId) {
  const id = check24RegionIdFrom(regionId);
  if (!id) return CHECK24_PACKAGE_BASE;
  const [region, city] = id.split('@');
  return `${CHECK24_PACKAGE_BASE}?c24pp_region_id=${region}${city ? `&c24pp_city_id=${city}` : ''}&c24pp_adult=2`;
}

// Ziele ohne eigene Reiseziel-Seite, die in Blogartikeln oft vorkommen.
// Nummern am 16.12.2026 über die CHECK24-Suche ermittelt.
// Weitere Orte am 18.12.2026 über die CHECK24-Zielsuche (urlaub.check24.de/autocompleter) ermittelt.
// „Region@Stadt“ = genau diese Stadt in der Region.
const KEYWORD_REGIONS = [
  { re: /\bnordsee\b/i, ids: ['867', '889'] },               // Nordseeküste und Inseln, Nordfriesland & Inseln
  { re: /\bostsee\b/i,  ids: ['869', '880', '883', '884'] }, // SH-Ostseeküste, Mecklenburg, Usedom, Rügen
  { re: /\bobernai\b/i,         ids: ['782@4925'] },          // Obernai, Elsass & Lothringen
  { re: /\belsass\b/i,          ids: ['782'] },               // Elsass & Lothringen
  { re: /\bcala ratjada\b/i,    ids: ['546@272'] },           // Cala Ratjada, Mallorca
  { re: /\bbali\b/i,            ids: ['755'] },               // Bali (Indonesien)
  { re: /\bgran canaria\b/i,    ids: ['551'] },
  { re: /\bside\b/i,            ids: ['586'] },               // Side & Alanya
  { re: /\bjordanien\b/i,       ids: ['808', '1005'] },
  { re: /\bmalediven\b/i,       ids: ['947', '1028', '1079'] },
  { re: /\bzell am see\b/i,     ids: ['857@4524'] },          // Zell am See, Salzburger Land
  { re: /\bhohe tauern\b/i,     ids: ['857'] },               // Salzburger Land
  { re: /\b(norddeich|norden)\b/i, ids: ['867'] },            // Nordseeküste und Inseln
  { re: /\bpanama\b/i,          ids: ['1081'] },
  { re: /\bprora\b/i,           ids: ['884'] },               // Insel Rügen
  { re: /\bsansibar\b/i,        ids: ['680'] },               // Tansania – Sansibar
  { re: /\bsantorin[i]?\b/i,    ids: ['1091'] },
  { re: /\bmykonos\b/i,         ids: ['604'] },
  { re: /\bzypern\b/i,          ids: ['759', '760', '988', '1064', '1167', '1168', '1169', '1170', '1171'] },
  { re: /\b(freudenberg|siegerland|siegen)\b/i, ids: ['868@22825'] }, // Siegen, Nordrhein-Westfalen
];

/**
 * Reiseziel-Nummern für einen freien Zieltext (z. B. „Nordsee & Ostsee“ aus einem
 * Blogartikel). Sucht bekannte Reiseziele (mit hinterlegtem CHECK24-Link) im Text
 * und ergänzt feste Regionen wie Nordsee/Ostsee. Gibt eine Liste oder null zurück.
 * @param {string} text
 * @param {{ name?: string, check24RegionId?: string|null }[]} destinations
 */
export function check24RegionIdsForText(text, destinations = []) {
  const t = String(text ?? '').trim();
  if (!t) return null;
  const ids = new Set();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const d of destinations) {
    if (!d?.name || !d?.check24RegionId) continue;
    if (new RegExp(`(^|[^\\p{L}])${esc(d.name)}([^\\p{L}]|$)`, 'iu').test(t)) {
      check24Regions(d.check24RegionId).forEach(id => ids.add(id));
    }
  }
  for (const k of KEYWORD_REGIONS) if (k.re.test(t)) k.ids.forEach(id => ids.add(id));
  if (!ids.size) return null;
  // Eine Stadt („Region@Stadt“) nur, wenn sie der einzige Treffer ist – sonst nur die Regionen
  const list = [...ids];
  if (list.length === 1) return list[0];
  return [...new Set(list.map(id => id.split('@')[0]))].join(',');
}
