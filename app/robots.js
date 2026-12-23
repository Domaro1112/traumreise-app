import { SITE_URL } from '@/lib/site-config';

// Suchmaschinen und KI-Suchen dürfen die öffentlichen Seiten lesen.
// Gesperrt bleiben nur interne Bereiche. Persönliche Seiten (Reisefinder-Ergebnisse,
// Packlisten, Creator-Links) tragen selbst ein „noindex“ und dürfen deshalb gelesen werden,
// damit die Suchmaschine dieses „noindex“ auch sieht.
const PRIVATE_PATHS = ['/admin', '/api/', '/go/', '/access', '/wartung'];

export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    // Keine „Host:“-Zeile: die kennt nur Yandex, Bing meldet sie als Fehler.
  };
}
