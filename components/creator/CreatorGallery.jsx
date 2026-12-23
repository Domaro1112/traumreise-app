'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Images, MessageSquareText } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Galerie im Creator-Profil: Mosaik mit höchstens 5 Bildern, ab dem 6. Bild
// eine Kachel „+N“. Ein Klick öffnet die Vollbild-Ansicht mit Bildtext,
// Pfeilen, Wischen (Handy) und Vorschaubildern.
// ─────────────────────────────────────────────────────────────────────────────

const SHOWN = 5;

export default function CreatorGallery({ items = [], name = '' }) {
  const [open, setOpen] = useState(-1);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const touch = useRef(null);
  const thumbs = useRef(null);
  const count = items.length;
  const visible = items.slice(0, SHOWN);
  const more = count - SHOWN;

  const show = useCallback(i => { lastFocus.current = document.activeElement; setOpen(i); }, []);
  const close = useCallback(() => { setOpen(-1); lastFocus.current?.focus?.(); }, []);
  const go = useCallback(d => setOpen(i => (i + d + count) % count), [count]);

  useEffect(() => {
    if (open < 0) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, close, go]);

  // Aktives Vorschaubild sichtbar halten
  useEffect(() => {
    if (open < 0) return;
    thumbs.current?.querySelector(`[data-i="${open}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [open]);

  if (!count) return null;
  const cur = open >= 0 ? items[open] : null;

  return (
    <>
      <style>{CSS}</style>
      <div className={`cp-gallery n${Math.min(count, SHOWN)}`}>
        {visible.map((it, i) => {
          const isMore = i === SHOWN - 1 && more > 0;
          return (
            <button
              key={it.src}
              type="button"
              className="cp-gal"
              onClick={() => show(i)}
              aria-label={isMore ? `Alle ${count} Bilder ansehen` : it.caption ? `Bild ${i + 1} öffnen: ${it.caption}` : `Bild ${i + 1} von ${count} öffnen`}
            >
              <img src={it.src} alt={it.caption || ''} loading="lazy" />
              {it.caption && !isMore && <span className="cg-hint" aria-hidden="true"><MessageSquareText size={15} /></span>}
              {isMore && (
                <span className="cg-more" aria-hidden="true">
                  <strong>+{more + 1}</strong>
                  <span>Alle {count} Bilder</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {count > SHOWN && (
        <button type="button" className="cg-all" onClick={() => show(0)}><Images size={18} aria-hidden="true" />Alle {count} Bilder ansehen</button>
      )}

      {cur && (
        <div
          className="cg-box"
          role="dialog"
          aria-modal="true"
          aria-label={`Bilder von ${name}`}
          onClick={e => { if (e.target === e.currentTarget) close(); }}
          onTouchStart={e => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={e => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            touch.current = null;
            if (Math.abs(dx) > 50 && count > 1) go(dx < 0 ? 1 : -1);
          }}
        >
          <div className="cg-top">
            <span className="cg-count">{open + 1} / {count}</span>
            <button ref={closeRef} type="button" className="cg-btn" onClick={close} aria-label="Schließen"><X size={24} aria-hidden="true" /></button>
          </div>

          <figure className="cg-fig" onClick={e => { if (e.target === e.currentTarget) close(); }}>
            <img key={cur.src} src={cur.src} alt={cur.caption || `Bild ${open + 1} von ${name}`} className="cg-img" />
            {cur.caption && <figcaption className="cg-cap">{cur.caption}</figcaption>}
          </figure>

          {count > 1 && (
            <>
              <button type="button" className="cg-btn cg-nav is-prev" onClick={() => go(-1)} aria-label="Vorheriges Bild"><ChevronLeft size={28} aria-hidden="true" /></button>
              <button type="button" className="cg-btn cg-nav is-next" onClick={() => go(1)} aria-label="Nächstes Bild"><ChevronRight size={28} aria-hidden="true" /></button>
              <div className="cg-thumbs" ref={thumbs}>
                {items.map((it, i) => (
                  <button key={it.src} type="button" data-i={i} className={`cg-thumb${i === open ? ' is-on' : ''}`} onClick={() => setOpen(i)} aria-label={`Bild ${i + 1}`} aria-current={i === open ? 'true' : undefined}>
                    <img src={it.src} alt={`Bild ${i + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

const CSS = `
.cp-gal{position:relative;display:block;padding:0;border:0;cursor:zoom-in;font:inherit;color:inherit}
.cp-gal:focus-visible{outline:3px solid #0EA5E9;outline-offset:3px}
.cg-hint{position:absolute;left:12px;bottom:12px;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.92);color:#0F172A;box-shadow:0 4px 12px rgba(0,0,0,.15)}
.cg-more{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:rgba(11,19,36,.58);color:#fff;backdrop-filter:blur(2px);transition:background .2s}
.cp-gal:hover .cg-more{background:rgba(11,19,36,.7)}
.cg-more strong{font-family:var(--font-heading,Poppins),sans-serif;font-size:34px;font-weight:700;line-height:1}
.cg-more span{font-size:14px;font-weight:600}
.cg-all{margin-top:16px;min-height:48px;display:inline-flex;align-items:center;gap:8px;padding:0 20px;border-radius:12px;border:1px solid #E2E8F0;background:#fff;color:#0F172A;font:600 15px/1 var(--font-body,Inter),sans-serif;cursor:pointer;transition:border-color .2s,box-shadow .2s}
.cg-all:hover{border-color:#CBD5E1;box-shadow:0 6px 16px rgba(15,23,42,.08)}
.cg-box{position:fixed;inset:0;z-index:2000;background:rgba(6,10,20,.96);display:flex;flex-direction:column;color:#fff;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);animation:cgIn .2s ease-out}
@keyframes cgIn{from{opacity:0}to{opacity:1}}
.cg-top{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;flex-shrink:0}
.cg-count{font-size:14px;font-weight:600;color:#CBD5E1;padding-left:8px}
.cg-btn{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;border:0;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;transition:background .2s}
.cg-btn:hover{background:rgba(255,255,255,.2)}
.cg-btn:focus-visible{outline:3px solid #38BDF8;outline-offset:2px}
.cg-fig{flex:1;min-height:0;margin:0;padding:0 84px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
.cg-img{max-width:100%;max-height:calc(100% - 70px);object-fit:contain;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.cg-cap{max-width:720px;text-align:center;font-size:16px;line-height:1.55;color:#E2E8F0}
.cg-nav{position:absolute;top:50%;margin-top:-24px}
.cg-nav.is-prev{left:20px}
.cg-nav.is-next{right:20px}
.cg-thumbs{display:flex;gap:8px;overflow-x:auto;padding:14px 16px 18px;justify-content:safe center;flex-shrink:0;scrollbar-width:none}
.cg-thumbs::-webkit-scrollbar{display:none}
.cg-thumb{flex:0 0 64px;height:64px;padding:0;border:2px solid transparent;border-radius:10px;overflow:hidden;background:#1E293B;cursor:pointer;opacity:.55;transition:opacity .2s,border-color .2s}
.cg-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.cg-thumb.is-on{opacity:1;border-color:#fff}
.cg-thumb:hover{opacity:.9}
@media (max-width:640px){
  .cg-hint{left:8px;bottom:8px;width:28px;height:28px}
  .cg-more strong{font-size:26px}
  .cg-more span{font-size:12.5px}
  .cg-all{width:100%;justify-content:center}
  .cg-fig{padding:0 12px}
  .cg-img{border-radius:8px}
  .cg-cap{font-size:15px;padding:0 8px}
  .cg-nav{display:none}
  .cg-thumb{flex-basis:52px;height:52px}
}
@media (prefers-reduced-motion:reduce){.cg-box{animation:none}}
`;
