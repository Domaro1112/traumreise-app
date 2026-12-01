'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// Hinweis für angemeldete Admins: Der Wartungsmodus ist an, Besucher sehen die Wartungsseite.
// Das Signal kommt als kurzlebiges Cookie „ape_maint“ aus proxy.ts – nur für Angemeldete.
const hasFlag = () => {
  try { return document.cookie.split('; ').some(c => c === 'ape_maint=1'); } catch { return false; }
};

export default function MaintenanceBanner() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const check = () => setOn(hasFlag());
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, [pathname]);

  const show = on && !pathname?.startsWith('/admin') && pathname !== '/wartung';

  useEffect(() => {
    document.documentElement.classList.toggle('ape-maint', show);
    return () => document.documentElement.classList.remove('ape-maint');
  }, [show]);

  if (!show) return null;
  return (
    <div className="ape-maint-bar" role="status">
      <span className="ape-maint-dot" aria-hidden="true" />
      <span className="ape-maint-text"><strong>Wartungsmodus aktiv</strong><span className="ape-maint-long"> – Besucher sehen gerade die Wartungsseite, nur du siehst die Website.</span></span>
      <a href="/admin/einstellungen">Ausschalten</a>
      <style>{`
        .ape-maint-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 1000; height: 34px; padding: 0 12px; padding-left: max(12px, env(safe-area-inset-left)); padding-right: max(12px, env(safe-area-inset-right)); display: flex; align-items: center; justify-content: center; gap: 10px; background: #B45309; color: #FFFFFF; font-size: 13px; line-height: 1.2; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
        .ape-maint-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
        .ape-maint-dot { width: 8px; height: 8px; border-radius: 50%; background: #FDE68A; flex-shrink: 0; animation: apeMaintBlink 1.6s ease-in-out infinite; }
        .ape-maint-bar a { flex-shrink: 0; color: #FFFFFF; font-weight: 800; text-decoration: underline; text-underline-offset: 2px; padding: 6px 2px; }
        @keyframes apeMaintBlink { 50% { opacity: .35; } }
        html.ape-maint body { padding-top: 34px; }
        html.ape-maint header { top: 34px !important; }
        @media (max-width: 640px) { .ape-maint-long { display: none; } }
        @media (prefers-reduced-motion: reduce) { .ape-maint-dot { animation: none; } }
      `}</style>
    </div>
  );
}
