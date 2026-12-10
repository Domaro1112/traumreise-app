// ─────────────────────────────────────────────────────────────────────────────
// Rechtstexte (Impressum, Datenschutz, AGB, Affiliate-Hinweis)
// Texte werden im Admin unter „Rechtstexte“ gepflegt. Format:
//
//   Text vor der ersten Überschrift  → Einleitung
//   ## Überschrift                   → neuer Abschnitt
//   ### Zwischenüberschrift          → Unterpunkt
//   - Punkt                          → Aufzählung
//   Leerzeile                        → neuer Absatz
//
// Platzhalter wie {{name}} oder {{email}} werden durch die Angaben aus
// lib/legal-config.js ersetzt. Zeilen mit einem leeren Platzhalter entfallen.
// ─────────────────────────────────────────────────────────────────────────────

export const LEGAL_PAGES = [
  { slug: 'impressum',         path: '/impressum',         title: 'Impressum' },
  { slug: 'datenschutz',       path: '/datenschutz',       title: 'Datenschutzerklärung' },
  { slug: 'agb',               path: '/agb',               title: 'Nutzungsbedingungen (AGB)' },
  { slug: 'affiliate-hinweis', path: '/affiliate-hinweis', title: 'Affiliate-Hinweis' },
  { slug: 'creator-bedingungen', path: '/creator-programm/bedingungen', title: 'Teilnahmebedingungen Creator-Programm' },
];

export const LEGAL_SLUGS = LEGAL_PAGES.map(p => p.slug);

export const PLACEHOLDERS = [
  { key: 'name',     label: 'Vollständiger Name' },
  { key: 'marke',    label: 'Marke (ApeAround)' },
  { key: 'strasse',  label: 'Straße und Hausnummer' },
  { key: 'plz',      label: 'Postleitzahl' },
  { key: 'ort',      label: 'Ort' },
  { key: 'land',     label: 'Land' },
  { key: 'anschrift', label: 'Komplette Anschrift (mehrzeilig)' },
  { key: 'email',    label: 'Kontakt-E-Mail' },
  { key: 'telefon',  label: 'Telefon (Zeile entfällt, wenn leer)' },
  { key: 'domain',   label: 'Domain' },
  { key: 'url',      label: 'Website-Adresse' },
];

export function placeholderValues(legal) {
  return {
    name: legal.ownerName ?? '',
    marke: legal.brand ?? '',
    strasse: legal.street ?? '',
    plz: legal.zip ?? '',
    ort: legal.city ?? '',
    land: legal.country ?? '',
    anschrift: [legal.ownerName, legal.brand, legal.street, `${legal.zip ?? ''} ${legal.city ?? ''}`.trim(), legal.country].filter(Boolean).join('\n'),
    email: legal.email ?? '',
    telefon: legal.phone ?? '',
    domain: legal.domain ?? '',
    url: legal.url ?? '',
  };
}

/** Ersetzt {{platzhalter}}. Zeilen, deren Platzhalter leer bleiben, werden entfernt. */
export function fillPlaceholders(text, legal) {
  const values = placeholderValues(legal);
  return String(text ?? '')
    .split('\n')
    .flatMap(line => {
      let empty = false;
      const out = line.replace(/\{\{\s*([a-zäöüß]+)\s*\}\}/gi, (m, key) => {
        const k = key.toLowerCase();
        if (!(k in values)) return m;
        if (!values[k]) empty = true;
        return values[k];
      });
      return empty ? [] : [out];
    })
    .join('\n');
}

/** Wandelt den Admin-Text in { intro, sections } für <LegalPage> um. */
export function parseLegalContent(text) {
  const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  const introParts = [];
  let current = null;
  let para = [];
  let list = null;

  const target = () => (current ? current.blocks : null);
  const flushPara = () => {
    if (!para.length) return;
    const t = para.join('\n').trim();
    para = [];
    if (!t) return;
    if (target()) target().push(t); else introParts.push(t);
  };
  const flushList = () => {
    if (!list) return;
    if (target()) target().push({ list }); else introParts.push(list.join('\n'));
    list = null;
  };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (/^##\s+/.test(line) && !/^###/.test(line)) {
      flushPara(); flushList();
      current = { heading: line.replace(/^##\s+/, '').trim(), blocks: [] };
      sections.push(current);
    } else if (/^###\s+/.test(line)) {
      flushPara(); flushList();
      const sub = line.replace(/^###\s+/, '').trim();
      if (!current) { current = { heading: '', blocks: [] }; sections.push(current); }
      current.blocks.push({ sub });
    } else if (/^\s*[-•]\s+/.test(line)) {
      flushPara();
      (list ??= []).push(line.replace(/^\s*[-•]\s+/, '').trim());
    } else if (!line.trim()) {
      flushPara(); flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara(); flushList();
  return { intro: introParts.join('\n\n'), sections };
}
