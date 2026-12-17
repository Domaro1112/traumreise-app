// ─────────────────────────────────────────────────────────────────────────────
// Bilder aus Supabase Storage über den eigenen Bild-Proxy (/img/…) ausliefern.
//
// Hochgeladene Bilder (Reiseziele, Blog, Creator, Ferienparks …) sind oft 2–3 MB
// groß. Ruft jeder Besucher sie direkt bei Supabase ab, ist das Datenvolumen im
// kostenlosen Tarif schnell aufgebraucht. Der Proxy verkleinert die Bilder einmal
// (WebP, passende Breite) und Vercel speichert das Ergebnis im CDN zwischen –
// Supabase wird danach kaum noch gefragt.
//
// Wichtig: Nur beim ANZEIGEN umschreiben (öffentliche Lesefunktionen), nie beim
// Speichern – in der Datenbank bleiben die normalen Supabase-Adressen.
// ─────────────────────────────────────────────────────────────────────────────

const BUCKET = 'destinations';

/** Erlaubte Breiten (Proxy rundet auf die nächstgrößere auf) */
export const IMG_WIDTHS = [480, 828, 1280, 1920];
export const IMG_DEFAULT_WIDTH = 1920;

function storagePrefix() {
  const base = String(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
  return base ? `${base}/storage/v1/object/public/${BUCKET}/` : null;
}

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let cachedRe = null;
let cachedFor = null;
function storageRe() {
  const prefix = storagePrefix();
  if (!prefix) return null;
  if (cachedFor !== prefix) {
    // Bilddateien im Bucket, optional mit ?v=… (Versionsnummer gegen den Cache)
    cachedRe = new RegExp(`${escapeRe(prefix)}([A-Za-z0-9._~%/-]+?\\.(?:jpe?g|png|webp))(\\?v=[A-Za-z0-9_-]+)?(?=$|[\\s"'()<>#\\]\\\\,])`, 'gi');
    cachedFor = prefix;
  }
  cachedRe.lastIndex = 0;
  return cachedRe;
}

function proxied(path, version, width) {
  const params = new URLSearchParams();
  if (width && width !== IMG_DEFAULT_WIDTH) params.set('w', String(width));
  if (version) params.set('v', version);
  const qs = params.toString();
  return `/img/${path}${qs ? `?${qs}` : ''}`;
}

/**
 * Eine Bild-Adresse umschreiben. Andere Adressen (eigene /images/…, Unsplash …)
 * bleiben unverändert.
 * @param {string} url
 * @param {number} [width]  gewünschte Breite (480, 828, 1280 oder 1920)
 */
export function cdnImage(url, width) {
  if (typeof url !== 'string') return url;
  const re = storageRe();
  if (!re) return url;
  return url.replace(re, (_m, path, v) => proxied(path, v ? v.slice(3) : null, width));
}

/**
 * Alle Supabase-Bildadressen in einem Datensatz umschreiben (auch in Texten,
 * z. B. Bilder im Blog-Inhalt). Gibt eine Kopie zurück.
 */
export function cdnDeep(value, width) {
  if (typeof value === 'string') return value.includes('/storage/v1/object/public/') ? cdnImage(value, width) : value;
  if (Array.isArray(value)) return value.map(v => cdnDeep(v, width));
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out = {};
    // Auch Schlüssel umschreiben (z. B. Bildtexte der Galerie: { "<bild-url>": "Text" })
    for (const [k, v] of Object.entries(value)) out[cdnDeep(k, width)] = cdnDeep(v, width);
    return out;
  }
  return value;
}
