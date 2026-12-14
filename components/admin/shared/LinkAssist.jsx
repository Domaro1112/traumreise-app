'use client';

// Verlinkungs-Hilfe für Admin-Textfelder:
// Text markieren → darunter erscheint eine Auswahl passender Reiseziele, Blogartikel
// und Seiten → antippen → der markierte Text wird zu [Text](/pfad).
// Funktioniert in normalen Textfeldern und in den JSON-Feldern des Blog-Editors.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link2, Link2Off, Search, X, MapPin, BookOpen, FileText } from 'lucide-react';

let cache = null;
let pending = null;
function loadTargets() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch('/api/admin/link-targets', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : { targets: [] }))
      .then(d => { cache = Array.isArray(d.targets) ? d.targets : []; return cache; })
      .catch(() => { pending = null; return []; });
  }
  return pending;
}

const norm = s => String(s || '')
  .toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9 ]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const STOP = new Set([
  'der', 'die', 'das', 'und', 'oder', 'in', 'im', 'am', 'an', 'auf', 'mit', 'fuer', 'von', 'vom', 'zu', 'zum', 'zur',
  'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'ist', 'sind', 'war', 'wird', 'werden',
  'es', 'sie', 'er', 'du', 'ich', 'wir', 'ihr', 'man', 'nicht', 'auch', 'als', 'wie', 'was', 'wann', 'wo', 'wer',
  'bei', 'aus', 'nach', 'ueber', 'unter', 'vor', 'so', 'sehr', 'mehr', 'beste', 'besten', 'ideale', 'tipps',
  'urlaub', 'reise', 'reisen',
]);

function score(target, words, phrase) {
  const t = norm(`${target.title} ${target.sub} ${target.path.replace(/[/-]/g, ' ')}`);
  if (!words.length) return 0;
  let s = 0;
  if (phrase && t.includes(phrase)) s += 10;
  for (const w of words) if (t.includes(w)) s += w.length > 3 ? 3 : 1;
  if (target.type === 'reiseziel' && norm(target.title) === phrase) s += 20;
  return s;
}

const TYPE = {
  reiseziel: { label: 'Reiseziel', icon: MapPin, color: '#0369A1', bg: '#F0F9FF' },
  blog:      { label: 'Blog',      icon: BookOpen, color: '#7C3AED', bg: '#F5F3FF' },
  seite:     { label: 'Seite',     icon: FileText, color: '#475569', bg: '#F1F5F9' },
};

// Liegt die Markierung in einem bestehenden Link? Dann Bereich des Links liefern.
function findLinkAround(value, start, end) {
  const re = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
  let m;
  while ((m = re.exec(value)) !== null) {
    const a = m.index, b = re.lastIndex;
    if (start >= a && end <= b) return { a, b, text: m[1], path: m[2] };
  }
  return null;
}

