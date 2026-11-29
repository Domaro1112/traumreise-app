// Bildausschnitt (Fokuspunkt) eines Bildes – direkt in der Bild-Adresse gespeichert:
//   https://…/hero.jpg?v=abc#fd=40,30&fm=55,20
//   fd = Computer, fm = Handy (jeweils x,y in Prozent)
// Der Teil nach „#“ wird vom Browser beim Laden ignoriert, das Bild selbst bleibt unverändert.
// So braucht es keine zusätzliche Spalte in der Datenbank.

const DEFAULT = '50% 50%';
const clamp = v => Math.max(0, Math.min(100, Math.round(Number(v))));

function parsePair(v) {
  const m = /^(\d{1,3}),(\d{1,3})$/.exec(v || '');
  return m ? `${clamp(m[1])}% ${clamp(m[2])}%` : null;
}
function toPair(f) {
  const m = /^(\d{1,3})% (\d{1,3})%$/.exec(f || '');
  return m ? `${clamp(m[1])},${clamp(m[2])}` : null;
}

/** Zerlegt eine Bild-Adresse in Bild und Ausschnitt. */
export function splitFocus(url) {
  const raw = String(url ?? '');
  const i = raw.indexOf('#');
  if (i < 0) return { src: raw, desktop: DEFAULT, mobile: DEFAULT, hasFocus: false };
  const src = raw.slice(0, i);
  const params = new URLSearchParams(raw.slice(i + 1));
  const desktop = parsePair(params.get('fd')) || DEFAULT;
  const mobile = parsePair(params.get('fm')) || desktop;
  return { src, desktop, mobile, hasFocus: !!(params.get('fd') || params.get('fm')) };
}

/** Setzt den Ausschnitt in die Bild-Adresse (Standard „Mitte“ wird weggelassen). */
export function joinFocus(src, desktop, mobile) {
  const base = String(src ?? '').split('#')[0];
  if (!base) return base;
  const d = toPair(desktop) || '50,50';
  const m = toPair(mobile) || d;
  if (d === '50,50' && m === '50,50') return base;
  return m === d ? `${base}#fd=${d}` : `${base}#fd=${d}&fm=${m}`;
}

/** CSS-Variablen für die Klassen .hero-focus-img / .hero-focus-bg (globals.css). */
export function focusVars(url) {
  const { desktop, mobile } = splitFocus(url);
  return { '--focus-d': desktop, '--focus-m': mobile };
}
