// ─────────────────────────────────────────────────────────────────────────────
// „Erlebt-Siegel“: Wie war der Creator selbst dort?
// Gespeichert pro Beitrag in creator_submissions.experience (jsonb):
//   { visited: '2026-05', funding: 'self' | 'partly' | 'sponsored', party: 'solo' | 'couple' | 'family' | 'friends' | 'group', kids: 0–9 }
// Nutzbar im Browser und auf dem Server.
// ─────────────────────────────────────────────────────────────────────────────

export const FUNDING = {
  self:      'Selbst bezahlt',
  partly:    'Teilweise unterstützt',
  sponsored: 'Gesponserte Reise',
};

export const PARTY = {
  solo:    'Allein',
  couple:  'Zu zweit',
  family:  'Mit Familie',
  friends: 'Mit Freunden',
  group:   'In der Gruppe',
};

export const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/** Bereinigt die Eingabe; gibt null zurück, wenn nichts Sinnvolles drinsteht. */
export function normalizeExperience(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const visited = /^\d{4}-(0[1-9]|1[0-2])$/.test(String(raw.visited ?? '')) ? String(raw.visited) : null;
  const funding = FUNDING[raw.funding] ? raw.funding : null;
  const party = PARTY[raw.party] ? raw.party : null;
  const kidsNum = Number(raw.kids);
  const kids = party === 'family' && Number.isFinite(kidsNum) && kidsNum > 0 ? Math.min(9, Math.round(kidsNum)) : null;
  if (!visited && !funding && !party) return null;
  return { visited, funding, party, kids };
}

/** Vollständig = Reisezeit und Finanzierung angegeben (Pflicht beim Einreichen). */
export const experienceComplete = e => Boolean(e?.visited && e?.funding);

export function visitedLabel(visited) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(visited ?? ''));
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : '';
}

/** Kurzform für Karten, z. B. „Mai 2026“. */
export function visitedShort(visited) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(visited ?? ''));
  return m ? `${MONTHS[Number(m[2]) - 1].slice(0, 3)}${Number(m[2]) === 5 ? '' : '.'} ${m[1]}` : '';
}

/** Begleitung als Text, z. B. „Mit 2 Kindern“. */
export function partyLabel(e) {
  if (!e?.party) return '';
  if (e.party === 'family' && e.kids) return e.kids === 1 ? 'Mit 1 Kind' : `Mit ${e.kids} Kindern`;
  return PARTY[e.party] ?? '';
}

/** Monate seit dem Besuch (für „aktuell“-Hinweis). */
export function monthsSince(visited, now = new Date()) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(visited ?? ''));
  if (!m) return null;
  return (now.getFullYear() - Number(m[1])) * 12 + (now.getMonth() + 1 - Number(m[2]));
}
