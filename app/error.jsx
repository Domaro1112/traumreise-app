'use client';

import { useEffect } from 'react';
import Link from 'next/link';

// Wird angezeigt, wenn auf einer Seite ein unerwarteter Fehler passiert
export default function ErrorPage({ error, reset }) {
  useEffect(() => { console.error('[Seitenfehler]', error); }, [error]);

  return (
    <main style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 20px', background: 'linear-gradient(180deg, #F0F9FF 0%, #FFFFFF 70%)' }}>
      <div style={{ maxWidth: '520px', textAlign: 'center' }}>
        <img src="/images/404/affe-404.jpg" alt="" aria-hidden="true" width={160} height={160}
          style={{ width: '160px', height: '160px', borderRadius: '50%', objectFit: 'cover', boxShadow: '0 16px 50px rgba(14,165,233,0.22)', marginBottom: '24px' }} />
        <h1 style={{ fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)', fontSize: 'clamp(26px, 5vw, 36px)', fontWeight: 800, color: '#0F172A', margin: '0 0 12px', lineHeight: 1.2 }}>
          Ups, da ist etwas schiefgelaufen.
        </h1>
        <p style={{ fontSize: '16px', color: '#475569', lineHeight: 1.7, margin: '0 0 26px' }}>
          Die Seite konnte gerade nicht geladen werden. Versuch es bitte noch einmal – meistens klappt es beim zweiten Mal.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => reset()} style={{ padding: '14px 26px', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #0EA5E9, #06B6D4)', color: '#FFFFFF', fontWeight: 700, fontSize: '15px', cursor: 'pointer', fontFamily: 'inherit' }}>
            Erneut versuchen
          </button>
          <Link href="/" style={{ padding: '14px 26px', borderRadius: '14px', background: '#FFFFFF', border: '1.5px solid #E2E8F0', color: '#0F172A', fontWeight: 700, fontSize: '15px', textDecoration: 'none' }}>
            Zur Startseite
          </Link>
        </div>
      </div>
    </main>
  );
}
