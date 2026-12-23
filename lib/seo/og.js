// ─────────────────────────────────────────────────────────────────────────────
// Vorschaubilder beim Teilen (Open Graph / X). Die Bilder liegen in
// public/og/<datei>.jpg (1200 × 630 px) und zeigen Logo, Titel und Hero-Motiv.
// withOg(metadata, 'schlüssel') ergänzt openGraph und twitter einer Seite.
// ─────────────────────────────────────────────────────────────────────────────

export const OG_DEFAULT = 'startseite';

const OG_ALT = {
  startseite:        'ApeAround – Finde deine Traumreise',
  reiseziele:        'Reiseziele entdecken mit ApeAround',
  reiseblog:         'ApeAround Reiseblog – Guides & Tipps',
  mietwagen:         'Mietwagen vergleichen mit ApeAround',
  campingurlaub:     'Campingurlaub mit ApeAround',
  motorradurlaub:    'Motorradurlaub planen mit ApeAround',
  inspiration:       'Reise-Inspiration von ApeAround',
  alleinerziehende:  'Urlaub für Alleinerziehende mit ApeAround',
  ferienparks:       'Ferienparks für Alleinerziehende im Vergleich',
  'so-funktionierts': 'So funktioniert ApeAround',
  'ueber-uns':       'Über ApeAround',
  reisefinder:       'Der ApeAround Reisefinder',
  traumreise:        'Meine Traumreise mit ApeAround',
  kontakt:           'Kontakt zu ApeAround',
  'partner-werden':  'Partner werden bei ApeAround',
  'creator-werden':  'Creator werden bei ApeAround',
  creator:           'Die Creator von ApeAround – echte Reisende, echte Tipps',
  reiseguide:        'Reiseguides auf ApeAround',
  'koffer-gepaeck':  'Koffer & Gepäck – ApeAround',
  'ferienpark-finder': 'Ferienparks in Deutschland, Holland & Belgien – ApeAround',
};

/** Open-Graph-Bildliste für einen Schlüssel aus OG_ALT. */
export function ogImages(key = OG_DEFAULT) {
  const k = OG_ALT[key] ? key : OG_DEFAULT;
  return [{ url: `/og/${k}.jpg`, width: 1200, height: 630, alt: OG_ALT[k] }];
}

/** Eigenes Bild (z. B. Artikel- oder Reiseziel-Bild) mit Ersatz, falls es fehlt. */
export function ogImagesFrom(rawUrl, alt, fallbackKey = OG_DEFAULT) {
  const url = rawUrl ? String(rawUrl).split('#')[0] : rawUrl; // Bildausschnitt-Angabe (#fd=…) gehört nicht in die Vorschau-URL
  const usable = url && !/unsplash\.com/i.test(url);
  if (!usable) return ogImages(fallbackKey);
  // Eigene Bilder über /vorschaubild verkleinern (1200 × 630 JPEG, meist < 200 KB),
  // denn WhatsApp zeigt große Vorschaubilder (mehrere MB) gar nicht an.
  if (isOwnImage(url)) {
    return [{ url: `/vorschaubild?src=${encodeURIComponent(url)}`, width: 1200, height: 630, type: 'image/jpeg', alt }];
  }
  return [{ url, alt }];
}

function isOwnImage(url) {
  if (url.startsWith('/')) return true;
  try {
    const host = new URL(url).hostname;
    const supa = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;
    return host === supa || host === 'apearound.de' || host === 'www.apearound.de';
  } catch {
    return false;
  }
}

/**
 * Meta-Beschreibung für Suchmaschinen: höchstens 160 Zeichen (Bing meldet längere als Fehler).
 * Zu lange Texte werden am Wortende gekürzt und mit „…“ beendet.
 */
export function metaDescription(text, max = 160) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!s) return undefined;
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  const base = space > max * 0.6 ? cut.slice(0, space) : cut;
  return `${base.replace(/[\s,;:–—-]+$/, '')}…`;
}

/** Ergänzt Seiten-Metadaten um openGraph- und twitter-Angaben mit Vorschaubild. */
export function withOg(metadata, key = OG_DEFAULT, images = ogImages(key)) {
  if (metadata.description) metadata = { ...metadata, description: metaDescription(metadata.description) };
  const og = metadata.openGraph ?? {};
  const title = og.title ?? metadata.title;
  const description = og.description ?? metadata.description;
  return {
    ...metadata,
    openGraph: {
      siteName: 'ApeAround',
      locale: 'de_DE',
      type: 'website',
      ...og,
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(metadata.twitter ?? {}),
      images: images.map(i => i.url),
    },
  };
}
