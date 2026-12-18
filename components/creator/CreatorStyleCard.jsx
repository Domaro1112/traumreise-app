'use client';

// Reisestil-Steckbrief im Creator-Profil: Stimmungen als Balken, Budget, Tempo,
// mit wem, Unterkunft – und „Passt zu dir“ aus den Angaben des Besuchers.
// Die Angaben des Besuchers bleiben in seinem Browser (localStorage), kein Server.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Wallet, Gauge, Users, Tent, Sparkles, RotateCcw } from 'lucide-react';
import { STYLE_MOODS } from '@/lib/creator-style';
import { optionLabel, matchPercent, readVisitorStyle, saveVisitorStyle, TRAVEL_PROFILE_FIELDS } from '@/lib/creator-extras';

const PICK_MOODS = ['beach', 'nature', 'family', 'culture', 'city', 'relax', 'active', 'adventure', 'wellness'];

// Besucher-Angaben aus dem Browser, ändert sich bei „ape-reisestil“
function subscribe(cb) {
  window.addEventListener('ape-reisestil', cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener('ape-reisestil', cb); window.removeEventListener('storage', cb); };
}
let cacheRaw = null; let cacheVal = null;
function snapshot() {
  let raw = null;
  try { raw = localStorage.getItem('ape_reisestil_v1'); } catch { /* ohne Speicher */ }
  if (raw !== cacheRaw) { cacheRaw = raw; cacheVal = readVisitorStyle(); }
  return cacheVal;
}
export function useVisitorStyle() {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export function MatchRing({ percent, size = 64, animate = false }) {
  // Beim ersten Anzeigen von 0 auf den Wert hochlaufen
  const [shown, setShown] = useState(animate ? 0 : percent);
  useEffect(() => {
    if (!animate) { setShown(percent); return undefined; }
    setShown(0);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(percent)));
    return () => cancelAnimationFrame(id);
  }, [percent, animate]);
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const tone = percent >= 75 ? '#059669' : percent >= 55 ? '#0284C7' : '#64748B';
  return (
    <span className="csc-ring" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <b style={{ color: tone }}>{percent}%</b>
    </span>
  );
}

/** Kurzes Urteil zur Passung */
export function matchVerdict(percent, firstName) {
  if (percent >= 80) return `Ihr reist sehr ähnlich – ${firstName}s Tipps sind wie für dich gemacht.`;
  if (percent >= 65) return `Gute Übereinstimmung – bei ${firstName} findest du viel Passendes.`;
  if (percent >= 50) return `Teilweise passend – ${firstName} bringt neue Ideen mit.`;
  return `${firstName} reist anders als du – vielleicht genau die richtige Inspiration.`;
}

export function VisitorStylePicker({ initial, onDone, compact = false }) {
  const [moods, setMoods] = useState(initial?.moods ?? []);
  const [budget, setBudget] = useState(initial?.budget ?? '');
  const [party, setParty] = useState(initial?.party ?? '');
  const toggle = id => setMoods(m => (m.includes(id) ? m.filter(x => x !== id) : [...m, id].slice(-3)));
  return (
    <div className={`csc-pick${compact ? ' is-compact' : ''}`}>
      <style>{PICK_CSS}</style>
      <p className="csc-pick-q">Was suchst du im Urlaub? <span>bis zu 3</span></p>
      <div className="csc-chips">
        {PICK_MOODS.map(id => (
          <button key={id} type="button" className={`csc-chip${moods.includes(id) ? ' is-on' : ''}`} aria-pressed={moods.includes(id)} onClick={() => toggle(id)}>
            {STYLE_MOODS.find(m => m.id === id)?.label}
          </button>
        ))}
      </div>
      <p className="csc-pick-q">Dein Budget</p>
      <div className="csc-chips">
        {TRAVEL_PROFILE_FIELDS.budget.options.map(o => (
          <button key={o.id} type="button" className={`csc-chip${budget === o.id ? ' is-on' : ''}`} aria-pressed={budget === o.id} onClick={() => setBudget(b => (b === o.id ? '' : o.id))}>{o.icon} {o.label}</button>
        ))}
      </div>
      <p className="csc-pick-q">Du reist meist</p>
      <div className="csc-chips">
        {TRAVEL_PROFILE_FIELDS.party.options.map(o => (
          <button key={o.id} type="button" className={`csc-chip${party === o.id ? ' is-on' : ''}`} aria-pressed={party === o.id} onClick={() => setParty(p => (p === o.id ? '' : o.id))}>{o.label}</button>
        ))}
      </div>
      <button type="button" className="csc-btn" disabled={!moods.length} onClick={() => { const v = { moods, ...(budget && { budget }), ...(party && { party }) }; saveVisitorStyle(v); onDone?.(v); }}>
        {moods.length ? 'Passung anzeigen' : 'Wähl mindestens eine Sache'}
      </button>
      <p className="csc-privacy">Deine Auswahl bleibt nur auf deinem Gerät gespeichert.</p>
    </div>
  );
}

