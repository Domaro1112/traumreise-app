'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ParkScene from '@/components/ferienparks/ParkScene';
import {
  PARK_FEATURES, PARK_COUNTRIES, START_CITIES, FINDER_WHO, FINDER_WISHES, FINDER_DRIVE,
  featureLabel, countryLabel, providerById, scorePark, driveEstimate, parkBookingHref,
} from '@/lib/ferienparks-config';
import { projectPoint, mapViewFor } from '@/lib/ferienparks-map';

const SAVE_KEY = 'apearound.ferienparks.merkliste';
const START_KEY = 'apearound.ferienparks.start';
const MAX_COMPARE = 3;

const readLS = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const writeLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privater Modus */ } };

// ── Symbole ────────────────────────────────────────────────────────────────
const ICON_PATHS = {
  badeparadies: <><path d="M4 18c2 0 2-1.5 4-1.5S10 18 12 18s2-1.5 4-1.5S18 18 20 18" /><path d="M7 14V6a2 2 0 0 1 4 0" /><path d="M11 9c3 0 6 2 6 5" /></>,
  hallenbad: <><path d="M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2.5-1.5 4.5-1.5S19 17 21 17" /><path d="M8 13V5M16 13V5M8 8h8M8 11h8" /></>,
  meer: <><path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" /><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" /><circle cx="17" cy="6" r="2.5" /></>,
  see: <><ellipse cx="12" cy="16" rx="9" ry="3.5" /><path d="M7 12 10 6l3 5 2-3 3 4" /></>,
  natur: <><path d="M12 3 6 13h12Z" /><path d="M12 8 7 17h10Z" /><path d="M12 17v4" /></>,
  berge: <><path d="m3 19 6-11 4 6 2-3 6 8Z" /><path d="m9 8 1.5 3" /></>,
  winter: <><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" /><path d="m9 4 3 2 3-2M9 20l3-2 3 2" /></>,
  wellness: <><path d="M12 21c-4 0-7-2.5-7-6 0-3 3-5 4-9 1 2 2 3 3 3 0-2 1-4 2-5 2 3 5 6 5 11 0 3.5-3 6-7 6Z" /></>,
  kinderclub: <><circle cx="12" cy="7" r="3" /><path d="M6 21v-3a6 6 0 0 1 12 0v3" /><path d="M9 14l-3-3M15 14l3-3" /></>,
  hund: <><path d="M10 5 8 3 5 5l1 4M14 5l2-2 3 2-1 4" /><path d="M6 9c0 6 2 10 6 10s6-4 6-10c0-2-3-4-6-4S6 7 6 9Z" /><circle cx="10" cy="12" r=".8" fill="currentColor" /><circle cx="14" cy="12" r=".8" fill="currentColor" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3H3Z" /><circle cx="7.5" cy="16" r="1.5" /><circle cx="16.5" cy="16" r="1.5" /></>,
  compare: <><rect x="3" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="7" height="16" rx="1.5" /></>,
  locate: <><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /><circle cx="12" cy="12" r="8" /></>,
  share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.3 10.8 7.4-4.4M8.3 13.2l7.4 4.4" /></>,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />,
  map: <><path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2Z" /><path d="M9 4v14M15 6v14" /></>,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
};
function Icon({ name, size = 18, className, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

function MatchRing({ percent }) {
  const r = 20, c = 2 * Math.PI * r;
  return (
    <span className="fp-ring" aria-label={`${percent} Prozent passend`}>
      <svg viewBox="0 0 48 48" width="52" height="52"><circle cx="24" cy="24" r={r} stroke="#E2E8F0" strokeWidth="5" fill="none" />
        <circle cx="24" cy="24" r={r} stroke="url(#fpRingGrad)" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} transform="rotate(-90 24 24)" />
        <defs><linearGradient id="fpRingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0EA5E9" /><stop offset="1" stopColor="#22C55E" /></linearGradient></defs>
      </svg>
      <b>{percent}%</b>
    </span>
  );
}

function Chip({ on, onClick, children, icon, title }) {
  return (
    <button type="button" className={`fp-chip${on ? ' is-on' : ''}`} aria-pressed={on} onClick={onClick} title={title}>
      {icon && <Icon name={icon} size={16} />}<span>{children}</span>
    </button>
  );
}

function Portal({ children }) {
  const [el, setEl] = useState(null);
  useEffect(() => { setEl(document.body); }, []);
  return el ? createPortal(children, el) : null;
}

// ── Karte (Grundkarte kommt fertig vom Server) ─────────────────────────────
function ParkMap({ parks, mapBase, activeSlug, onSelect, from, savedSet, compareSet, onShowInList }) {
  const active = parks.find(p => p.slug === activeSlug);
  // Ausschnitt passt sich den gezeigten Parks an (z. B. Italien oder Spanien) – Pins bleiben gleich groß
  const view = useMemo(() => mapViewFor(parks), [parks]);
  const k = view.k;
  const ap = active ? projectPoint(active.lat, active.lng) : null;
  const fp = from ? projectPoint(from.lat, from.lng) : null;
  const fromInside = fp && fp.x > view.x && fp.x < view.x + view.w && fp.y > view.y && fp.y < view.y + view.h;
  const rel = pt => ({ x: (pt.x - view.x) / view.w, y: (pt.y - view.y) / view.h });
  return (
    <div className="fp-map">
      <div className="fp-map-stage">
      <svg viewBox={view.viewBox} className="fp-map-svg" role="group" aria-label="Karte der Ferienparks">
        <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="#DBEAFE" />
        {mapBase}
        {fromInside && active && <line x1={fp.x} y1={fp.y} x2={ap.x} y2={ap.y} stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" className="fp-map-route" />}
        {fromInside && <g transform={`translate(${fp.x} ${fp.y}) scale(${k})`} className="fp-map-home"><circle r="13" fill="#0EA5E9" opacity="0.18" /><circle r="7" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" /></g>}
        {parks.map(p => {
          const pt = projectPoint(p.lat, p.lng);
          const prov = providerById(p.provider);
          const isActive = p.slug === activeSlug;
          return (
            <g key={p.slug} transform={`translate(${pt.x} ${pt.y}) scale(${k})`} className={`fp-pin${isActive ? ' is-active' : ''}`}
              role="button" tabIndex={0} aria-label={`${p.name} auf der Karte`}
              onClick={() => onSelect(p.slug)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p.slug); } }}>
              <circle r="16" fill="transparent" />
              {isActive && <circle r="17" fill={prov.color} opacity="0.2" className="fp-pin-pulse" />}
              <path d="M0 0c-5.5-7-9-11.4-9-15.5a9 9 0 0 1 18 0C9-11.4 5.5-7 0 0Z" fill={prov.color} stroke="#FFFFFF" strokeWidth="2" transform={isActive ? 'scale(1.35)' : undefined} />
              <circle cy={isActive ? -21 : -15.5} r="3.3" fill="#FFFFFF" />
              {(savedSet.has(p.slug) || compareSet.has(p.slug)) && <circle cx="8" cy={isActive ? -30 : -23} r="4.5" fill={savedSet.has(p.slug) ? '#F43F5E' : '#0EA5E9'} stroke="#FFFFFF" strokeWidth="1.5" />}
            </g>
          );
        })}
      </svg>
      {active && (
        <div className={`fp-map-card${rel(ap).y < 0.38 ? ' is-below' : ''}`} style={{ left: `${Math.min(76, Math.max(24, rel(ap).x * 100))}%`, top: `${rel(ap).y * 100}%` }}>
          <strong>{active.name}</strong>
          <span>{[active.place, countryLabel(active.country)].filter(Boolean).join(' · ')}</span>
          {from && <span className="fp-map-drive"><Icon name="car" size={14} /> {driveEstimate(from, active).label}</span>}
          <button type="button" onClick={onShowInList}>Zum Park in der Liste ↓</button>
        </div>
      )}
      </div>
      <div className="fp-map-legend">
        {[...new Set(parks.map(p => p.provider))].map(id => { const pr = providerById(id); return <span key={id}><i style={{ background: pr.color }} />{pr.name}</span>; })}
        {fromInside && <span><i style={{ background: '#0EA5E9', borderRadius: '50%' }} />Dein Start</span>}
      </div>
    </div>
  );
}

