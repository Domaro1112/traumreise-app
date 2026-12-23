'use client';

// Hotel-Name im Artikeltext: Am Computer öffnet sich beim Darüberfahren eine kleine Kachel,
// am Handy beim Antippen ein Feld von unten. Erst der Button in der Kachel führt zum Anbieter.
// Die Kachel öffnet sich nie von allein (kein Pop-up, keine Layer-Werbung).

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2, MapPin, X, ArrowRight } from 'lucide-react';

const CARD_W = 290;

function HotelCard({ name, place, image, isExample, href, cta, titleId, onClose, sheet }) {
  return (
    <span className={sheet ? 'hh-card hh-card-sheet' : 'hh-card'}>
      <span className="hh-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={isExample ? 'Beispielbild Hotel' : (place ? `Hotel in ${place}` : 'Hotel')} loading="lazy" decoding="async" />
        {isExample && <span className="hh-example">Beispielbild</span>}
        {sheet && (
          <button type="button" className="hh-close" onClick={onClose} aria-label="Schließen">
            <X size={18} strokeWidth={2.4} />
          </button>
        )}
      </span>
      <span className="hh-body">
        <span className="hh-kicker">Anzeige · Hotel-Tipp</span>
        <strong id={titleId} className="hh-name">{name}</strong>
        {place ? (
          <span className="hh-place"><MapPin size={13} strokeWidth={2.4} aria-hidden="true" />{place}</span>
        ) : null}
        <a className="hh-btn" href={href} target="_blank" rel="sponsored nofollow noopener">
          {cta}*<ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" />
        </a>
        <span className="hh-note">*Affiliate-Link: Bei einer Buchung erhalten wir eine Provision. Für dich entstehen keine Mehrkosten.</span>
      </span>
    </span>
  );
}

export default function HotelHoverLink({ text, place, image, isExample, href, cta }) {
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pos, setPos] = useState({ left: 0, above: false });
  const wrapRef = useRef(null);
  const timer = useRef(null);
  const titleId = useId();

  const canHover = () => typeof window !== 'undefined'
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const place_ = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = Math.min(CARD_W, vw - 24);
    // Kachel unter dem Wort, aber immer ganz im sichtbaren Bereich
    let left = 0;
    if (r.left + w > vw - 12) left = vw - 12 - w - r.left;
    if (r.left + left < 12) left = 12 - r.left;
    const above = r.bottom + 380 > window.innerHeight && r.top > 400;
    setPos({ left, above });
  }, []);

  const show = () => { clearTimeout(timer.current); place_(); setSheet(false); setOpen(true); };
  const hideSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 220); };

  const onEnter = () => {
    if (!canHover()) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(show, 120);
  };

  const onClick = () => {
    if (canHover()) { open && !sheet ? setOpen(false) : show(); return; }
    setSheet(true);
    setOpen(true);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    const onScroll = () => { if (!sheet) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll); };
  }, [open, sheet]);

  const cardProps = { name: text, place, image, isExample, href, cta, titleId, onClose: () => setOpen(false) };

  return (
    <span className="hh-wrap" ref={wrapRef} onMouseEnter={onEnter} onMouseLeave={() => canHover() && hideSoon()}>
      <style href="hotel-hover-link" precedence="default">{CSS}</style>
      <button
        type="button"
        className="hh-trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={onClick}
        onFocus={() => { if (canHover()) show(); }}
      >
        {text}
        <Building2 size={14} strokeWidth={2.2} aria-hidden="true" className="hh-icon" />
      </button>

      {open && !sheet && (
        <span
          className={pos.above ? 'hh-pop hh-pop-above' : 'hh-pop'}
          style={{ left: pos.left }}
          role="dialog"
          aria-labelledby={titleId}
          onMouseEnter={() => clearTimeout(timer.current)}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && !wrapRef.current?.contains(e.relatedTarget)) setOpen(false); }}
        >
          <HotelCard {...cardProps} />
        </span>
      )}

      {open && sheet && typeof document !== 'undefined' && createPortal(
        <div className="hh-backdrop" onClick={() => setOpen(false)}>
          <style href="hotel-hover-link" precedence="default">{CSS}</style>
          <div className="hh-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={e => e.stopPropagation()}>
            <span className="hh-grip" aria-hidden="true" />
            <HotelCard {...cardProps} sheet />
          </div>
        </div>,
        document.body,
      )}
    </span>
  );
}

