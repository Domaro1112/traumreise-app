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

/** Liest die Reiseziel-Nummer(n) aus einem CHECK24-Link (oder einer reinen Zahl/Liste). */
export function check24RegionIdFrom(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  if (/^\d{1,9}(,\d{1,9}){0,60}$/.test(s)) return s;
  for (const key of ['c24pp_region_id', 'areaId', 'region_id']) {
    const m = s.match(new RegExp(`[?&#]${key}=${ID_LIST}`, 'i'));
    if (m) return m[1].replace(/%2C/gi, ',');
  }
  return null;
}

/** Link zum Pauschalreise-Vergleich auf check24.net mit eingetragenem Reiseziel. */
export function check24PackageUrl(regionId) {
  const id = check24RegionIdFrom(regionId);
  if (!id) return CHECK24_PACKAGE_BASE;
  return `${CHECK24_PACKAGE_BASE}?c24pp_region_id=${id}&c24pp_adult=2`;
}

// Ziele ohne eigene Reiseziel-Seite, die in Blogartikeln oft vorkommen.
// Nummern am 16.12.2026 über die CHECK24-Suche ermittelt.
const KEYWORD_REGIONS = [
  { re: /\bnordsee\b/i, ids: ['867', '889'] },               // Nordseeküste und Inseln, Nordfriesland & Inseln
  { re: /\bostsee\b/i,  ids: ['869', '880', '883', '884'] }, // SH-Ostseeküste, Mecklenburg, Usedom, Rügen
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
      String(d.check24RegionId).split(',').forEach(id => ids.add(id));
    }
  }
  for (const k of KEYWORD_REGIONS) if (k.re.test(t)) k.ids.forEach(id => ids.add(id));
  return ids.size ? [...ids].join(',') : null;
}
