'use client';

import { useEffect, useState } from 'react';

// Hinweis am Freitext-Feld, sobald der KI-Reisefinder aktiv ist (Admin-Schalter).
// Ist er aus, erscheint nichts.
export default function KiPrivacyHint() {
  const [ki, setKi] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch('/api/traumreise/ki-status', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : { ki: false }))
      .then(d => { if (alive) setKi(Boolean(d?.ki)); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!ki) return null;
  return (
    <p style={{ margin: '8px 0 0', fontSize: '11.5px', color: '#64748B', lineHeight: 1.55 }}>
      Deine Angaben werden zur Erstellung deiner Vorschläge an einen KI-Dienst übermittelt.
      Bitte keine Namen, Kontaktdaten oder Gesundheitsangaben eintragen.{' '}
      <a href="/datenschutz" style={{ color: '#0284C7', textDecoration: 'underline' }}>Datenschutz</a>
    </p>
  );
}
