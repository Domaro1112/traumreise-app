'use client';

// Ladeanzeige für Seitenwechsel: Sobald ein interner Link angeklickt wird,
// erscheint oben ein Ladebalken; dauert es länger, zusätzlich ein kleiner
// Hinweis „Seite lädt …“. Beides verschwindet, sobald die neue Seite da ist.
// Programmatische Wechsel (router.push) melden sich über startNavProgress().

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const EVENT = 'ape:nav-start';
const SHOW_DELAY = 90;      // ms – sehr schnelle Wechsel ohne Flackern
const HINT_DELAY = 700;     // ms – ab hier zusätzlich „Seite lädt …“
const FAILSAFE = 12000;     // ms – spätestens dann wieder ausblenden

/** Vor router.push() aufrufen, damit die Ladeanzeige sofort erscheint. */
export function startNavProgress() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT));
}

// Vergleich ohne ?ref= (wird von RefCarry angehängt) und ohne #Anker
function routeKey(url) {
  const u = new URL(url, window.location.href);
  u.searchParams.delete('ref');
  u.searchParams.sort();
  return `${u.pathname}?${u.searchParams.toString()}`;
}

function isInternalNavigation(e) {
  // Läuft in der Capture-Phase: next/link ruft später preventDefault() auf und navigiert selbst
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
  if (!a) return false;
  if (a.target && a.target !== '_self') return false;
  if (a.hasAttribute('download') || a.getAttribute('rel')?.includes('external')) return false;
  const href = a.getAttribute('href') || '';
  if (!href || href.startsWith('#') || /^(mailto|tel|sms|javascript):/i.test(href)) return false;
  let url;
  try { url = new URL(a.href, window.location.href); } catch { return false; }
  if (url.origin !== window.location.origin) return false;
  // Weiterleitungen zu Partnern und Dateien sind keine Seiten von ApeAround
  if (/^\/(go|api)(\/|$)/.test(url.pathname) || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return false;
  return routeKey(url.href) !== routeKey(window.location.href);
}

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [state, setState] = useState('idle'); // idle | loading | done
  const [hint, setHint] = useState(false);
  const timers = useRef([]);
  const active = useRef(false);
  const finishRef = useRef(null);
  const shownKey = useRef('');

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => {
    const start = () => {
      if (active.current) return;
      active.current = true;
      clear();
      timers.current.push(
        setTimeout(() => setState('loading'), SHOW_DELAY),
        setTimeout(() => setHint(true), HINT_DELAY),
        setTimeout(() => finish(), FAILSAFE),
      );
    };
    const finish = () => {
      if (!active.current) return;
      active.current = false;
      clear();
      setHint(false);
      setState(s => (s === 'loading' ? 'done' : 'idle'));
      timers.current.push(setTimeout(() => setState('idle'), 320));
    };
    const onClick = e => { if (isInternalNavigation(e)) start(); };
    // Zurück/Vor: nur wenn sich die Seite ändert (nicht bei Sprungmarken #…)
    const onPop = () => { if (routeKey(window.location.href) !== shownKey.current) start(); };
    // Seite wird aus dem Zurück-Speicher geholt (iPhone/Safari): Anzeige zurücksetzen
    const onShow = e => { if (e.persisted) finish(); };

    document.addEventListener('click', onClick, true);
    window.addEventListener(EVENT, start);
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onShow);
    finishRef.current = finish;
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener(EVENT, start);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pageshow', onShow);
      clear();
    };
  }, []);

  // Neue Seite ist da → fertig
  const key = `${pathname}?${searchParams?.toString() ?? ''}`;
  useEffect(() => {
    shownKey.current = routeKey(window.location.href);
    finishRef.current?.();
  }, [key]);

  if (state === 'idle') return null;
  return (
    <>
      <style>{CSS}</style>
      <div className={`np-bar is-${state}`} role="progressbar" aria-label="Seite wird geladen" aria-busy={state === 'loading'}>
        <span />
      </div>
      {hint && state === 'loading' && (
        <div className="np-hint" role="status" aria-live="polite">
          <span className="np-spin" aria-hidden="true" />Seite lädt …
        </div>
      )}
    </>
  );
}

const CSS = `
.np-bar{position:fixed;top:0;left:0;right:0;height:3px;z-index:2147483600;pointer-events:none}
.np-bar span{display:block;height:100%;width:100%;transform-origin:left;background:linear-gradient(90deg,#0EA5E9,#06B6D4 60%,#F59E0B);box-shadow:0 0 10px rgba(14,165,233,.6);transform:scaleX(.08);animation:np-grow 8s cubic-bezier(.08,.6,.2,1) forwards}
.np-bar.is-done span{animation:none;transform:scaleX(1);opacity:0;transition:transform .2s ease,opacity .3s ease .1s}
@keyframes np-grow{0%{transform:scaleX(.08)}20%{transform:scaleX(.45)}60%{transform:scaleX(.75)}100%{transform:scaleX(.92)}}
.np-hint{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483600;display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:999px;background:rgba(15,23,42,.92);color:#fff;font:600 14px/1.2 var(--font-body,Inter),system-ui,sans-serif;box-shadow:0 10px 30px rgba(15,23,42,.25);pointer-events:none;animation:np-in .2s ease}
.np-spin{width:18px;height:18px;border-radius:50%;border:2.5px solid rgba(255,255,255,.3);border-top-color:#7DD3FC;animation:np-rot .7s linear infinite}
@keyframes np-rot{to{transform:rotate(360deg)}}
@keyframes np-in{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){.np-bar span{animation:none;transform:scaleX(.6)}.np-spin{animation-duration:1.6s}}
`;
