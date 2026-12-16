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

/** Liest die Reiseziel-Nummer aus einem CHECK24-Link (oder einer reinen Zahl). */
export function check24RegionIdFrom(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  if (/^\d{1,9}$/.test(s)) return s;
  const m = s.match(/[?&#](?:c24pp_region_id|areaId|region_id)=(\d{1,9})\b/i);
  return m ? m[1] : null;
}

/** Link zum Pauschalreise-Vergleich auf check24.net mit eingetragenem Reiseziel. */
export function check24PackageUrl(regionId) {
  const id = check24RegionIdFrom(regionId);
  if (!id) return CHECK24_PACKAGE_BASE;
  return `${CHECK24_PACKAGE_BASE}?c24pp_region_id=${id}&c24pp_adult=2`;
}
