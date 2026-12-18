// Änderungen an veröffentlichten Creator-Profilen: Der Creator bearbeitet sein
// Profil weiter, die Live-Seite bleibt aber unverändert, bis der Admin die
// Änderungen in pending_changes übernimmt.

export const PENDING_FIELD_LABELS = {
  display_name: 'Name', short_bio: 'Kurzbeschreibung', bio: 'Über mich', creator_type: 'Creator-Typ',
  topics: 'Themen', destinations: 'Lieblingsziele', travel_styles: 'Reisestile',
  social_links: 'Social Media', website_url: 'Website',
  gallery_images: 'Galerie', gallery_captions: 'Bildtexte', featured_tips: 'Reisetipps',
  cta_label: 'Button-Text', cta_url: 'Button-Link',
  profile_image_url: 'Profilbild', hero_image_url: 'Titelbild',
  packing_list: 'Packliste', travel_profile: 'Reisestil-Steckbrief',
};

/** Profil mit eingereichten Änderungen (für Formular und Vorschau). */
export function withPendingChanges(profile) {
  const p = profile?.pending_changes;
  if (!p || typeof p !== 'object' || Array.isArray(p)) return profile;
  return { ...profile, ...p };
}

/** Felder, die sich gegenüber der Live-Fassung wirklich ändern. */
export function changedPendingFields(profile) {
  const p = profile?.pending_changes;
  if (!p || typeof p !== 'object' || Array.isArray(p)) return [];
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  return Object.keys(p).filter(k => PENDING_FIELD_LABELS[k] && !same(p[k], profile[k]));
}

/** Fehlen die Spalten noch (SQL nicht ausgeführt)? */
export function isMissingPendingColumns(err) {
  return !!err && /pending_changes|pending_submitted_at/.test(String(err.message ?? err));
}
