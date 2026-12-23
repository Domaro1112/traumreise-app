'use client';

// Verlinkungs-Hilfe für Admin-Textfelder:
// Text markieren → darunter erscheint eine Auswahl passender Reiseziele, Blogartikel
// und Seiten → antippen → der markierte Text wird zu [Text](/pfad).
// Funktioniert in normalen Textfeldern und in den JSON-Feldern des Blog-Editors.
// Mit hotelLinks: zweiter Reiter „Hotel verlinken“ → [Text](hotel:anbieter|ort|bild|adresse).

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link2, Link2Off, Search, X, MapPin, BookOpen, FileText, Building2, ExternalLink } from 'lucide-react';
import {
  HOTEL_LINK_PROVIDERS, APEAROUND_HOTEL_IMAGES, DEFAULT_HOTEL_IMAGE, ARTICLE_IMAGE, HOTEL_TOKEN_RE, buildHotelToken, parseHotelMatch, hotelUrlProblem, cleanHotelUrl,
} from '@/lib/hotel-links';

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
  // Hotel-Links
  const hr = new RegExp(HOTEL_TOKEN_RE.source, 'g');
  while ((m = hr.exec(value)) !== null) {
    const a = m.index, b = hr.lastIndex;
    if (start >= a && end <= b) {
      const hotel = parseHotelMatch(m);
      return { a, b, text: hotel.text, path: `Hotel bei ${HOTEL_LINK_PROVIDERS[hotel.provider]?.label ?? hotel.provider}`, hotel };
    }
  }
  return null;
}

// Suche beim Anbieter öffnen (nur zum Heraussuchen der Hotel-Adresse, kein Partnerlink)
function providerSearchUrl(provider, name, place) {
  const q = [name, place].map(x => String(x ?? '').trim()).filter(Boolean).join(' ');
  if (provider === 'check24') return 'https://hotel.check24.de/';
  return `https://www.booking.com/searchresults.de.html?ss=${encodeURIComponent(q)}&lang=de`;
}

const EMPTY_HOTEL = { provider: 'booking', url: '', place: '', image: DEFAULT_HOTEL_IMAGE };