export default function CreatorStyleCard({ firstName, moods = [], scores = [], travel = {}, tags = [] }) {
  const visitor = useVisitorStyle();
  const [mounted, setMounted] = useState(false);
  const [picking, setPicking] = useState(false);
  const [fresh, setFresh] = useState(false);
  const matchRef = useRef(null);
  useEffect(() => setMounted(true), []);
  // Nach „Passung anzeigen“: Ergebnis kurz hervorheben und ins Bild holen
  useEffect(() => {
    if (!fresh) return undefined;
    const el = matchRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const t = setTimeout(() => setFresh(false), 2600);
    return () => clearTimeout(t);
  }, [fresh]);
  const percent = mounted && visitor ? matchPercent({ moods, travel }, visitor) : null;
  const facts = [
    travel.budget && { icon: Wallet, label: 'Budget', value: `${TRAVEL_PROFILE_FIELDS.budget.options.find(o => o.id === travel.budget)?.icon ?? ''} ${optionLabel('budget', travel.budget)}` },
    travel.pace && { icon: Gauge, label: 'Tempo', value: optionLabel('pace', travel.pace) },
    travel.party && { icon: Users, label: 'Unterwegs', value: optionLabel('party', travel.party) },
    travel.stay?.length && { icon: Tent, label: 'Schläft gern', value: travel.stay.map(s => optionLabel('stay', s)).join(', ') },
  ].filter(Boolean);
  const common = visitor ? (visitor.moods ?? []).filter(m => moods.includes(m)).map(m => STYLE_MOODS.find(x => x.id === m)?.label) : [];

  return (
    <aside className="csc" aria-label={`Reisestil von ${firstName}`}>
      <style>{CSS}</style>
      <div className="csc-head">
        <span className="csc-kicker">Reisestil-Steckbrief</span>
        <p className="csc-title">So reist {firstName}</p>
      </div>

      {scores.length > 0 && (
        <ul className="csc-bars">
          {scores.map(s => (
            <li key={s.id}>
              <span className="csc-bar-label">{s.label}</span>
              <span className="csc-bar"><span style={{ width: `${s.share}%` }} /></span>
            </li>
          ))}
        </ul>
      )}

      {facts.length > 0 && (
        <dl className="csc-facts">
          {facts.map(f => (
            <div key={f.label} className="csc-fact">
              <dt><f.icon size={15} aria-hidden="true" />{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {tags.length > 0 && <div className="csc-tags">{tags.slice(0, 6).map(t => <span key={t}>{t}</span>)}</div>}

      <div className="csc-match" ref={matchRef}>
        {percent !== null && !picking ? (
          <div className={`csc-result${fresh ? ' is-fresh' : ''}`} role="status" aria-live="polite">
            {fresh && <span className="csc-fresh-tag">✨ Dein Ergebnis</span>}
            <MatchRing percent={percent} animate={fresh} />
            <div className="csc-result-txt">
              <p className="csc-result-h">Passt zu dir: {percent} %</p>
              <p className="csc-result-sub">{matchVerdict(percent, firstName)}{common.length ? ` Gemeinsam: ${common.join(', ')}.` : ''}</p>
              <button type="button" className="csc-link" onClick={() => setPicking(true)}><RotateCcw size={13} aria-hidden="true" />Angaben ändern</button>
            </div>
          </div>
        ) : picking ? (
          <VisitorStylePicker initial={visitor} onDone={() => { setPicking(false); setFresh(true); }} compact />
        ) : (
          <button type="button" className="csc-cta" onClick={() => setPicking(true)}>
            <Sparkles size={18} aria-hidden="true" />
            <span><b>Passt {firstName} zu dir?</b><small>3 Klicks – du siehst es sofort</small></span>
          </button>
        )}
      </div>
    </aside>
  );
}

const PICK_CSS = `
.csc-pick{display:flex;flex-direction:column;gap:8px}
.csc-pick-q{margin:4px 0 0;color:#0F172A;font-size:14px;font-weight:700}
.csc-pick-q span{color:#94A3B8;font-weight:500}
.csc-chips{display:flex;flex-wrap:wrap;gap:6px}
.csc-chip{min-height:38px;padding:0 12px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;color:#334155;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}
.csc-chip.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.csc-btn{margin-top:8px;min-height:48px;border:0;border-radius:14px;background:#0F172A;color:#fff;font:700 15px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer}
.csc-btn:disabled{background:#CBD5E1;cursor:default}
.csc-privacy{margin:0;color:#94A3B8;font-size:12px;text-align:center}
`;

const CSS = `
.csc{display:flex;flex-direction:column;gap:16px;padding:22px;border-radius:24px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 14px 40px rgba(15,23,42,.07)}
.csc-head{display:flex;flex-direction:column;gap:4px}
.csc-kicker{font:700 11.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#0369A1}
.csc-title{margin:0;color:#0F172A;font:800 20px/1.25 var(--font-heading,Poppins),sans-serif;letter-spacing:-.01em}
.csc-bars{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.csc-bars li{display:grid;grid-template-columns:96px minmax(0,1fr);align-items:center;gap:10px}
.csc-bar-label{color:#334155;font-size:14px;font-weight:600}
.csc-bar{height:10px;border-radius:999px;background:#EEF2F7;overflow:hidden}
.csc-bar span{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#0EA5E9,#0369A1)}
.csc-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}
.csc-fact{padding:10px 12px;border-radius:14px;background:#F8FAFC;border:1px solid #EEF2F7;min-width:0}
.csc-fact dt{display:flex;align-items:center;gap:6px;color:#64748B;font-size:12px;font-weight:600}
.csc-fact dt svg{color:#0369A1}
.csc-fact dd{margin:3px 0 0;color:#0F172A;font-size:14px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}
.csc-tags{display:flex;flex-wrap:wrap;gap:6px}
.csc-tags span{padding:5px 10px;border-radius:999px;background:#F1F5F9;color:#475569;font-size:12.5px;font-weight:600}
.csc-match{border-top:1px dashed #E2E8F0;padding-top:16px}
.csc-cta{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border-radius:16px;border:0;background:linear-gradient(135deg,#0369A1,#0EA5E9);color:#fff;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.csc-cta svg{flex-shrink:0}
.csc-cta span{display:flex;flex-direction:column;gap:2px}
.csc-cta b{font:800 16px/1.25 var(--font-heading,Poppins),sans-serif}
.csc-cta small{font-size:13px;opacity:.9}
.csc-result{position:relative;display:flex;align-items:center;gap:14px;border-radius:16px;transition:background .6s,box-shadow .6s,padding .3s}
.csc-result.is-fresh{padding:22px 14px 14px;background:#F0FDF4;box-shadow:0 0 0 2px #34D399,0 10px 28px rgba(5,150,105,.18);animation:cscpop .5s cubic-bezier(.2,.9,.3,1.3)}
.csc-fresh-tag{position:absolute;top:-11px;left:14px;padding:4px 10px;border-radius:999px;background:#059669;color:#fff;font:700 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.02em;animation:cscfade .3s ease}
@keyframes cscpop{0%{transform:scale(.96)}60%{transform:scale(1.02)}100%{transform:scale(1)}}
@keyframes cscfade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.csc-ring{position:relative;flex-shrink:0;display:grid;place-items:center}
.csc-ring svg{position:absolute;inset:0}
.csc-ring b{position:relative;font:800 15px/1 var(--font-heading,Poppins),sans-serif}
.csc-ring circle:last-child{transition:stroke-dashoffset .8s ease}
.csc-result-txt{min-width:0}
.csc-result-h{margin:0 0 3px;color:#0F172A;font:800 17px/1.25 var(--font-heading,Poppins),sans-serif}
.csc-result-sub{margin:0;color:#475569;font-size:13.5px;line-height:1.5}
.csc-link{display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:4px 0;border:0;background:none;color:#0369A1;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}
@media (max-width:600px){
  .csc{padding:18px;border-radius:20px}
  .csc-bars li{grid-template-columns:86px minmax(0,1fr)}
}
@media (prefers-reduced-motion:reduce){.csc-ring circle:last-child{transition:none}.csc-result.is-fresh,.csc-fresh-tag{animation:none}}
`;
