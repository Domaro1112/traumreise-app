// Ideen & Feedback von Creatorn – gemeinsame Konstanten (Browser + Server)

export const FEEDBACK_KINDS = [
  { key: 'idea',        label: 'Idee',          noun: 'Idee' },
  { key: 'improvement', label: 'Verbesserung',  noun: 'Verbesserung' },
  { key: 'problem',     label: 'Problem',       noun: 'Problemmeldung' },
  { key: 'praise',      label: 'Lob',           noun: 'Nachricht' },
];

export const FEEDBACK_STATUS = {
  new:      { label: 'Eingegangen',  color: '#0369A1', bg: '#E0F2FE' },
  seen:     { label: 'Gelesen',      color: '#475569', bg: '#F1F5F9' },
  planned:  { label: 'Geplant',      color: '#7C3AED', bg: '#F5F3FF' },
  done:     { label: 'Umgesetzt',    color: '#047857', bg: '#ECFDF5' },
  declined: { label: 'Nicht geplant', color: '#B45309', bg: '#FFFBEB' },
};

export const FEEDBACK_MAX = 2000;
export const FEEDBACK_MIN = 10;
export const FEEDBACK_MAX_PER_DAY = 10;
export const SCREENSHOT_MAX_BYTES = 6 * 1024 * 1024;

export const kindOf = key => FEEDBACK_KINDS.find(k => k.key === key) ?? FEEDBACK_KINDS[0];

export function validateFeedback({ kind, message }) {
  if (!FEEDBACK_KINDS.some(k => k.key === kind)) return 'Bitte wähle aus, worum es geht.';
  const m = String(message ?? '').trim();
  if (m.length < FEEDBACK_MIN) return `Bitte beschreib es in mindestens ${FEEDBACK_MIN} Zeichen.`;
  if (m.length > FEEDBACK_MAX) return `Bitte fass dich etwas kürzer (höchstens ${FEEDBACK_MAX} Zeichen).`;
  return '';
}