const CSS = `
.hh-wrap{position:relative;display:inline}
.hh-trigger{display:inline;font:inherit;color:#0369A1;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit;border-bottom:2px dotted #38BDF8;line-height:inherit;font-weight:600}
.hh-trigger:hover,.hh-trigger[aria-expanded="true"]{color:#075985;border-bottom-color:#0284C7}
.hh-trigger:focus-visible{outline:2px solid #0EA5E9;outline-offset:2px;border-radius:3px}
.hh-icon{display:inline-block;vertical-align:-2px;margin-left:3px;color:#0EA5E9}
.hh-pop{position:absolute;top:calc(100% + 8px);z-index:60;width:${CARD_W}px;max-width:calc(100vw - 24px);display:block}
.hh-pop-above{top:auto;bottom:calc(100% + 8px)}
.hh-card{display:block;background:#fff;border:1px solid #E0F2FE;border-radius:18px;overflow:hidden;box-shadow:0 18px 40px rgba(15,23,42,.16),0 4px 12px rgba(14,165,233,.10);text-align:left;font-weight:400}
.hh-img{position:relative;display:block;height:140px;background:#E0F2FE}
.hh-img img{width:100%;height:100%;object-fit:cover;display:block}
.hh-example{position:absolute;left:10px;bottom:10px;font-size:11px;font-weight:600;color:#fff;background:rgba(15,23,42,.55);border-radius:6px;padding:3px 7px}
.hh-close{position:absolute;top:10px;right:10px;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#0F172A;cursor:pointer}
.hh-body{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px 16px 16px}
.hh-kicker{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#0EA5E9}
.hh-name{font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:17px;font-weight:700;color:#0F172A;line-height:1.3}
.hh-place{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:#64748B;line-height:1.4}
.hh-place svg{flex-shrink:0;color:#94A3B8}
.hh-btn{margin-top:10px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 18px;min-height:44px;border-radius:12px;background:linear-gradient(135deg,#0EA5E9 0%,#0284C7 100%);color:#fff;font-size:14px;font-weight:700;text-decoration:none;box-shadow:0 6px 18px rgba(14,165,233,.28);font-family:var(--font-heading,"Poppins",system-ui,sans-serif)}
.hh-btn:hover{filter:brightness(1.05)}
.hh-btn:focus-visible{outline:2px solid #0369A1;outline-offset:2px}
.hh-note{margin-top:8px;font-size:11px;line-height:1.45;color:#94A3B8}
.hh-backdrop{position:fixed;inset:0;z-index:1000;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center;animation:hh-fade .18s ease-out}
.hh-sheet{font-family:inherit;width:100%;max-width:480px;background:#fff;border-radius:22px 22px 0 0;padding:8px 0 calc(8px + env(safe-area-inset-bottom));animation:hh-up .22s ease-out;max-height:90vh;overflow-y:auto}
.hh-grip{display:block;width:40px;height:4px;border-radius:2px;background:#CBD5E1;margin:2px auto 10px}
.hh-card-sheet{border:0;border-radius:0;box-shadow:none}
.hh-card-sheet .hh-img{height:170px;margin:0 14px;border-radius:16px;overflow:hidden}
.hh-card-sheet .hh-btn{align-self:stretch}
@keyframes hh-fade{from{opacity:0}to{opacity:1}}
@keyframes hh-up{from{transform:translateY(24px);opacity:.6}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.hh-backdrop,.hh-sheet{animation:none}}
`;