// ── Park-Karte in der Liste ────────────────────────────────────────────────
function ParkCard({ park, from, match, saved, compared, compareFull, onSave, onCompare, onLocate, active }) {
  const prov = providerById(park.provider);
  const drive = from ? driveEstimate(from, park) : null;
  const feats = (park.features ?? []).filter(f => PARK_FEATURES.some(x => x.id === f));
  const country = PARK_COUNTRIES.find(c => c.id === park.country);
  return (
    <article id={`park-${park.slug}`} className={`fp-card${active ? ' is-active' : ''}`}>
      <div className="fp-card-img">
        {park.image_url ? <img src={park.image_url} alt={park.name} loading="lazy" /> : <ParkScene features={park.features} seed={park.slug} className="fp-scene" />}
        <span className="fp-card-prov" style={{ background: prov.color }}>{prov.name}</span>
        {park.badge && <span className="fp-card-badge">{park.badge}</span>}
        {park.image_url && park.image_is_example !== false && <span className="fp-card-example">Beispielbild</span>}
        <button type="button" className={`fp-heart${saved ? ' is-on' : ''}`} aria-pressed={saved} aria-label={saved ? 'Von der Merkliste nehmen' : 'Auf die Merkliste'} onClick={onSave}>
          <Icon name="heart" size={20} />
        </button>
        {match && <span className="fp-card-match">{match.percent}% passend</span>}
      </div>
      <div className="fp-card-body">
        <h3>{park.name}</h3>
        <p className="fp-card-loc">
          <button type="button" onClick={onLocate} className="fp-card-locbtn" aria-label={`${park.name} auf der Karte zeigen`}><Icon name="pin" size={15} /></button>
          {[park.place, park.region].filter(Boolean).join(', ')} · {country?.flag} {country?.label}
        </p>
        {drive && <p className="fp-card-drive"><Icon name="car" size={15} /> {drive.label} <small>ab {from.name}</small></p>}
        {park.summary && <p className="fp-card-text">{park.summary}</p>}
        {match?.reasons?.length > 0 && <p className="fp-card-why"><Icon name="check" size={15} /> Passt wegen: {match.reasons.join(', ')}</p>}
        {feats.length > 0 && (
          <ul className="fp-feats" aria-label="Ausstattung">
            {feats.slice(0, 6).map(f => <li key={f} title={PARK_FEATURES.find(x => x.id === f)?.hint}><Icon name={f} size={15} />{PARK_FEATURES.find(x => x.id === f)?.short}</li>)}
          </ul>
        )}
        {park.highlights?.length > 0 && (
          <ul className="fp-highs">{park.highlights.slice(0, 3).map(h => <li key={h}>{h}</li>)}</ul>
        )}
        <div className="fp-card-actions">
          <a href={parkBookingHref(park)} target="_blank" rel="sponsored nofollow noopener" className="fp-btn fp-btn-primary">Preise ansehen*</a>
          <button type="button" className={`fp-btn fp-btn-ghost${compared ? ' is-on' : ''}`} aria-pressed={compared} disabled={!compared && compareFull} onClick={onCompare}>
            <Icon name={compared ? 'check' : 'compare'} size={16} /> {compared ? 'Im Vergleich' : 'Vergleichen'}
          </button>
        </div>
        <p className="fp-card-note">* Weiter zu {prov.name === 'Andere Anbieter' ? 'einem Buchungsportal' : prov.name} · ggf. Partnerlink</p>
      </div>
    </article>
  );
}

