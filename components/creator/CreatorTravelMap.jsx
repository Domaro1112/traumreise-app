'use client';

// Persönliche Reisekarte im Creator-Profil: alle Orte aus Beiträgen, Videos und
// Lieblingszielen. Ein Klick auf einen Punkt zeigt, was der Creator dort erlebt hat,
// und bietet „Selbst hinfahren“ (CHECK24 mit vorausgefülltem Ziel, Creator-Code).
// Die Landkarte ist ein statisches Bild (/images/map/world-land.svg) – lädt schnell und wird gecacht.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin, BookOpen, Lightbulb, Route, Play, Heart, ArrowUpRight, ArrowRight } from 'lucide-react';
import { project, viewFor, WORLD_W, WORLD_H } from '@/lib/world-projection';

const ICON = { guide: BookOpen, tip: Lightbulb, route: Route, video: Play, fav: Heart };

// Überschrift passend zum Ort: nur Lieblingsziel → „zieht es … hin“, sonst Beiträge/Videos
function headline(place, name) {
  const items = place?.items ?? [];
  const onlyFav = items.length > 0 && items.every(i => i.kind === 'fav');
  if (!name) return onlyFav ? 'Ein Lieblingsziel' : 'Hier erlebt';
  return onlyFav ? `Hierhin zieht es ${name} immer wieder` : `Das hat ${name} hier erlebt`;
}

/**
 * places: [{ key, name, lat, lng, items: [{ kind, title, href, img, label, meta }], offerHref, destHref }]
 */
