// ─────────────────────────────────────────────────────────────────────────────
// Eigene Partnerlinks von Creatorn (z. B. GetYourGuide, Booking.com über CJ).
// Werden auf der Beitragsseite als „Anzeige“ gezeigt, mit rel="sponsored".
// Gemeinsam für Server (Prüfung beim Speichern) und Browser (Formular).
// ─────────────────────────────────────────────────────────────────────────────

export const MAX_PARTNER_LINKS = 6;
export const MAX_LABEL = 70;

// Bekannte Anbieter für eine lesbare Anzeige („bei GetYourGuide“)
const KNOWN = [
  [/getyourguide\./i, 'GetYourGuide'],
  [/booking\.com$/i, 'Booking.com'],
  [/airbnb\./i, 'Airbnb'],
  [/viator\./i, 'Viator'],
  [/tiqets\./i, 'Tiqets'],
  [/expedia\./i, 'Expedia'],
  [/hotels\.com$/i, 'Hotels.com'],
  [/agoda\./i, 'Agoda'],
  [/holidaycheck\./i, 'HolidayCheck'],
  [/check24\./i, 'CHECK24'],
  [/amazon\.|amzn\.to$/i, 'Amazon'],
  [/klook\./i, 'Klook'],
  [/omio\./i, 'Omio'],
  [/flixbus\./i, 'FlixBus'],
  [/(^|\.)awin1\.com$/i, 'Partner (Awin)'],
  [/(^|\.)(anrdoezrs|dpbolvw|jdoqocy|kqzyfj|tkqlhce)\.net$/i, 'Partner (CJ)'],
];

/** Lesbarer Name des Anbieters aus der Adresse. */
export function partnerNameFromUrl(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, '');
    for (const [re, name] of KNOWN) if (re.test(host)) return name;
    return host;
  } catch {
    return '';
  }
}

function cleanUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s || s.length > 1500) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:') return null;
    // Eigene Seite oder unsere Weiterleitungen sind keine Creator-Partnerlinks
    if (/(^|\.)apearound\.de$/i.test(u.hostname)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * Prüft und bereinigt die Partnerlinks eines Beitrags.
 * Gibt nur gültige Einträge zurück ({ label, url }), höchstens MAX_PARTNER_LINKS.
 */
export function normalizePartnerLinks(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const url = cleanUrl(item.url);
    if (!url || seen.has(url)) continue;
    const label = String(item.label ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL)
      || `Angebot bei ${partnerNameFromUrl(url)}`;
    seen.add(url);
    out.push({ label, url });
    if (out.length >= MAX_PARTNER_LINKS) break;
  }
  return out;
}

/** Prüft eine einzelne Adresse für das Formular (true = in Ordnung). */
export const isValidPartnerUrl = raw => cleanUrl(raw) !== null;

/** Fehlt die Datenbank-Spalte noch? (SQL noch nicht ausgeführt) */
export function isMissingPartnerLinksColumn(error) {
  const msg = `${error?.message ?? ''} ${error?.details ?? ''} ${error?.hint ?? ''}`;
  return Boolean(error) && /partner_links/i.test(msg);
}
