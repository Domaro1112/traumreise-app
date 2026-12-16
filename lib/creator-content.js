// ─────────────────────────────────────────────────────────────────────────────
// Creator-Beiträge (Reiseguides, Reisetipps, Reiserouten): gemeinsame Helfer,
// die auf Server und im Browser funktionieren.
// ─────────────────────────────────────────────────────────────────────────────

export const CONTENT_META = {
  guide: { label: 'Reiseguide', plural: 'Reiseguides', path: 'reiseguides' },
  tip:   { label: 'Reisetipp',  plural: 'Reisetipps',  path: 'reisetipps' },
  route: { label: 'Reiseroute', plural: 'Reiserouten', path: 'reiserouten' },
};

export const contentHref = (type, slug) => `/${CONTENT_META[type]?.path ?? 'reiseguides'}/${slug}`;
export const contentLabel = type => CONTENT_META[type]?.label ?? 'Beitrag';

/** Initialen für Profilbilder-Ersatz („Travel Press“ → „TP“). */
export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'A';
}

/** Ungefähre Lesezeit eines Textes in Minuten (mind. 1). */
export function readingMinutes(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Erstes Bild eines Beitrags (Titelbild). */
export const coverOf = item => (Array.isArray(item?.images) ? item.images.find(Boolean) : null) ?? null;
