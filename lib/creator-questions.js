// ─────────────────────────────────────────────────────────────────────────────
// „Frag …“: Besucher stellen Creatorn Fragen. Gemeinsame Regeln für Formular,
// API, Creator-Bereich und Admin.
// Ablauf: new (gestellt) → answered (Creator hat geantwortet) → published (von dir
// freigegeben). rejected = von dir abgelehnt, dismissed = vom Creator übersprungen.
// ─────────────────────────────────────────────────────────────────────────────

export const QUESTION_MIN = 10;
export const QUESTION_MAX = 300;
export const NAME_MAX = 40;
export const ANSWER_MIN = 10;
export const ANSWER_MAX = 1500;
/** Höchstens so viele offene Fragen je Creator – schützt vor Fluten */
export const MAX_OPEN_PER_CREATOR = 40;
/** Höchstens so viele Fragen je Gerät und Stunde */
export const MAX_PER_HOUR = 3;

export const QUESTION_STATUS = {
  new:       { label: 'Neu',               tone: 'sky' },
  answered:  { label: 'Wird geprüft',      tone: 'amber' },
  published: { label: 'Online',            tone: 'green' },
  rejected:  { label: 'Nicht freigegeben', tone: 'red' },
  dismissed: { label: 'Übersprungen',      tone: 'gray' },
};

const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(de|com|net|org|ru|io|shop|xyz|info)\b)/i;
const MAIL_RE = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE_RE = /(\+|00)\d[\d\s/-]{7,}|\b0\d{3,}[\s/-]?\d{4,}/;

const clean = v => String(v ?? '').replace(/\s+/g, ' ').trim();

/** Prüft eine Besucherfrage. Gibt { error } oder { question, name } zurück. */
export function validateQuestion({ question, name }) {
  const q = clean(question);
  const n = clean(name).slice(0, NAME_MAX);
  if (q.length < QUESTION_MIN) return { error: `Bitte schreib deine Frage etwas ausführlicher (mindestens ${QUESTION_MIN} Zeichen).` };
  if (q.length > QUESTION_MAX) return { error: `Bitte fass dich kürzer (höchstens ${QUESTION_MAX} Zeichen).` };
  if (MAIL_RE.test(q) || PHONE_RE.test(q)) return { error: 'Bitte keine E-Mail-Adressen oder Telefonnummern in die Frage schreiben – sie wird öffentlich gezeigt.' };
  if (LINK_RE.test(q) || LINK_RE.test(n)) return { error: 'Bitte keine Links oder Webadressen in die Frage schreiben.' };
  if (/(.)\1{7,}/.test(q)) return { error: 'Die Frage sieht nicht nach einer echten Frage aus.' };
  return { question: q, name: n || null };
}

/** Prüft eine Antwort des Creators. */
export function validateAnswer(answer) {
  const a = String(answer ?? '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (a.length < ANSWER_MIN) return { error: `Bitte antworte mit mindestens ${ANSWER_MIN} Zeichen.` };
  if (a.length > ANSWER_MAX) return { error: `Die Antwort ist zu lang (höchstens ${ANSWER_MAX} Zeichen).` };
  return { answer: a };
}

/** Vorname eines Creators für „Frag Lisa“ */
export const askLabel = displayName => `Frag ${String(displayName ?? '').trim().split(/\s+/)[0] || 'den Creator'}`;
