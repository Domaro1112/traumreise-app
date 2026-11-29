'use client';

import { useEffect } from 'react';

// Leiste über der Packliste (wird nicht mitgedruckt) und Anpassung der Blattgröße ans Handy
export default function PrintToolbar({ back }) {
  useEffect(() => {
    const fit = () => {
      const sheetPx = 210 * 96 / 25.4; // A4-Breite in Pixel
      const w = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth, window.screen?.width || window.innerWidth);
      const f = Math.min(1, (w - 16) / sheetPx);
      document.documentElement.style.setProperty('--pl-fit', String(Math.round(f * 1000) / 1000));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <div className="pl-toolbar" style={{ maxWidth: '210mm', margin: '0 auto 14px', padding: '0 8px', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <a href={back} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 16px', borderRadius: '12px', background: '#FFFFFF', border: '1.5px solid #CBD5E1', color: '#334155', fontWeight: 600, fontSize: '14px', textDecoration: 'none' }}>
        ← Zurück zur Traumreise
      </a>
      <button type="button" onClick={() => window.print()} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '0 20px', borderRadius: '12px', border: 'none', background: '#0EA5E9', color: '#FFFFFF', fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
        Drucken oder als PDF speichern
      </button>
    </div>
  );
}
