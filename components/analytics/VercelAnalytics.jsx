'use client';

import { Analytics } from '@vercel/analytics/next';

// Vercel Web Analytics (cookielos, siehe Datenschutzerklärung „Reichweitenmessung“).
// Bevor ein Aufruf an Vercel geht, werden persönliche Adressen entfernt:
// • Admin-, Login- und Creator-Bereiche werden gar nicht gezählt.
// • Persönliche Reiseauswertungen (/traumreise/<id>) nur als /traumreise/[id].
// • Von den URL-Parametern bleiben nur ref (Creator-Code) und utm_* (Kampagnen) erhalten.
const SKIP = /^\/(admin|access|wartung|creator-hub|creator-onboarding|creator-login)(\/|$)/;
const KEEP_PARAM = /^(ref|utm_(source|medium|campaign|term|content))$/;

function redact(event) {
  try {
    const u = new URL(event.url);
    if (SKIP.test(u.pathname)) return null;
    u.pathname = u.pathname
      .replace(/^\/traumreise\/[^/]+/, '/traumreise/[id]')
      .replace(/^\/traumreise-ergebnis\/[^/]+/, '/traumreise-ergebnis/[id]');
    for (const key of [...u.searchParams.keys()]) {
      if (!KEEP_PARAM.test(key)) u.searchParams.delete(key);
    }
    u.hash = '';
    return { ...event, url: u.toString() };
  } catch {
    return null;
  }
}

export default function VercelAnalytics() {
  return <Analytics beforeSend={redact} />;
}