// ── Vergleich ──────────────────────────────────────────────────────────────
function CompareModal({ parks, from, onClose, onRemove }) {
  const [copied, setCopied] = useState(false);
  const [onlyDiff, setOnlyDiff] = useState(false);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  const share = async () => {
    const url = `${location.origin}/ferienparks?vergleich=${parks.map(p => p.slug).join(',')}#parks`;
    try {
      if (navigator.share) { await navigator.share({ title: 'Ferienpark-Vergleich auf ApeAround', url }); return; }
      await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2200);
    } catch { /* abgebrochen */ }
  };
  const rows = onlyDiff
    ? PARK_FEATURES.filter(f => { const v = parks.map(p => !!p.features?.includes(f.id)); return v.some(Boolean) && !v.every(Boolean); })
    : PARK_FEATURES;
  return (
    <Portal>
      <div className="fp-modal" role="dialog" aria-modal="true" aria-label="Ferienparks vergleichen" onClick={onClose}>
        <div className="fp-modal-box" onClick={e => e.stopPropagation()}>
          <div className="fp-modal-head">
            <div><p className="fp-eyebrow">Vergleich</p><h2>{parks.length} Ferienparks nebeneinander</h2></div>
            <div className="fp-modal-tools">
              <button type="button" className="fp-btn fp-btn-ghost" onClick={share}><Icon name="share" size={16} /> {copied ? 'Link kopiert' : 'Teilen'}</button>
              <button type="button" className="fp-iconbtn" aria-label="Schließen" onClick={onClose}><Icon name="x" size={18} /></button>
            </div>
          </div>
          <label className="fp-cmp-toggle">
            <input type="checkbox" checked={onlyDiff} onChange={e => setOnlyDiff(e.target.checked)} />
            <span>Nur Unterschiede zeigen</span>
          </label>
          <div className="fp-cmp-scroll">
            <table className="fp-cmp" style={{ '--cols': parks.length }}>
              <thead>
                <tr><th scope="col"><span className="fp-sr">Merkmal</span></th>
                  {parks.map(p => (
                    <th key={p.slug} scope="col">
                      <div className="fp-cmp-img">{p.image_url ? <img src={p.image_url} alt={p.name || ''} /> : <ParkScene features={p.features} seed={p.slug} className="fp-scene" />}</div>
                      <strong>{p.name}</strong>
                      <button type="button" className="fp-cmp-remove" onClick={() => onRemove(p.slug)}>Entfernen</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">Anbieter</th>{parks.map(p => <td key={p.slug}><span className="fp-cmp-prov" style={{ color: providerById(p.provider).color }}>{providerById(p.provider).name}</span></td>)}</tr>
                <tr><th scope="row">Lage</th>{parks.map(p => <td key={p.slug}>{[p.place, p.region].filter(Boolean).join(', ')}<br /><small>{countryLabel(p.country)}</small></td>)}</tr>
                {from && <tr><th scope="row">Anreise ab {from.name}</th>{parks.map(p => <td key={p.slug}>{driveEstimate(from, p).label}</td>)}</tr>}
                {onlyDiff && rows.length === 0 && <tr><th scope="row">Ausstattung</th><td colSpan={parks.length}>Bei der Ausstattung gibt es keine Unterschiede.</td></tr>}
                {rows.map(r => (
                  <tr key={r.id}><th scope="row">{r.label}</th>
                    {parks.map(p => <td key={p.slug} className="fp-cmp-mark">{p.features?.includes(r.id) ? <span className="fp-yes" aria-label="ja"><Icon name="check" size={18} stroke={2.6} /></span> : <span className="fp-no" aria-label="nicht angegeben">–</span>}</td>)}
                  </tr>
                ))}
                <tr><th scope="row">Highlights</th>{parks.map(p => <td key={p.slug}><ul className="fp-cmp-highs">{(p.highlights ?? []).map(h => <li key={h}>{h}</li>)}</ul></td>)}</tr>
                <tr><th scope="row"><span className="fp-sr">Buchen</span></th>{parks.map(p => <td key={p.slug}><a href={parkBookingHref(p)} target="_blank" rel="sponsored nofollow noopener" className="fp-btn fp-btn-primary fp-btn-sm">Ansehen*</a></td>)}</tr>
              </tbody>
            </table>
          </div>
          <p className="fp-modal-note">„–“ heißt: nicht angegeben. Fahrzeiten sind grobe Schätzungen. Preise und Details bitte beim Anbieter prüfen. * Partnerlink</p>
        </div>
      </div>
    </Portal>
  );
}

// ── Hauptkomponente ───────────────────────────────────────────────────────
export default function FerienparkExplorer({ parks, mapBase }) {
  const [who, setWho] = useState('');
  const [wishes, setWishes] = useState([]);
  const [from, setFrom] = useState(null);
  const [maxMinutes, setMaxMinutes] = useState(0);
  const [geoState, setGeoState] = useState('');

  const [query, setQuery] = useState('');
  const [countries, setCountries] = useState([]);
  const [features, setFeatures] = useState([]);
  const [provider, setProvider] = useState('');
  const [sort, setSort] = useState('match');
  const [onlySaved, setOnlySaved] = useState(false);
  const [view, setView] = useState('list'); // nur auf dem Handy: Liste oder Karte

  const [saved, setSaved] = useState([]);
  const [compare, setCompare] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [activeSlug, setActiveSlug] = useState('');
  const [limit, setLimit] = useState(8);
  const listRef = useRef(null);

  // Merkliste, Startort und geteilten Vergleich laden (nur im Browser)
  useEffect(() => {
    setSaved(readLS(SAVE_KEY, []).filter(s => parks.some(p => p.slug === s)));
    const st = readLS(START_KEY, null);
    if (st?.name && Number.isFinite(st.lat)) setFrom(st);
    const shared = new URLSearchParams(location.search).get('vergleich');
    if (shared) {
      const list = shared.split(',').filter(s => parks.some(p => p.slug === s)).slice(0, MAX_COMPARE);
      if (list.length) { setCompare(list); if (list.length > 1) setShowCompare(true); }
    }
  }, [parks]);

  const toggleIn = (setter, value) => setter(list => (list.includes(value) ? list.filter(x => x !== value) : [...list, value]));
  const toggleSaved = slug => setSaved(list => { const next = list.includes(slug) ? list.filter(x => x !== slug) : [...list, slug]; writeLS(SAVE_KEY, next); return next; });
  const toggleCompare = slug => setCompare(list => (list.includes(slug) ? list.filter(x => x !== slug) : list.length >= MAX_COMPARE ? list : [...list, slug]));
  const chooseCity = name => {
    if (!name) { setFrom(null); writeLS(START_KEY, null); return; }
    const c = START_CITIES.find(x => x.name === name);
    if (c) { setFrom(c); writeLS(START_KEY, c); }
  };
  const locate = () => {
    if (!navigator.geolocation) { setGeoState('Dein Browser kann den Standort nicht ermitteln.'); return; }
    setGeoState('Standort wird ermittelt …');
    navigator.geolocation.getCurrentPosition(
      pos => { const c = { name: 'deinem Standort', lat: pos.coords.latitude, lng: pos.coords.longitude }; setFrom(c); setGeoState(''); },
      () => setGeoState('Standort nicht verfügbar – bitte eine Stadt wählen.'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 },
    );
  };

  const finderActive = !!who || wishes.length > 0 || !!from;
  const scored = useMemo(() => {
    const map = new Map();
    for (const p of parks) map.set(p.slug, scorePark(p, { who, wishes, from, maxMinutes }));
    return map;
  }, [parks, who, wishes, from, maxMinutes]);

  const topMatches = useMemo(() => {
    if (!finderActive) return [];
    return [...parks]
      .filter(p => !maxMinutes || !from || scored.get(p.slug).drive.minutes <= maxMinutes)
      .sort((a, b) => scored.get(b.slug).score - scored.get(a.slug).score)
      .slice(0, 3);
  }, [parks, scored, finderActive, maxMinutes, from]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = parks.filter(p => {
      if (onlySaved && !saved.includes(p.slug)) return false;
      if (countries.length && !countries.includes(p.country)) return false;
      if (provider && p.provider !== provider) return false;
      if (features.length && !features.every(f => p.features?.includes(f))) return false;
      if (q && ![p.name, p.place, p.region, countryLabel(p.country), providerById(p.provider).name].join(' ').toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'match' && finderActive) list = [...list].sort((a, b) => scored.get(b.slug).score - scored.get(a.slug).score);
    else if (sort === 'drive' && from) list = [...list].sort((a, b) => scored.get(a.slug).drive.minutes - scored.get(b.slug).drive.minutes);
    else if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'de'));
    return list;
  }, [parks, query, countries, provider, features, onlySaved, saved, sort, finderActive, scored, from]);

  const activeFilters = countries.length + features.length + (provider ? 1 : 0) + (query ? 1 : 0) + (onlySaved ? 1 : 0);
  const resetFilters = () => { setCountries([]); setFeatures([]); setProvider(''); setQuery(''); setOnlySaved(false); };
  const resetFinder = () => { setWho(''); setWishes([]); setMaxMinutes(0); };
  const compareParks = compare.map(s => parks.find(p => p.slug === s)).filter(Boolean);
  const providersInUse = [...new Set(parks.map(p => p.provider))].map(providerById);
  const savedSet = new Set(saved), compareSet = new Set(compare);

  const locatePark = slug => {
    setActiveSlug(slug);
    setView('map');
    document.getElementById('fp-map-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const selectFromMap = slug => {
    setActiveSlug(slug);
  };
  // Zur Karte eines Parks in der Liste springen (vorher alle Parks zeigen und auf dem Handy zur Liste wechseln)
  const scrollToPark = slug => {
    setView('list'); setLimit(999); setActiveSlug(slug);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`park-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })));
  };
  const showInList = () => scrollToPark(activeSlug);
  const showAllFromFinder = () => { setSort('match'); listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  return (
    <>
      {/* ── Park-Finder ─────────────────────────────────────────────── */}
      <section id="finder" className="fp-wrap fp-sec">
        <div className="fp-finder">
          <div className="fp-finder-head">
            <p className="fp-eyebrow">Park-Finder</p>
            <h2 className="fp-h2">In 30 Sekunden zum passenden Park</h2>
            <p className="fp-text">Drei kurze Fragen – die Treffer erscheinen sofort darunter. Nichts wird gespeichert oder verschickt.</p>
          </div>

          <div className="fp-step">
            <span className="fp-step-n">1</span>
            <div className="fp-step-body">
              <h3>Wer fährt mit?</h3>
              <div className="fp-who">
                {FINDER_WHO.map(g => (
                  <button key={g.id} type="button" className={`fp-who-btn${who === g.id ? ' is-on' : ''}`} aria-pressed={who === g.id} onClick={() => setWho(who === g.id ? '' : g.id)}>
                    <strong>{g.label}</strong><small>{g.sub}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="fp-step">
            <span className="fp-step-n">2</span>
            <div className="fp-step-body">
              <h3>Was ist euch wichtig? <small>(mehrere möglich)</small></h3>
              <div className="fp-chips">
                {FINDER_WISHES.map(w => <Chip key={w} icon={w} on={wishes.includes(w)} onClick={() => toggleIn(setWishes, w)} title={PARK_FEATURES.find(f => f.id === w)?.hint}>{featureLabel(w)}</Chip>)}
              </div>
            </div>
          </div>

          <div className="fp-step">
            <span className="fp-step-n">3</span>
            <div className="fp-step-body">
              <h3>Von wo fahrt ihr los?</h3>
              <div className="fp-from">
                <label className="fp-select">
                  <span className="fp-sr">Startort wählen</span>
                  <select value={from && START_CITIES.some(c => c.name === from.name) ? from.name : ''} onChange={e => chooseCity(e.target.value)}>
                    <option value="">{from && !START_CITIES.some(c => c.name === from.name) ? 'Dein Standort' : 'Stadt wählen …'}</option>
                    {START_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                </label>
                <button type="button" className="fp-btn fp-btn-ghost" onClick={locate}><Icon name="locate" size={16} /> Meinen Standort nutzen</button>
                {from && <button type="button" className="fp-link" onClick={() => chooseCity('')}>Startort entfernen</button>}
              </div>
              {geoState && <p className="fp-small">{geoState}</p>}
              <div className="fp-chips fp-chips-drive" aria-label="Maximale Fahrzeit">
                <span className="fp-small fp-drive-label">Maximal fahren:</span>
                {FINDER_DRIVE.map(d => <Chip key={d.id} on={maxMinutes === d.id} onClick={() => setMaxMinutes(d.id)}>{d.label}</Chip>)}
              </div>
              {maxMinutes > 0 && !from && <p className="fp-small">Wähle oben einen Startort, damit die Fahrzeit zählt.</p>}
            </div>
          </div>

          <div className="fp-results" aria-live="polite">
            {!finderActive ? (
              <p className="fp-results-empty"><Icon name="spark" size={18} /> Wähle oben aus, wer mitfährt und was euch wichtig ist – dann zeigen wir hier eure Top 3.</p>
            ) : topMatches.length === 0 ? (
              <p className="fp-results-empty">Kein Park passt zu allen Wünschen in dieser Fahrzeit. Probiere „bis 4 Std.“ oder weniger Wünsche.</p>
            ) : (
              <>
                <div className="fp-results-head">
                  <h3>Eure Top {topMatches.length}</h3>
                  <div><button type="button" className="fp-link" onClick={showAllFromFinder}>Alle Parks nach Passung sortiert ansehen ↓</button> <button type="button" className="fp-link fp-link-muted" onClick={resetFinder}>Zurücksetzen</button></div>
                </div>
                <ol className="fp-top">
                  {topMatches.map((p, i) => {
                    const m = scored.get(p.slug);
                    return (
                      <li key={p.slug} className="fp-top-item" style={{ animationDelay: `${i * 70}ms` }}>
                        <span className="fp-top-rank">{i + 1}</span>
                        <div className="fp-top-img"><ParkScene features={p.features} seed={p.slug} className="fp-scene" /></div>
                        <div className="fp-top-info">
                          <strong>{p.name}</strong>
                          <span>{[p.place, countryLabel(p.country)].join(' · ')}{m.drive ? ` · ${m.drive.label}` : ''}</span>
                          {m.reasons.length > 0 && <span className="fp-top-why"><Icon name="check" size={14} /> {m.reasons.join(', ')}</span>}
                        </div>
                        <MatchRing percent={m.percent} />
                        <div className="fp-top-actions">
                          <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => scrollToPark(p.slug)}>Details</button>
                          <a href={parkBookingHref(p)} target="_blank" rel="sponsored nofollow noopener" className="fp-btn fp-btn-primary fp-btn-sm">Ansehen*</a>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <p className="fp-small">Die Passung berechnen wir aus euren Antworten und der Ausstattung der Parks. Fahrzeiten sind grobe Schätzungen (Luftlinie × 1,3).</p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Alle Parks: Filter, Liste, Karte ───────────────────────── */}
      <section id="parks" className="fp-wrap fp-sec" ref={listRef}>
        <div className="fp-list-head">
          <div>
            <p className="fp-eyebrow">Alle Parks</p>
            <h2 className="fp-h2">{visible.length} {visible.length === 1 ? 'Ferienpark' : 'Ferienparks'} {activeFilters ? 'passen zu deinen Filtern' : 'in Deutschland, Holland und Belgien'}</h2>
          </div>
          <span className="fp-ad">Anzeige · enthält Partnerlinks</span>
        </div>

        <div className="fp-filters">
          <div className="fp-filter-row">
            <label className="fp-search">
              <span className="fp-sr">Park, Ort oder Region suchen</span>
              <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Park, Ort oder Region suchen …" />
            </label>
            <label className="fp-select">
              <span className="fp-sr">Anbieter</span>
              <select value={provider} onChange={e => setProvider(e.target.value)}>
                <option value="">Alle Anbieter</option>
                {providersInUse.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="fp-select">
              <span className="fp-sr">Sortieren</span>
              <select value={sort} onChange={e => setSort(e.target.value)}>
                <option value="match">{finderActive ? 'Beste Passung' : 'Empfehlung'}</option>
                <option value="drive" disabled={!from}>Kürzeste Anfahrt{from ? '' : ' (Startort wählen)'}</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
          <div className="fp-chips fp-chips-scroll" role="group" aria-label="Filter">
            {PARK_COUNTRIES.filter(c => parks.some(p => p.country === c.id)).map(c => <Chip key={c.id} on={countries.includes(c.id)} onClick={() => toggleIn(setCountries, c.id)}>{c.flag} {c.label}</Chip>)}
            <span className="fp-chip-sep" aria-hidden="true" />
            {PARK_FEATURES.map(f => <Chip key={f.id} icon={f.id} on={features.includes(f.id)} onClick={() => toggleIn(setFeatures, f.id)} title={f.hint}>{f.short}</Chip>)}
            <span className="fp-chip-sep" aria-hidden="true" />
            <Chip icon="heart" on={onlySaved} onClick={() => setOnlySaved(v => !v)}>Merkliste{saved.length ? ` (${saved.length})` : ''}</Chip>
          </div>
          {activeFilters > 0 && <button type="button" className="fp-link" onClick={resetFilters}>Alle Filter zurücksetzen ({activeFilters})</button>}
        </div>

        <div className="fp-view-toggle" role="tablist" aria-label="Ansicht">
          <button type="button" role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'is-on' : ''} onClick={() => setView('list')}><Icon name="list" size={16} /> Liste</button>
          <button type="button" role="tab" aria-selected={view === 'map'} className={view === 'map' ? 'is-on' : ''} onClick={() => setView('map')}><Icon name="map" size={16} /> Karte</button>
        </div>

        <div className="fp-explore" data-view={view}>
          <div className="fp-explore-list">
            {visible.length === 0 ? (
              <div className="fp-empty">
                <p>{onlySaved && saved.length === 0 ? 'Deine Merkliste ist noch leer. Tippe bei einem Park auf das Herz, um ihn zu merken.' : 'Kein Park passt zu allen Filtern.'}</p>
                <button type="button" className="fp-btn fp-btn-ghost" onClick={resetFilters}>Filter zurücksetzen</button>
              </div>
            ) : (
              <div className="fp-grid">
                {visible.slice(0, limit).map(p => (
                  <ParkCard key={p.slug} park={p} from={from} match={finderActive ? scored.get(p.slug) : null}
                    saved={savedSet.has(p.slug)} compared={compareSet.has(p.slug)} compareFull={compare.length >= MAX_COMPARE}
                    onSave={() => toggleSaved(p.slug)} onCompare={() => toggleCompare(p.slug)} onLocate={() => locatePark(p.slug)} active={p.slug === activeSlug} />
                ))}
              </div>
            )}
            {visible.length > limit && (
              <div className="fp-more-btn">
                <button type="button" className="fp-btn fp-btn-ghost fp-btn-lg" onClick={() => setLimit(999)}>Alle {visible.length} Parks anzeigen</button>
                <p className="fp-small">{limit} von {visible.length} angezeigt</p>
              </div>
            )}
          </div>
          <div className="fp-explore-map" id="fp-map-anchor">
            <div className="fp-map-sticky">
              <ParkMap parks={visible} mapBase={mapBase} activeSlug={activeSlug} onSelect={selectFromMap} from={from} savedSet={savedSet} compareSet={compareSet} onShowInList={showInList} />
              <p className="fp-small fp-map-hint">Tippe auf einen Punkt für Details. Die Karte zeigt die Parks aus deinen Filtern.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Vergleichsleiste ───────────────────────────────────────── */}
      {compareParks.length > 0 && <div className="fp-cbar-space" aria-hidden="true" style={{ height: '84px' }} />}
      {compareParks.length > 0 && (
        <div className="fp-cbar" role="region" aria-label="Vergleich">
          <div className="fp-cbar-inner">
            <div className="fp-cbar-items">
              {compareParks.map(p => (
                <span key={p.slug} className="fp-cbar-item">
                  <span className="fp-cbar-dot" style={{ background: providerById(p.provider).color }} />
                  <span className="fp-cbar-name">{p.name.replace(/^(Center Parcs|Landal|Roompot|Sunparks)\s+/, '')}</span>
                  <button type="button" aria-label={`${p.name} aus dem Vergleich nehmen`} onClick={() => toggleCompare(p.slug)}><Icon name="x" size={14} /></button>
                </span>
              ))}
              {compareParks.length < MAX_COMPARE && <span className="fp-cbar-more">+ bis zu {MAX_COMPARE - compareParks.length} weitere</span>}
            </div>
            <button type="button" className="fp-btn fp-btn-primary" disabled={compareParks.length < 2} onClick={() => setShowCompare(true)}>
              <Icon name="compare" size={16} /> {compareParks.length < 2 ? 'Noch einen wählen' : `${compareParks.length} vergleichen`}
            </button>
          </div>
        </div>
      )}
      {showCompare && compareParks.length > 1 && (
        <CompareModal parks={compareParks} from={from} onClose={() => setShowCompare(false)} onRemove={slug => toggleCompare(slug)} />
      )}
    </>
  );
}
