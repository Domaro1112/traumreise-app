// Eingaben für Hinweise an Creator prüfen (Admin)
export const NOTICE_TITLE_MAX = 120;
export const NOTICE_BODY_MAX = 1500;
export const NOTICE_AUDIENCES: Record<string, { label: string; short: string }> = {
  all:     { label: 'Alle Creator',                short: 'Alle' },
  partner: { label: 'Creator im Partnerprogramm',  short: 'Partnerprogramm' },
  awin:    { label: 'Creator mit eigener Awin-ID', short: 'Eigene Awin-ID' },
};
const AUDIENCES = Object.keys(NOTICE_AUDIENCES);

type Input = { title?: unknown; body?: unknown; audience?: unknown; ends_at?: unknown };

export function cleanNotice(input: Input, required: boolean): { value: Record<string, unknown> } | { error: string } {
  const value: Record<string, unknown> = {};
  if (required || 'title' in input) {
    const t = String(input.title ?? '').trim();
    if (!t) return { error: 'Bitte einen Titel eingeben.' };
    if (t.length > NOTICE_TITLE_MAX) return { error: `Der Titel darf höchstens ${NOTICE_TITLE_MAX} Zeichen haben.` };
    value.title = t;
  }
  if (required || 'body' in input) {
    const b = String(input.body ?? '').trim();
    if (!b) return { error: 'Bitte einen Text eingeben.' };
    if (b.length > NOTICE_BODY_MAX) return { error: `Der Text darf höchstens ${NOTICE_BODY_MAX} Zeichen haben.` };
    value.body = b;
  }
  if (required || 'audience' in input) {
    const a = String(input.audience ?? 'all');
    if (!AUDIENCES.includes(a)) return { error: 'Unbekannte Zielgruppe.' };
    value.audience = a;
  }
  if ('ends_at' in input) {
    const raw = String(input.ends_at ?? '').trim();
    if (!raw) value.ends_at = null;
    else {
      // Datum (JJJJ-MM-TT) gilt bis Tagesende deutscher Zeit
      const d = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T23:59:59+01:00`) : new Date(raw);
      if (Number.isNaN(d.getTime())) return { error: 'Das Enddatum ist ungültig.' };
      value.ends_at = d.toISOString();
    }
  }
  return { value };
}
