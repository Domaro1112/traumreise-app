// Teilt die ausführliche Bio wie auf der Profilseite: Der erste Satz wird groß
// als Aufmacher gezeigt, der Rest als normaler Text darunter.
export function splitBioLead(text) {
  const bio = String(text ?? '').trim();
  if (!bio) return { lead: '', rest: '' };
  const m = bio.match(/^(.{20,220}?[.!?])(\s+|$)/s);
  if (!m) return { lead: bio, rest: '' };
  return { lead: m[1], rest: bio.slice(m[0].length).trim() };
}