export function LinkableField({
  as = 'textarea', value, onChange, currentPath, style, rows, placeholder, jsonMode = false, hotelLinks = false, articleImage = '', articlePlace = '', ...rest
}) {
  const ref = useRef(null);
  const [sel, setSel] = useState(null);       // { start, end, text, link }
  const [query, setQuery] = useState('');
  const [targets, setTargets] = useState(cache || []);
  const [warn, setWarn] = useState('');
  const fid = useId();
  const [tab, setTab] = useState('page');      // 'page' | 'hotel'
  // Ort aus dem Artikel (Reiseziel, Land) schon eintragen – kann geändert werden
  const emptyHotel = { ...EMPTY_HOTEL, place: articlePlace };
  const [hotel, setHotel] = useState(emptyHotel);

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
      if (hotelLinks && link?.hotel) {
        const { provider, url, place, image } = link.hotel;
        setTab('hotel');
        setHotel({ provider, url, place, image });
      } else {
        if (link) setTab('page');
        // Neuer Hotel-Link: Ort aus dem Artikel vorbelegen, solange noch nichts eingetragen ist
        setHotel(h => (h.url || h.place ? h : { ...h, place: articlePlace }));
      }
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

  const close = () => { setSel(null); setQuery(''); setWarn(''); setHotel(emptyHotel); };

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
    const insert = typeof path === 'string' ? `[${text}](${path})` : buildHotelToken({ ...path, text });
    onChange(v.slice(0, from) + insert + v.slice(to));
    close();
    requestAnimationFrame(() => {
      const el = ref.current;
      if (el) { el.focus(); el.setSelectionRange(from + insert.length, from + insert.length); }
    });
  };

  const applyHotel = () => {
    const problem = hotelUrlProblem(hotel.provider, hotel.url);
    if (problem) { setWarn(problem); return; }
    apply({ provider: hotel.provider, url: cleanHotelUrl(hotel.provider, hotel.url), place: hotel.place, image: hotel.image });
  };
  const setH = patch => { setHotel(h => ({ ...h, ...patch })); setWarn(''); };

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
          {hotelLinks && (
            <div className="la-tabs" role="tablist" aria-label="Art des Links">
              <button type="button" role="tab" aria-selected={tab === 'page'} onClick={() => { setTab('page'); setWarn(''); }}>
                <Link2 size={13} strokeWidth={2.4} aria-hidden="true" /> Seite verlinken
              </button>
              <button type="button" role="tab" aria-selected={tab === 'hotel'} onClick={() => { setTab('hotel'); setWarn(''); }}>
                <Building2 size={13} strokeWidth={2.4} aria-hidden="true" /> Hotel verlinken
              </button>
            </div>
          )}

          {hotelLinks && tab === 'hotel' ? (
            <div className="la-hotel">
              <label className="la-l" htmlFor={`${fid}-hp`}>Anbieter</label>
              <select id={`${fid}-hp`} value={hotel.provider} onChange={e => setH({ provider: e.target.value })}>
                {Object.entries(HOTEL_LINK_PROVIDERS).map(([k, p]) => (
                  <option key={k} value={k}>{p.label}{p.inlineEnabled ? '' : ' (erst nach Freigabe sichtbar)'}</option>
                ))}
              </select>
              {!HOTEL_LINK_PROVIDERS[hotel.provider]?.inlineEnabled && (
                <p className="la-info">Auf der Website erscheint vorerst nur der Hotelname als normaler Text. Die Kachel wird sichtbar, sobald dieser Anbieter freigeschaltet ist.</p>
              )}

              <div className="la-l-row">
                <label className="la-l" htmlFor={`${fid}-hu`}>Hotel-Adresse beim Anbieter</label>
                <a className="la-find" href={providerSearchUrl(hotel.provider, sel.text || sel.link?.text || '', hotel.place)} target="_blank" rel="noopener noreferrer">
                  Hotel bei {HOTEL_LINK_PROVIDERS[hotel.provider]?.label} suchen <ExternalLink size={12} strokeWidth={2.4} aria-hidden="true" />
                </a>
              </div>
              <p className="la-info" style={{ marginTop: 0, marginBottom: '6px' }}>
                Öffnet den Anbieter in einem neuen Tab. Dort das Hotel öffnen, die Adresse aus der Adresszeile kopieren und hier einfügen.
              </p>
              <input id={`${fid}-hu`} type="url" inputMode="url" value={hotel.url} onChange={e => setH({ url: e.target.value })}
                placeholder={hotel.provider === 'check24' ? 'https://hotel.check24.de/…' : 'https://www.booking.com/hotel/…'} />

              <label className="la-l" htmlFor={`${fid}-ho`}>Ort <span>– optional, z. B. Cala Ratjada, Mallorca</span></label>
              <input id={`${fid}-ho`} type="text" value={hotel.place} onChange={e => setH({ place: e.target.value })} />

              <span className="la-l" id={`${fid}-hil`}>Bild in der Kachel <span>– passend zum Hotel wählen</span></span>
              <div className="la-imgs" role="radiogroup" aria-labelledby={`${fid}-hil`}>
                <button type="button" role="radio" aria-checked={hotel.image === ARTICLE_IMAGE}
                  className={hotel.image === ARTICLE_IMAGE ? 'on' : ''} onClick={() => setH({ image: ARTICLE_IMAGE })}>
                  {articleImage
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={articleImage} alt="" />
                    : <span className="la-noimg">Noch kein Titelbild</span>}
                  <span className="la-cap">Titelbild des Artikels</span>
                </button>
                {Object.entries(APEAROUND_HOTEL_IMAGES).map(([k, im]) => (
                  <button key={k} type="button" role="radio" aria-checked={hotel.image === k}
                    className={hotel.image === k ? 'on' : ''} onClick={() => setH({ image: k })}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={im.src} alt="" loading="lazy" />
                    <span className="la-cap">{im.label}</span>
                  </button>
                ))}
              </div>
              <p className="la-info">Keine Hotelfotos von Booking.com oder CHECK24 verwenden. ApeAround-Bilder werden in der Kachel als „Beispielbild“ gekennzeichnet. Ohne Titelbild wird das Boutique-Hotel-Bild gezeigt.</p>

              {warn && <p className="la-warn">{warn}</p>}
              <button type="button" className="la-apply" onClick={applyHotel}>
                <Building2 size={14} strokeWidth={2.4} aria-hidden="true" /> Hotel übernehmen
              </button>
            </div>
          ) : (<>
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
          </>)}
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
.la-tabs{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}
.la-tabs button{display:inline-flex;align-items:center;gap:6px;border:1px solid #E2E8F0;background:#fff;color:#475569;border-radius:9px;padding:7px 11px;font-size:12.5px;font-weight:600;cursor:pointer;min-height:36px}
.la-tabs button[aria-selected="true"]{background:#0F172A;border-color:#0F172A;color:#fff}
.la-hotel{display:flex;flex-direction:column;align-items:stretch}
.la-l{display:block;font-size:12px;font-weight:600;color:#475569;margin:8px 0 4px}
.la-l span{font-weight:400;color:#94A3B8}
.la-l-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px}
.la-l-row .la-l{margin:0 0 4px}
.la-find{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:700;color:#0284C7;text-decoration:none;padding:4px 0}
.la-find:hover{text-decoration:underline}
.la-hotel select,.la-hotel input[type=url],.la-hotel input[type=text]{width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-radius:10px;padding:10px 12px;font-size:16px;font-family:inherit;background:#fff}
.la-imgs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.la-imgs button{position:relative;display:flex;flex-direction:column;border:2px solid #E2E8F0;border-radius:12px;padding:0;overflow:hidden;background:#F8FAFC;cursor:pointer;text-align:left;font:inherit}
.la-imgs button.on{border-color:#0EA5E9;box-shadow:0 0 0 3px rgba(14,165,233,.18)}
.la-imgs button:focus-visible{outline:2px solid #0369A1;outline-offset:2px}
.la-imgs img,.la-noimg{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;background:#E2E8F0}
.la-noimg{display:grid;place-items:center;font-size:11px;color:#64748B;text-align:center;padding:4px;box-sizing:border-box}
.la-cap{font-size:11.5px;font-weight:600;color:#334155;padding:5px 7px;line-height:1.25}
.la-imgs button.on .la-cap{color:#0369A1}
@media (min-width:700px){.la-imgs{grid-template-columns:repeat(5,minmax(0,1fr))}}
.la-info{margin:6px 2px 0;font-size:12px;line-height:1.5;color:#64748B}
.la-apply{align-self:flex-start;margin-top:12px;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:10px;background:#0EA5E9;color:#fff;font-size:13.5px;font-weight:700;padding:10px 14px;cursor:pointer;min-height:42px}
@media (max-width:600px){.la-apply{align-self:stretch;justify-content:center}}
`;
