// ─────────────────────────────────────────────────────────────────────────────
// Zusatzbereiche im Creator-Profil:
//   • „Das packt … ein“: Packliste aus den Produkten von /koffer-gepaeck
//   • Reisestil-Steckbrief: Budget, Tempo, mit wem, Unterkunft
//   • „Passt zu dir“: Vergleich mit den Angaben eines Besuchers (nur im Browser)
// ─────────────────────────────────────────────────────────────────────────────

export const PACKING_MAX = 8;
export const PACKING_NOTE_MAX = 120;

export const TRAVEL_PROFILE_FIELDS = {
  budget: {
    label: 'Budget', multi: false,
    options: [
      { id: 'sparsam',  label: 'Sparsam',  icon: '€' },
      { id: 'mittel',   label: 'Mittel',   icon: '€€' },
      { id: 'gehoben',  label: 'Gehoben',  icon: '€€€' },
    ],
  },
  pace: {
    label: 'Reisetempo', multi: false,
    options: [
      { id: 'entspannt',  label: 'Entspannt' },
      { id: 'ausgewogen', label: 'Ausgewogen' },
      { id: 'aktiv',      label: 'Aktiv & viel sehen' },
    ],
  },
  party: {
    label: 'Unterwegs meist', multi: false,
    options: [
      { id: 'allein',   label: 'Allein' },
      { id: 'paar',     label: 'Zu zweit' },
      { id: 'familie',  label: 'Mit Familie' },
      { id: 'freunde',  label: 'Mit Freunden' },
      { id: 'hund',     label: 'Mit Hund' },
    ],
  },
  stay: {
    label: 'Übernachtet gern', multi: true, max: 3,
    options: [
      { id: 'camping',       label: 'Camping / Zelt' },
      { id: 'wohnmobil',     label: 'Wohnmobil / Van' },
      { id: 'ferienwohnung', label: 'Ferienwohnung' },
      { id: 'ferienpark',    label: 'Ferienpark' },
      { id: 'hotel',         label: 'Hotel' },
      { id: 'resort',        label: 'All-inclusive-Resort' },
    ],
  },
};

const ids = key => TRAVEL_PROFILE_FIELDS[key].options.map(o => o.id);
export const optionLabel = (key, id) => TRAVEL_PROFILE_FIELDS[key]?.options.find(o => o.id === id)?.label ?? null;

/** Steckbrief bereinigen: nur bekannte Werte. */
export function normalizeTravelProfile(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const out = {};
  for (const key of ['budget', 'pace', 'party']) {
    if (ids(key).includes(r[key])) out[key] = r[key];
  }
  if (Array.isArray(r.stay)) {
    const stay = [...new Set(r.stay.filter(s => ids('stay').includes(s)))].slice(0, TRAVEL_PROFILE_FIELDS.stay.max);
    if (stay.length) out.stay = stay;
  }
  return out;
}

export const hasTravelProfile = p => Object.keys(normalizeTravelProfile(p)).length > 0;

/** Packliste bereinigen: Produkt-IDs (UUID), kurze Begründung, keine Doppelten. */
export function normalizePackingList(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const it of raw) {
    const id = typeof it?.product_id === 'string' && /^[0-9a-f-]{36}$/i.test(it.product_id) ? it.product_id : null;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const note = String(it.note ?? '').replace(/\s+/g, ' ').trim().slice(0, PACKING_NOTE_MAX);
    out.push(note ? { product_id: id, note } : { product_id: id });
    if (out.length >= PACKING_MAX) break;
  }
  return out;
}

/** Fehlen die neuen Spalten noch (SQL nicht ausgeführt)? */
export const isMissingExtrasColumn = err => !!err && /packing_list|travel_profile/.test(String(err.message ?? err));

// ── Passt zu dir ─────────────────────────────────────────────────────────────
// Besucher wählt Stimmungen (wie im Reisefinder), Budget und mit wem er reist.
// Gespeichert wird nur im eigenen Browser (localStorage), nie auf dem Server.
export const MATCH_STORAGE_KEY = 'ape_reisestil_v1';

const BUDGET_ORDER = ['sparsam', 'mittel', 'gehoben'];

/**
 * @param creator { moods: string[] (Reihenfolge = Gewicht), travel: Steckbrief }
 * @param visitor { moods: string[], budget?: string, party?: string }
 * @returns Zahl 0–100 oder null, wenn der Besucher nichts gewählt hat
 */
export function matchPercent(creator, visitor) {
  const vm = Array.isArray(visitor?.moods) ? visitor.moods : [];
  if (!vm.length) return null;
  const cm = Array.isArray(creator?.moods) ? creator.moods : [];
  // Stimmungen (70 %): gewichtet nach Rang beim Creator
  const w = [1, 0.8, 0.6];
  let hit = 0;
  for (const m of vm) {
    const i = cm.indexOf(m);
    if (i >= 0) hit += w[i] ?? 0.5;
  }
  const moodScore = Math.min(1, hit / Math.min(vm.length, 2));
  // Budget (15 %): gleich = voll, eine Stufe daneben = halb
  const travel = creator?.travel ?? {};
  let budgetScore = 0.6;
  if (visitor.budget && travel.budget) {
    const d = Math.abs(BUDGET_ORDER.indexOf(visitor.budget) - BUDGET_ORDER.indexOf(travel.budget));
    budgetScore = d === 0 ? 1 : d === 1 ? 0.5 : 0;
  }
  // Mit wem (15 %)
  let partyScore = 0.6;
  if (visitor.party && travel.party) partyScore = visitor.party === travel.party ? 1 : 0.3;
  const raw = 0.7 * moodScore + 0.15 * budgetScore + 0.15 * partyScore;
  // Spanne 35–98 %: niemand ist „0 %“ oder „100 %“ passend
  return Math.round(35 + raw * 63);
}

export function readVisitorStyle() {
  try {
    const v = JSON.parse(localStorage.getItem(MATCH_STORAGE_KEY) || 'null');
    return v && Array.isArray(v.moods) ? v : null;
  } catch { return null; }
}
export function saveVisitorStyle(v) {
  try {
    if (v) localStorage.setItem(MATCH_STORAGE_KEY, JSON.stringify(v));
    else localStorage.removeItem(MATCH_STORAGE_KEY);
    window.dispatchEvent(new Event('ape-reisestil'));
  } catch { /* privater Modus */ }
}
