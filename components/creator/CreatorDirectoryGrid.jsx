'use client';

// Creator-Verzeichnis mit „Creator, die zu dir passen“: Besucher wählt kurz, was
// er im Urlaub sucht – die Karten zeigen dann „Passt zu dir: 84 %“ und die
// passendsten Creator stehen vorn. Die Auswahl bleibt nur im eigenen Browser.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Sparkles, RotateCcw, X } from 'lucide-react';
import { initials } from '@/lib/creator-content';
import { matchPercent, saveVisitorStyle } from '@/lib/creator-extras';
import { useVisitorStyle, VisitorStylePicker } from '@/components/creator/CreatorStyleCard';

const beitraege = n => `${n} ${n === 1 ? 'Beitrag' : 'Beiträge'}`;

export default function CreatorDirectoryGrid({ creators = [] }) {
  const visitor = useVisitorStyle();
  const [mounted, setMounted] = useState(false);
  const [picking, setPicking] = useState(false);
  const [fresh, setFresh] = useState(false);
  useEffect(() => setMounted(true), []);
  // Nach „Passung anzeigen“: Ergebnis kurz hervorheben
  useEffect(() => {
    if (!fresh) return undefined;
    document.querySelector('.cdm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const t = setTimeout(() => setFresh(false), 2600);
    return () => clearTimeout(t);
  }, [fresh]);
  const anyMatch = creators.some(c => c.match);
  const active = mounted && visitor && anyMatch;

  const list = useMemo(() => {
    const withPct = creators.map(c => ({ ...c, pct: active && c.match ? matchPercent(c.match, visitor) : null }));
    if (!active) return withPct;
    return [...withPct].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1));
  }, [creators, visitor, active]);
  const best = active ? list.find(c => c.pct !== null) : null;

  return (
    <>
      <style>{CSS}</style>
      {anyMatch && creators.length > 1 && (
        <div className={`cdm${active ? ' is-on' : ''}`}>
          {active && !picking ? (
            <div className={`cdm-row${fresh ? ' is-fresh' : ''}`} role="status" aria-live="polite">
              <Sparkles size={20} aria-hidden="true" className="cdm-ic" />
              <p className="cdm-txt"><b>Sortiert nach deinem Reisestil.</b>{best && <> Am besten passt {best.name.split(' ')[0]} ({best.pct} %).</>}</p>
              <span className="cdm-actions">
                <button type="button" className="cdm-link" onClick={() => setPicking(true)}><RotateCcw size={14} aria-hidden="true" />Ändern</button>
                <button type="button" className="cdm-link is-muted" onClick={() => saveVisitorStyle(null)}><X size={14} aria-hidden="true" />Zurücksetzen</button>
              </span>
            </div>
          ) : picking ? (
            <div className="cdm-pick">
              <p className="cdm-h">Welche Creator passen zu dir?</p>
              <VisitorStylePicker initial={visitor} onDone={() => { setPicking(false); setFresh(true); }} />
            </div>
          ) : (
            <button type="button" className="cdm-open" onClick={() => setPicking(true)}>
              <Sparkles size={20} aria-hidden="true" />
              <span><b>Creator finden, die zu dir passen</b><small>Sag uns in 3 Klicks, was du im Urlaub suchst</small></span>
              <ArrowRight size={18} aria-hidden="true" className="cdm-go" />
            </button>
          )}
        </div>
      )}

      <ul className="cd-grid">
        {list.map(c => (
          <li key={c.slug} className={fresh && best && c.slug === best.slug ? 'cdm-best' : undefined}>
            <Link href={`/creator/${c.slug}`} className="cd-card">
              <span className="cd-cover">
                {c.cover
                  ? <img src={c.cover} alt={c.name ? `Titelbild von ${c.name}` : ''} loading="lazy" decoding="async" />
                  : <span className="cd-cover-fallback" aria-hidden="true" />}
                {c.pct !== null && c.pct !== undefined && (
                  <span className={`cdm-badge${c.pct >= 75 ? ' is-high' : ''}`}>{c.pct} % passt zu dir</span>
                )}
              </span>
              <span className="cd-ava-wrap">
                {c.image
                  ? <img src={c.image} alt={c.name ? `Profilbild von ${c.name}` : 'Profilbild'} className="cd-ava" loading="lazy" decoding="async" width={76} height={76} />
                  : <span className="cd-ava cd-ava-txt" aria-hidden="true">{initials(c.name)}</span>}
              </span>
              <span className="cd-body">
                <span className="cd-name">{c.name}</span>
                {c.type && <span className="cd-type">{c.type}</span>}
                {c.bio && <span className="cd-bio">{c.bio}</span>}
                <span className="cd-foot">
                  <span className="cd-count">{c.posts > 0 ? beitraege(c.posts) : 'Neu dabei'}</span>
                  {c.places.length > 0 && (
                    <span className="cd-places"><MapPin size={12} strokeWidth={2.4} aria-hidden="true" />{c.places.join(', ')}</span>
                  )}
                </span>
                <span className="cd-more">Profil ansehen<ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

const CSS = `
.cdm{margin:0 0 20px;scroll-margin-top:96px}
.cdm-open{display:flex;align-items:center;gap:14px;width:100%;padding:16px 18px;border-radius:18px;border:1.5px solid #C4B5FD;background:linear-gradient(135deg,#F5F3FF,#EFF6FF);color:#0F172A;text-align:left;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cdm-open > svg:first-child{flex-shrink:0;color:#7C3AED}
.cdm-open span{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.cdm-open b{font:800 16.5px/1.3 var(--font-heading,Poppins),sans-serif}
.cdm-open small{color:#475569;font-size:13.5px}
.cdm-go{flex-shrink:0;color:#7C3AED}
.cdm-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 18px;border-radius:16px;background:#F5F3FF;border:1px solid #DDD6FE}
.cdm-ic{flex-shrink:0;color:#7C3AED}
.cdm-row{transition:background .6s,box-shadow .6s}
.cdm-row.is-fresh{background:#ECFDF5;border-color:#34D399;box-shadow:0 0 0 2px #34D399,0 10px 28px rgba(5,150,105,.15);animation:cdmpop .5s cubic-bezier(.2,.9,.3,1.3)}
.cdm-best .cd-card{box-shadow:0 0 0 3px #34D399,0 16px 40px rgba(5,150,105,.2);transition:box-shadow .6s}
@keyframes cdmpop{0%{transform:scale(.97)}60%{transform:scale(1.01)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.cdm-row.is-fresh{animation:none}}
.cdm-txt{flex:1;min-width:200px;margin:0;color:#334155;font-size:14.5px;line-height:1.5}
.cdm-txt b{color:#0F172A}
.cdm-actions{display:flex;gap:14px}
.cdm-link{display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:0;border:0;background:none;color:#6D28D9;font-size:13.5px;font-weight:700;cursor:pointer;font-family:inherit}
.cdm-link.is-muted{color:#64748B}
.cdm-pick{padding:18px;border-radius:18px;background:#fff;border:1.5px solid #DDD6FE;box-shadow:0 10px 30px rgba(124,58,237,.08);max-width:640px}
.cdm-h{margin:0 0 6px;color:#0F172A;font:800 18px/1.3 var(--font-heading,Poppins),sans-serif}
.cdm-badge{position:absolute;left:12px;top:12px;padding:6px 10px;border-radius:999px;background:rgba(15,23,42,.78);color:#fff;font:700 12.5px/1 var(--font-heading,Poppins),sans-serif;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.cdm-badge.is-high{background:#059669}
@media (max-width:560px){
  .cdm-row{padding:12px 14px}
  .cdm-actions{width:100%}
}
`;
