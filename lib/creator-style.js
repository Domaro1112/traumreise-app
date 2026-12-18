// ─────────────────────────────────────────────────────────────────────────────
// „Reise wie …“: Reisestil eines Creators in Reisefinder-Stimmungen übersetzen.
// Quelle: Reisestile, Themen, Creator-Art und Beitragsarten aus dem Profil.
// ─────────────────────────────────────────────────────────────────────────────

export const STYLE_MOODS = [
  { id: 'beach',     label: 'Strand',      re: /strand|meer|insel|beach|küste|kueste|baden|sonne/i },
  { id: 'nature',    label: 'Natur',       re: /natur|wander|berg|alpen|camping|zelt|outdoor|wald|see|nationalpark/i },
  { id: 'adventure', label: 'Abenteuer',   re: /abenteuer|backpack|roadtrip|vanlife|camper|wohnmobil|expedition|safari/i },
  { id: 'family',    label: 'Familie',     re: /famil|kind|baby|alleinerzieh/i },
  { id: 'culture',   label: 'Kultur',      re: /kultur|geschichte|museum|architektur|food|kulinar|essen|wein/i },
  { id: 'city',      label: 'Städtetrip',  re: /stadt|städte|staedte|city|metropole/i },
  { id: 'relax',     label: 'Entspannung', re: /slow|entspann|ruhe|erhol|chill/i },
  { id: 'active',    label: 'Aktivurlaub', re: /aktiv|sport|rad|bike|surf|tauch|ski|klettern|kajak/i },
  { id: 'wellness',  label: 'Wellness',    re: /wellness|spa|therme|yoga/i },
  { id: 'luxury',    label: 'Luxus',       re: /luxus|luxury|5[- ]sterne|resort/i },
  { id: 'romance',   label: 'Romantik',    re: /romant|paar|flitter|honeymoon/i },
  { id: 'party',     label: 'Party',       re: /party|nachtleben|festival/i },
];

/**
 * @returns {{ moods: string[], labels: string[], interests: string[], scores: {id:string,label:string,share:number}[] }} höchstens 3 Stimmungen;
 *   scores: bis zu 4 Stimmungen mit Anteil 0–100 (für den Steckbrief)
 */
export function creatorStyle(profile = {}, posts = []) {
  const parts = [
    ...(profile.travel_styles ?? []), ...(profile.topics ?? []),
    profile.creator_type, profile.short_bio,
    ...posts.map(p => [p.category, ...(Array.isArray(p.tags) ? p.tags : [])].join(' ')),
  ].filter(Boolean).map(String);
  const score = new Map();
  parts.forEach((txt, i) => {
    // Reisestile und Themen zählen mehr als Bio und Beiträge
    const w = i < (profile.travel_styles ?? []).length + (profile.topics ?? []).length ? 3 : 1;
    for (const m of STYLE_MOODS) if (m.re.test(txt)) score.set(m.id, (score.get(m.id) ?? 0) + w);
  });
  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]);
  let moods = ranked.map(([id]) => id).slice(0, 3);
  if (!moods.length) moods = ['relax', 'nature'];
  const labels = moods.map(id => STYLE_MOODS.find(m => m.id === id)?.label ?? id);
  const interests = [...(profile.travel_styles ?? []), ...(profile.topics ?? [])].filter(Boolean).map(String).slice(0, 10);
  // Anteile für die Balken: stärkste Stimmung = 100, die anderen im Verhältnis (mind. 25)
  const top = ranked[0]?.[1] ?? 1;
  const scores = ranked.slice(0, 4).map(([id, v]) => ({ id, label: STYLE_MOODS.find(m => m.id === id)?.label ?? id, share: Math.max(25, Math.round((v / top) * 100)) }));
  return { moods, labels, interests, scores };
}