export function LinkableField({
  as = 'textarea', value, onChange, currentPath, style, rows, placeholder, jsonMode = false, ...rest
}) {
  const ref = useRef(null);
  const [sel, setSel] = useState(null);       // { start, end, text, link }
  const [query, setQuery] = useState('');
  const [targets, setTargets] = useState(cache || []);
  const [warn, setWarn] = useState('');

  useEffect(() => { loadTargets().then(setTargets); }, []);

  const readSelection = () => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? 0, end = el.selectionEnd ?? 0;
    const v = String(value ?? '');
    const link = findLinkAround(v, start, end);
    if (end > start || link) {
      const raw = v.slice(start, end);
      const text = raw.trim();
      // Leerzeichen am Rand der Markierung nicht mit verlinken
      const lead = raw.length - raw.trimStart().length;
      const trail = raw.length - raw.trimEnd().length;
      setSel({ start: start + lead, end: end - trail, text, link });
      setQuery(link && !text ? link.text : text);
      setWarn('');
    } else if (sel) {
      setSel(null);
    }
  };

  const words = useMemo(() => norm(query).split(' ').filter(w => w.length > 2 && !STOP.has(w)), [query]);
  const results = useMemo(() => {
    const phrase = norm(query);
    return targets
      .filter(t => t.path !== currentPath)
      .map(t => ({ t, s: score(t, words, phrase) }))
      .filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || a.t.title.localeCompare(b.t.title))
      .slice(0, 8)
      .map(x => x.t);
  }, [targets, words, query, currentPath]);

  const close = () => { setSel(null); setQuery(''); setWarn(''); };

  const apply = (path) => {
    if (!sel) return;
    const v = String(value ?? '');
    const text = sel.link && !sel.text ? sel.link.text : sel.text;
    if (!text) return;
    if (/["\\\n\[\]]/.test(text)) {
      setWarn(jsonMode
        ? 'Bitte nur Text innerhalb eines Absatzes markieren (ohne Anführungszeichen, Klammern oder Zeilenumbruch).'
        : 'Bitte nur normalen Text markieren (ohne Klammern oder Zeilenumbruch).');
      return;
    }
    const from = sel.link ? sel.link.a : sel.start;
    const to = sel.link ? sel.link.b : sel.end;
    const insert = `[${text}](${path})`;
    onChange(v.slice(0, from) + insert + v.slice(to));
    close();
    requestAnimationFrame(() => {
      const el = ref.current;
      if (el) { el.focus(); el.setSelectionRange(from + insert.length, from + insert.length); }
    });
  };

  const unlink = () => {
    if (!sel?.link) return;
    const v = String(value ?? '');
    onChange(v.slice(0, sel.link.a) + sel.link.text + v.slice(sel.link.b));
    close();
  };

  const Field = as;
  return (
    <div style={{ position: 'relative' }}>
      <Field
        ref={ref}
        value={value ?? ''}
        onChange={e => { onChange(e.target.value); if (sel) close(); }}
        onSelect={readSelection}
        onMouseUp={readSelection}
        onKeyUp={readSelection}
        onTouchEnd={() => setTimeout(readSelection, 0)}
        rows={rows}
        placeholder={placeholder}
        style={style}
        {...rest}
      />

      {sel && (
        <div className="la-panel" role="dialog" aria-label="Internen Link setzen">
          <style>{CSS}</style>
          <div className="la-head">
            <span className="la-title">
              <Link2 size={14} strokeWidth={2.4} aria-hidden="true" />
              {sel.link ? 'Link ändern' : 'Verlinken'}: „{(sel.text || sel.link?.text || '').slice(0, 60)}“
            </span>
            <button type="button" className="la-x" onClick={close} aria-label="Schließen"><X size={16} /></button>
          </div>
          {sel.link && (
            <div className="la-current">
              Aktuell: <code>{sel.link.path}</code>
              <button type="button" className="la-unlink" onClick={unlink}>
                <Link2Off size={13} strokeWidth={2.4} aria-hidden="true" /> Link entfernen
              </button>
            </div>
          )}
          <div className="la-search">
            <Search size={14} strokeWidth={2.2} aria-hidden="true" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Reiseziel, Artikel oder Seite suchen…"
              aria-label="Linkziel suchen"
            />
          </div>
          {warn && <p className="la-warn">{warn}</p>}
          <ul className="la-list">
            {results.map(t => {
              const T = TYPE[t.type] ?? TYPE.seite;
              const Icon = T.icon;
              return (
                <li key={t.path}>
                  <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => apply(t.path)}>
                    <span className="la-badge" style={{ color: T.color, background: T.bg }}>
                      <Icon size={12} strokeWidth={2.4} aria-hidden="true" />{T.label}
                    </span>
                    <span className="la-name">{t.title}{t.sub ? <small> · {t.sub}</small> : null}</span>
                    <span className="la-path">{t.path}</span>
                  </button>
                </li>
              );
            })}
            {!results.length && (
              <li className="la-empty">
                {targets.length ? 'Kein passendes Ziel gefunden – anderen Suchbegriff probieren.' : 'Ziele werden geladen…'}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

const CSS = `
.la-panel{margin-top:6px;border:1px solid #BAE6FD;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(15,23,42,.12);padding:10px;font-family:inherit}
.la-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.la-title{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#0F172A;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.la-title svg{color:#0369A1;flex-shrink:0}
.la-x{border:0;background:#F1F5F9;border-radius:8px;width:32px;height:32px;display:grid;place-items:center;cursor:pointer;color:#475569;flex-shrink:0}
.la-current{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:12.5px;color:#475569;margin-bottom:8px}
.la-current code{background:#F1F5F9;border-radius:6px;padding:2px 6px}
.la-unlink{display:inline-flex;align-items:center;gap:4px;border:1px solid #FECACA;background:#FEF2F2;color:#B91C1C;border-radius:8px;padding:5px 9px;font-size:12.5px;font-weight:600;cursor:pointer}
.la-search{display:flex;align-items:center;gap:8px;border:1px solid #E2E8F0;border-radius:10px;padding:0 10px;color:#64748B}
.la-search input{flex:1;border:0;outline:0;font-size:16px;padding:10px 0;background:transparent;min-width:0}
.la-warn{margin:8px 2px 0;font-size:12.5px;color:#B45309}
.la-list{list-style:none;margin:8px 0 0;padding:0;max-height:300px;overflow-y:auto;-webkit-overflow-scrolling:touch}
.la-list li button{width:100%;display:grid;grid-template-columns:auto 1fr;grid-template-areas:"badge name" "badge path";column-gap:10px;row-gap:1px;align-items:center;text-align:left;border:0;background:none;border-radius:10px;padding:9px 8px;min-height:48px;cursor:pointer;font:inherit}
.la-list li button:hover{background:#F0F9FF}
.la-badge{grid-area:badge;display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;border-radius:6px;padding:4px 7px;white-space:nowrap}
.la-name{grid-area:name;font-size:14px;font-weight:600;color:#0F172A;line-height:1.3}
.la-name small{font-weight:500;color:#64748B}
.la-path{grid-area:path;font-size:12px;color:#64748B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.la-empty{font-size:13px;color:#64748B;padding:10px 8px}
`;