export default function CreatorTravelMap({ places = [], firstName = '' }) {
  const pts = useMemo(() => places.map(p => ({ ...p, xy: project(p.lat, p.lng) })), [places]);
  const view = useMemo(() => viewFor(pts.map(p => p.xy), 1.6), [pts]);
  const [sel, setSel] = useState(pts[0]?.key ?? null);
  const active = pts.find(p => p.key === sel) ?? pts[0];
  if (!pts.length) return null;
  const r = view.w / 70;

  return (
    <div className="ctm">
      <div className="ctm-mapcol">
        <div className="ctm-map" role="group" aria-label={`Reisekarte von ${firstName}`}>
          <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} preserveAspectRatio="xMidYMid meet">
            <image href="/images/map/world-land.svg" x="0" y="0" width={WORLD_W} height={WORLD_H} />
            {pts.map(p => {
              const on = p.key === active?.key;
              const n = p.items.length;
              return (
                <g key={p.key} transform={`translate(${p.xy[0]} ${p.xy[1]})`} className={`ctm-pin${on ? ' is-on' : ''}`}
                  role="button" tabIndex={0} aria-label={`${p.name}: ${n} ${n === 1 ? 'Eintrag' : 'Einträge'}`} aria-pressed={on}
                  onClick={() => setSel(p.key)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(p.key); } }}>
                  <circle r={r * (on ? 2.3 : 1.9)} className="ctm-halo" />
                  <circle r={r * (on ? 1.35 : 1.1)} strokeWidth={r * 0.35} className="ctm-dot" />
                  {n > 1 && <text y={r * 0.42} fontSize={r * 1.15} textAnchor="middle" className="ctm-n">{n}</text>}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="ctm-chips" role="list" aria-label="Orte">
          {pts.map(p => (
            <button key={p.key} type="button" role="listitem" className={`ctm-chip${p.key === active?.key ? ' is-on' : ''}`} onClick={() => setSel(p.key)}>
              <MapPin size={13} strokeWidth={2.4} aria-hidden="true" />{p.name}
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="ctm-panel" aria-live="polite">
          <span className="ctm-eyebrow"><MapPin size={14} strokeWidth={2.4} aria-hidden="true" />{active.name}</span>
          <p className="ctm-h">{headline(active, firstName)}</p>
          <ul className="ctm-items">
            {active.items.map((it, i) => {
              const Icon = ICON[it.kind] ?? MapPin;
              const inner = (
                <>
                  <span className="ctm-thumb">{it.img ? <img src={it.img} alt={it.title || it.label || ''} loading="lazy" /> : <Icon size={18} strokeWidth={2.2} aria-hidden="true" />}</span>
                  <span className="ctm-itxt">
                    <span className="ctm-ilabel">{it.label}</span>
                    <span className="ctm-ititle">{it.title}</span>
                    {it.meta && <span className="ctm-imeta">{it.meta}</span>}
                  </span>
                  <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" className="ctm-iarr" />
                </>
              );
              return (
                <li key={`${it.kind}-${i}`}>
                  {it.href?.startsWith('#')
                    ? <a href={it.href} className="ctm-item">{inner}</a>
                    : <Link href={it.href} className="ctm-item">{inner}</Link>}
                </li>
              );
            })}
          </ul>
          <div className="ctm-actions">
            {active.offerHref && (
              <a href={active.offerHref} target="_blank" rel="sponsored noopener" className="ctm-btn ctm-btn-main">
                Selbst hinfahren – Reisen vergleichen<ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </a>
            )}
            {active.destHref && (
              <Link href={active.destHref} className="ctm-btn">Alles über {active.name}<ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" /></Link>
            )}
          </div>
          {active.offerHref && <span className="ctm-ad">Anzeige: öffnet CHECK24 mit {active.name} als Reiseziel.</span>}
        </div>
      )}

      <style>{`
.ctm{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:20px;align-items:start}
.ctm-mapcol{min-width:0}
.ctm-map{position:relative;aspect-ratio:16/10;border-radius:22px;overflow:hidden;background:radial-gradient(120% 120% at 30% 20%,#F0F9FF 0%,#E0F2FE 60%,#DBEAFE 100%);border:1px solid #DBEAFE;box-shadow:0 12px 34px rgba(15,23,42,.08)}
.ctm-map svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.ctm-pin{cursor:pointer;outline:none}
.ctm-halo{fill:rgba(234,88,12,.18);transition:r .25s}
.ctm-dot{fill:#EA580C;stroke:#fff;transition:r .25s}
.ctm-pin.is-on .ctm-halo{fill:rgba(124,58,237,.22)}
.ctm-pin.is-on .ctm-dot{fill:#7C3AED}
.ctm-pin:focus-visible .ctm-halo{fill:rgba(14,165,233,.35)}
.ctm-n{fill:#fff;font-weight:800;font-family:var(--font-heading,Poppins),sans-serif;pointer-events:none}
.ctm-chips{display:flex;gap:8px;margin-top:12px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}
.ctm-chips::-webkit-scrollbar{display:none}
.ctm-chip{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #E2E8F0;background:#fff;color:#334155;font:700 13.5px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer}
.ctm-chip.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.ctm-panel{background:#fff;border:1px solid #E2E8F0;border-radius:22px;padding:22px;box-shadow:0 12px 34px rgba(15,23,42,.06);min-width:0}
.ctm-eyebrow{display:inline-flex;align-items:center;gap:6px;color:#7C3AED;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.1em;text-transform:uppercase}
.ctm-h{margin:8px 0 14px;font:800 20px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.01em}
.ctm-items{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.ctm-item{display:flex;align-items:center;gap:12px;padding:8px;border-radius:14px;border:1px solid #F1F5F9;text-decoration:none;color:inherit;transition:border-color .2s,background .2s}
.ctm-item:hover{border-color:#C4B5FD;background:#FAF5FF}
.ctm-thumb{flex-shrink:0;width:56px;height:56px;border-radius:10px;overflow:hidden;display:grid;place-items:center;background:#F1F5F9;color:#7C3AED}
.ctm-thumb img{width:100%;height:100%;object-fit:cover}
.ctm-itxt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ctm-ilabel{font-size:11.5px;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.06em}
.ctm-ititle{font:700 14.5px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ctm-imeta{font-size:12.5px;color:#047857;font-weight:700}
.ctm-iarr{flex-shrink:0;color:#94A3B8}
.ctm-actions{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.ctm-btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 16px;border-radius:12px;border:1px solid #CBD5E1;background:#fff;color:#0F172A;font:700 14.5px/1.2 var(--font-heading,Poppins),sans-serif;text-decoration:none;text-align:center}
.ctm-btn-main{background:#0F172A;border-color:#0F172A;color:#fff}
.ctm-btn-main:hover{background:#1E293B}
.ctm-ad{display:block;margin-top:8px;font-size:11.5px;color:#94A3B8;text-align:center}
@media (max-width:900px){.ctm{grid-template-columns:1fr}}
@media (max-width:560px){.ctm-map{aspect-ratio:4/3;border-radius:18px}.ctm-panel{padding:16px;border-radius:18px}}
@media (prefers-reduced-motion:reduce){.ctm-halo,.ctm-dot{transition:none}}
      `}</style>
    </div>
  );
}
