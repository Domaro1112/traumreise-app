// Bildtexte der Creator-Galerie: gespeichert als { "<bild-url>": "Text" }

export const MAX_GALLERY_CAPTION = 160;

/** Nur Texte zu vorhandenen Bildern, gekürzt und ohne leere Einträge. */
export function normalizeGalleryCaptions(raw, images) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const allowed = Array.isArray(images) ? new Set(images.map(String)) : null;
  const out = {};
  for (const [url, text] of Object.entries(raw)) {
    if (allowed && !allowed.has(url)) continue;
    const t = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_GALLERY_CAPTION);
    if (t) out[url] = t;
  }
  return out;
}

/** Bilder mit Text für die Anzeige. */
export function galleryItems(images, captions) {
  const caps = captions && typeof captions === 'object' && !Array.isArray(captions) ? captions : {};
  return (Array.isArray(images) ? images : []).filter(Boolean).map(src => ({ src, caption: typeof caps[src] === 'string' ? caps[src] : '' }));
}

/** Fehlt die Spalte noch (SQL nicht ausgeführt)? */
export function isMissingCaptionsColumn(err) {
  return !!err && /gallery_captions/.test(String(err.message ?? err));
}
