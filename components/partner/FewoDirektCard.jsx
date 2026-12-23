'use client';

import { Home, ArrowUpRight } from 'lucide-react';

// ── FeWo-direkt (CJ) – Ferienhaus-Hinweis ───────────────────────────────────
// Regeln (Expedia-Programmbedingungen, siehe lib/traumreise/fewo-direkt.js):
// unveränderter CJ-Link, kein Pixel, keine Logos/Bilder von FeWo-direkt, keine Preise,
// als Anzeige gekennzeichnet. Der Klick wird nur per sendBeacon an /api/click gemeldet.
//
// variant="card":   wie die Partner-Karten in der Seitenleiste (Reiseziel-Seiten)
// variant="banner": breiter Hinweis im Seiteninhalt (Ferienparks, Alleinerziehende)

function count(url, place) {
  try { navigator.sendBeacon?.('/api/click', JSON.stringify({ provider: 'fewodirekt', url, destination: place || null })); } catch { /* optional */ }
}

// Kleine Auswahl-Knöpfe für mehrere Orte (z. B. Nordsee / Ostsee) in einer Inhaltskarte
export function FewoDirektChips({ links = [], heading = 'Ferienwohnungen bei FeWo-direkt' }) {
  const list = links.filter(l => l?.url);
  if (!list.length) return null;
  return (
    <div className="fewo-chips">
      <style>{CHIPS_CSS}</style>
      <span className="fewo-chips-head">
        <span>{heading}</span>
        <span className="fewo-chips-ad">Anzeige</span>
      </span>
      <span className="fewo-chips-row">
        {list.map(l => (
          <a key={l.label} href={l.url} target="_blank" rel="sponsored nofollow noopener noreferrer"
            onClick={() => count(l.url, l.label)} className="fewo-chip"
            aria-label={`Ferienwohnungen ${l.label} bei FeWo-direkt ansehen (Anzeige, öffnet in neuem Tab)`}>
            <Home size={13} strokeWidth={2.2} aria-hidden="true" />{l.label}<ArrowUpRight size={13} strokeWidth={2.4} aria-hidden="true" />
          </a>
        ))}
      </span>
    </div>
  );
}

const CHIPS_CSS = `
.fewo-chips{display:flex;flex-direction:column;gap:8px;margin-top:6px;padding-top:14px;border-top:1px dashed #FED7AA}
.fewo-chips-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:700;color:#9A3412}
.fewo-chips-ad{font-size:10.5px;font-weight:700;color:#64748B;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:6px;padding:1px 6px}
.fewo-chips-row{display:flex;flex-wrap:wrap;gap:8px}
.fewo-chip{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 14px;border-radius:12px;background:#FFF7ED;border:1.5px solid #FDBA74;color:#C2410C;font-size:13.5px;font-weight:700;text-decoration:none;transition:background .15s,border-color .15s}
.fewo-chip:hover{background:#FFEDD5;border-color:#F97316}
`;

export default function FewoDirektCard({ url, place, variant = 'card', title, text, compact = false }) {
  if (!url) return null;
  const heading = title ?? 'Lieber Ferienhaus statt Hotel?';
  const body = text ?? `Mehr Platz, eine eigene Küche und Ruhe – Ferienhäuser und -wohnungen${place ? ` für ${place}` : ''} findest du bei FeWo-direkt.`;
  const common = {
    href: url,
    target: '_blank',
    rel: 'sponsored nofollow noopener noreferrer',
    onClick: () => count(url, place),
  };

  if (variant === 'banner') {
    return (
      <a {...common} className="fewo-banner" aria-label={`${heading} – bei FeWo-direkt ansehen (Anzeige, öffnet in neuem Tab)`}>
        <style>{CSS}</style>
        <span className="fewo-banner-icon"><Home size={22} strokeWidth={1.9} aria-hidden="true" /></span>
        <span className="fewo-banner-body">
          <span className="fewo-banner-title">{heading}</span>
          <span className="fewo-banner-text">{body}</span>
        </span>
        <span className="fewo-banner-cta">
          <span className="fewo-btn">Ferienhäuser ansehen – FeWo-direkt<ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" /></span>
          <span className="fewo-ad">Anzeige</span>
        </span>
        <span className="fewo-tm">FeWo-direkt ist eine Marke von Expedia, Inc.</span>
      </a>
    );
  }

  return (
    <a {...common} className={`fewo-card${compact ? ' fewo-card-compact' : ''}`} aria-label={`${heading} – bei FeWo-direkt ansehen (Anzeige, öffnet in neuem Tab)`}>
      <style>{CSS}</style>
      <span className="fewo-card-top">
        <img src="/images/partner/ferienhaus.webp" alt="Beispielbild Ferienhaus" loading="lazy" width={1200} height={675} />
        <span className="fewo-card-ad">Anzeige</span>
      </span>
      <span className="fewo-card-body">
        <span className="fewo-card-title">{heading}</span>
        <span className="fewo-card-text">{body}</span>
        <span className="fewo-card-btn">Bei FeWo-direkt ansehen<ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" /></span>
        <span className="fewo-tm">FeWo-direkt ist eine Marke von Expedia, Inc.</span>
      </span>
    </a>
  );
}

