// Hotel-Verlinkung im Fließtext von Blogartikeln.
//
// Im Text steht ein Hotel-Link so (wird im Admin per Dialog erzeugt):
//   [Serrano Palace](hotel:booking|Cala%20Ratjada%2C%20Mallorca|artikel|https%3A%2F%2Fwww.booking.com%2F…)
//   Anbieter | Ort | Bild (artikel = Titelbild des Artikels, sonst eines der ApeAround-Hotelbilder) | Hotel-Adresse
// Ort und Adresse sind kodiert, damit keine Leerzeichen, Klammern oder „|“ den Text stören.
//
// Diese Datei wird im Admin (Browser) und auf dem Server genutzt – keine Server-Importe.

// Anbieter, die im Text verlinkt werden dürfen.
// inlineEnabled: false → im Editor wählbar, auf der Website aber nur normaler Text,
// bis die Freigabe des Partners vorliegt.
export const HOTEL_LINK_PROVIDERS = {
  booking: {
    label: 'Booking.com',
    cta: 'Bei Booking.com ansehen',
    hosts: /(^|\.)booking\.com$/i,
    inlineEnabled: true,
  },
  check24: {
    label: 'CHECK24',
    cta: 'Bei CHECK24 ansehen',
    hosts: /(^|\.)check24\.(de|net)$/i,
    // Freigegeben: schriftliche Bestätigung von CHECK24 (Philipp Mazur, Affiliate-Support) vom 29.12.2026.
    inlineEnabled: true,
  },
};

// ApeAround-Hotelbilder (eigene Bilder, zeigen nicht das echte Hotel → „Beispielbild“)
export const APEAROUND_HOTEL_IMAGES = {
  'boutique-hotel': { label: 'Boutique-Hotel', src: '/images/hotels/boutique-hotel.webp' },
  'beach-resort':   { label: 'Strandresort',   src: '/images/hotels/beach-resort.webp' },
  'city-hotel':     { label: 'Stadthotel',     src: '/images/hotels/city-hotel.webp' },
  // 'family-hotel' fehlt noch: die bisherige Datei war eine Kopie des Wellnesshotel-Bildes
  'mountain-hotel': { label: 'Berghotel',      src: '/images/hotels/mountain-hotel.webp' },
  'romantic-hotel': { label: 'Romantikhotel',  src: '/images/hotels/romantic-hotel.webp' },
  'wellness-hotel': { label: 'Wellnesshotel',  src: '/images/hotels/wellness-hotel.webp' },
  'budget-hotel':   { label: 'Budget-Hotel',   src: '/images/hotels/budget-hotel.webp' },
};
export const DEFAULT_HOTEL_IMAGE = 'boutique-hotel';
export const ARTICLE_IMAGE = 'artikel';

/** Bildschlüssel → Bildadresse (unbekannte Schlüssel → Standardbild). */
export function hotelImageSrc(key) {
  return (APEAROUND_HOTEL_IMAGES[key] ?? APEAROUND_HOTEL_IMAGES[DEFAULT_HOTEL_IMAGE]).src;
}

// encodeURIComponent lässt ( ) ! * ' stehen – Klammern würden den Link beenden.
const enc = s => encodeURIComponent(String(s ?? '').trim()).replace(/[()!*']/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
const dec = s => { try { return decodeURIComponent(s ?? ''); } catch { return ''; } };

// [Text](hotel:anbieter|ort|bild|adresse)
export const HOTEL_TOKEN_RE = /\[([^\]\n]+)\]\(hotel:([a-z0-9]+)\|([^|()\s]*)\|([a-z-]+)\|([^|()\s]+)\)/g;

const normImage = k => (k === ARTICLE_IMAGE || APEAROUND_HOTEL_IMAGES[k] ? k : DEFAULT_HOTEL_IMAGE);

export function buildHotelToken({ text, provider, place, image, url }) {
  return `[${String(text).trim()}](hotel:${provider}|${enc(place)}|${normImage(image)}|${enc(url)})`;
}

export function parseHotelMatch(m) {
  return {
    text: m[1],
    provider: m[2],
    place: dec(m[3]),
    image: normImage(m[4]),
    url: dec(m[5]),
  };
}

/** Prüft die Hotel-Adresse für einen Anbieter. Liefert eine Fehlermeldung oder null. */
export function hotelUrlProblem(provider, url) {
  const p = HOTEL_LINK_PROVIDERS[provider];
  if (!p) return 'Bitte einen Anbieter wählen.';
  let u;
  try { u = new URL(String(url ?? '').trim()); } catch { return 'Bitte die vollständige Hotel-Adresse einfügen (beginnt mit https://).'; }
  if (u.protocol !== 'https:') return 'Die Adresse muss mit https:// beginnen.';
  if (!p.hosts.test(u.hostname)) return `Das ist keine Adresse von ${p.label}.`;
  return null;
}

/**
 * Adresse aufräumen: Bei Booking.com fremde Partner- und Sitzungsangaben (aid, label, sid …)
 * entfernen, damit die Buchung sicher unserer CJ-ID zugeordnet wird. CHECK24-Adressen
 * räumt die Weiterleitung /go/check24 selbst auf.
 */
export function cleanHotelUrl(provider, url) {
  const raw = String(url ?? '').trim();
  if (provider !== 'booking') return raw;
  try {
    const u = new URL(raw);
    return `${u.origin}${u.pathname}`;
  } catch {
    return raw;
  }
}

/** Link über die eigene Weiterleitung: Klick wird gezählt, der Server setzt die Partner-ID. */
export function hotelGoHref(provider, url) {
  return `/go/${provider}?url=${encodeURIComponent(cleanHotelUrl(provider, url))}`;
}

/** Hotel-Links zu reinem Text machen (z. B. für Vorschautexte, Lesezeit, strukturierte Daten). */
export function stripHotelLinks(text) {
  return String(text ?? '').replace(HOTEL_TOKEN_RE, '$1');
}

/**
 * Zerlegt einen Text in normale Textstücke und Hotel-Links.
 * @returns {Array<string | {hotel: object}>}
 */
export function splitHotelLinks(text) {
  const s = String(text ?? '');
  const out = [];
  let last = 0;
  HOTEL_TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = HOTEL_TOKEN_RE.exec(s)) !== null) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push({ hotel: parseHotelMatch(m) });
    last = HOTEL_TOKEN_RE.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Welche Anbieter dürfen auf der Website als Hotel-Kachel erscheinen? */
export function activeHotelProviders(earningProviders = []) {
  return Object.keys(HOTEL_LINK_PROVIDERS).filter(
    k => HOTEL_LINK_PROVIDERS[k].inlineEnabled && earningProviders.includes(k),
  );
}
