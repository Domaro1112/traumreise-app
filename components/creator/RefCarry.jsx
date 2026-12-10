'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// ── Creator-Programm: Ref-Code ohne Cookie weitergeben ───────────────────────
// Kommt ein Besucher über einen Creator-Link (?ref=code), merken wir uns den
// Code nur im Arbeitsspeicher der geöffneten Seite – kein Cookie, kein
// localStorage. Beim Weiterklicken bleibt ?ref= in der Adresse, und Links zu
// Partnern (/go/…) bekommen den Code mit. So wird ein Partner-Klick dem
// Creator zugeordnet, solange der Besucher auf ApeAround bleibt.

const REF_RE = /^[a-z0-9-]{2,30}$/;
const SKIP = /^\/(admin|creator-hub|creator-onboarding|api)(\/|$)/;
let current = null;

function withRef(href) {
  try {
    const u = new URL(href, window.location.href);
    if (u.origin !== window.location.origin || SKIP.test(u.pathname) || u.searchParams.has('ref')) return null;
    u.searchParams.set('ref', current);
    return u.toString();
  } catch {
    return null;
  }
}

export default function RefCarry() {
  const pathname = usePathname();

  // Code aus der Adresse übernehmen bzw. nach einem Seitenwechsel wieder anhängen
  useEffect(() => {
    if (SKIP.test(pathname || '')) return;
    const url = new URL(window.location.href);
    const ref = url.searchParams.get('ref')?.toLowerCase();
    if (ref && REF_RE.test(ref)) { current = ref; return; }
    if (current) {
      url.searchParams.set('ref', current);
      window.history.replaceState(null, '', url.toString());
    }
  }, [pathname]);

  // Klicks auf normale Links (auch /go/… mit rel="noreferrer") um den Code ergänzen
  useEffect(() => {
    const onClick = e => {
      if (!current) return;
      const a = e.target?.closest?.('a[href]');
      if (!a) return;
      const next = withRef(a.getAttribute('href'));
      if (next) a.setAttribute('href', next);
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);

  return null;
}