const CSS = `
.fewo-card{display:flex;flex-direction:column;background:#fff;border:1px solid #FED7AA;border-radius:18px;overflow:hidden;text-decoration:none;color:#0F172A;margin-bottom:16px;transition:border-color .15s,box-shadow .15s}
.fewo-card:hover{border-color:#FDBA74;box-shadow:0 10px 24px rgba(194,65,12,.08)}
.fewo-card-top{position:relative;display:block;aspect-ratio:16/9;background:#FED7AA}
.fewo-card-top img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fewo-card-ad{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.94);color:#475569;font-size:11px;font-weight:600;border-radius:6px;padding:2px 7px}
.fewo-card-body{display:flex;flex-direction:column;gap:8px;padding:16px 18px 18px}
.fewo-card-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:16px;font-weight:700}
.fewo-card-text{font-size:13.5px;line-height:1.55;color:#475569}
.fewo-card-btn{margin-top:6px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;background:#C2410C;color:#fff;font-size:14px;font-weight:700;padding:0 14px;text-align:center}
.fewo-card:hover .fewo-card-btn{background:#9A3412}
@media (max-width:959px){
  .fewo-card-compact{flex-direction:row;align-items:stretch}
  .fewo-card-compact .fewo-card-top{aspect-ratio:auto;width:34%;min-width:110px;flex-shrink:0}
  .fewo-card-compact .fewo-card-body{padding:14px 16px 16px}
}
@media (max-width:420px){
  .fewo-card-compact{flex-direction:column}
  .fewo-card-compact .fewo-card-top{width:100%;aspect-ratio:16/9}
}
.fewo-banner{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px 16px;align-items:start;padding:clamp(16px,3vw,24px);border-radius:20px;background:linear-gradient(135deg,#FFF7ED 0%,#FFFBEB 100%);border:1px solid #FED7AA;text-decoration:none;color:#7C2D12;transition:box-shadow .15s}
.fewo-banner:hover{box-shadow:0 12px 28px rgba(194,65,12,.1)}
.fewo-banner-icon{width:48px;height:48px;border-radius:14px;background:#FFEDD5;border:1px solid #FDBA74;color:#C2410C;display:flex;align-items:center;justify-content:center}
.fewo-banner-body{display:flex;flex-direction:column;gap:4px;min-width:0}
.fewo-banner-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(16px,2.2vw,19px);font-weight:800;line-height:1.3}
.fewo-banner-text{font-size:14px;line-height:1.6;color:#9A3412}
.fewo-banner-cta{grid-column:1 / -1;display:flex;flex-direction:column;align-items:stretch;gap:6px}
.fewo-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:11px 20px;border-radius:12px;background:linear-gradient(135deg,#EA580C,#F97316);color:#fff;font-size:14px;font-weight:700;white-space:nowrap;box-shadow:0 8px 20px rgba(234,88,12,.25)}
.fewo-tm{grid-column:1 / -1;font-size:10.5px;color:#94A3B8;line-height:1.4;text-align:center}
.fewo-ad{font-size:11px;font-weight:600;color:#9A3412;opacity:.75;text-align:center}
@media (min-width:760px){
  .fewo-banner{grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:center}
  .fewo-banner-cta{grid-column:auto;align-items:center}
}
`;
