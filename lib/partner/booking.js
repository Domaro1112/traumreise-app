// ── Booking.com über CJ (Advertiser 4297289) ────────────────────────────────
// Deeplinks laufen über den Evergreen-Link (Link-ID 15734849) des CJ-Programms:
//   https://www.anrdoezrs.net/click-<PID>-15734849?url=<Booking-Zielseite>
// Regeln (CJ-Programmbedingungen Booking.com DACH):
// keine iframes, keine Gutscheine/Rabatte, keine Sub-Affiliates (Creator nicht beteiligen),
// keine Suchmaschinen-Werbung mit der Marke, kein CJ-Pixel. Links als „Anzeige“ kennzeichnen.

export const BOOKING_CJ_ADVERTISER = '4297289';
export const BOOKING_CJ_LINK = '15734849';

/** Booking.com-Hotelsuche für einen Ort (deutsche Seite, Euro). */
export function bookingSearchUrl(term) {
  const q = String(term ?? '').trim();
  if (!q) return 'https://www.booking.com/index.de.html?lang=de&selected_currency=EUR';
  return `https://www.booking.com/searchresults.de.html?ss=${encodeURIComponent(q)}&lang=de&selected_currency=EUR`;
}

/** Nur echte Booking.com-Seiten (https, booking.com) werden verlinkt. */
export function isBookingUrl(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === 'https:' && /(^|\.)booking\.com$/i.test(u.hostname);
  } catch {
    return false;
  }
}

/** CJ-Deeplink auf eine Booking.com-Seite (Hotelsuche oder einzelnes Hotel). */
export function bookingCjDeeplink(pid, targetUrl) {
  const id = String(pid ?? '').trim();
  if (!/^\d+$/.test(id) || !isBookingUrl(targetUrl)) return null;
  return `https://www.anrdoezrs.net/click-${id}-${BOOKING_CJ_LINK}?url=${encodeURIComponent(targetUrl)}`;
}

/** Eigener Weiterleitungs-Link (zählt den Klick, baut serverseitig den CJ-Link). */
export function bookingGoUrl(targetUrl) {
  return `/go/booking?url=${encodeURIComponent(targetUrl)}`;
}

/** Suchbegriff für ein Reiseziel: „Name, Land“, ohne Klammerzusätze. */
export function bookingTermFor(dest) {
  if (!dest) return '';
  const name = String(dest.name ?? '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const country = String(dest.country ?? '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  if (!name) return country;
  return country && !name.toLowerCase().includes(country.toLowerCase()) ? `${name}, ${country}` : name;
}
