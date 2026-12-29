// ── GetYourGuide über CJ (Advertiser 5566445, „GetYourGuide INT“) ───────────
// Deeplinks laufen über den Textlink „DE Get Your Guide Homepage“ (Link-ID 15084036):
//   https://www.anrdoezrs.net/click-<PID>-15084036?url=<GetYourGuide-Zielseite>
// Regeln (CJ-Programmbedingungen GetYourGuide, Stand Dez. 2026):
// - Keine Suchmaschinen-Werbung (SEM) – weder auf die Marke noch mit direkten Links.
//   Verstoß = Verlust aller Einnahmen und Sperre.
// - Bildrechte bleiben bei GetYourGuide: keine Bilder von der GetYourGuide-Seite übernehmen.
// - Gutscheine nur aus dem Programm; keine Provision auf Gift Cards; keine Browser-Extensions.
// - Sub-Affiliates nur nach Einzelfreigabe jeder Website → Creator vorerst nicht beteiligen.
// - Marke oder Schreibfehler davon nicht in Domains. Links als „Anzeige“ kennzeichnen.

export const GYG_CJ_ADVERTISER = '5566445';
export const GYG_CJ_LINK = '15084036';

/** GetYourGuide-Suche für einen Ort (deutsche Seite). */
export function gygSearchUrl(term) {
  const q = String(term ?? '').trim();
  if (!q) return 'https://www.getyourguide.de/';
  return `https://www.getyourguide.de/s/?q=${encodeURIComponent(q)}`;
}

/** Nur echte GetYourGuide-Seiten (https, getyourguide.de/.com) werden verlinkt. */
export function isGygUrl(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === 'https:' && /(^|\.)getyourguide\.(de|com)$/i.test(u.hostname);
  } catch {
    return false;
  }
}

/**
 * Fremde Partner- und Kampagnenangaben aus kopierten Adressen entfernen
 * (z. B. partner_id aus dem direkten GetYourGuide-Programm), damit die Buchung
 * sicher unserem CJ-Link zugeordnet wird. Suchangaben (q, date_from …) bleiben.
 */
export function cleanGygUrl(url) {
  try {
    const u = new URL(String(url));
    for (const k of [...u.searchParams.keys()]) {
      if (/^(partner_id|cmp|utm_[a-z]+|cjevent|psrc|mkt_[a-z]+)$/i.test(k)) u.searchParams.delete(k);
    }
    return u.toString();
  } catch {
    return String(url ?? '');
  }
}

/** CJ-Deeplink auf eine GetYourGuide-Seite (Suche, Ort oder einzelne Tour). */
export function gygCjDeeplink(pid, targetUrl) {
  const id = String(pid ?? '').trim();
  if (!/^\d+$/.test(id) || !isGygUrl(targetUrl)) return null;
  return `https://www.anrdoezrs.net/click-${id}-${GYG_CJ_LINK}?url=${encodeURIComponent(cleanGygUrl(targetUrl))}`;
}
