'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { NOTIFY_SOURCES, SINCE_KEYS, SEEN_STORAGE_KEY } from '@/lib/admin-notifications';

const POLL_MS = 60 * 1000;

function readSeen() {
  try { return JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || '{}') || {}; } catch { return {}; }
}
function writeSeen(seen) {
  try { localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(seen)); } catch { /* ohne Speicher */ }
}

/** Lädt die Admin-Benachrichtigungen, merkt „gesehen“ und aktualisiert jede Minute. */
export default function useAdminNotifications() {
  const pathname = usePathname();
  const [data, setData] = useState({ total: 0, sources: NOTIFY_SOURCES.map(s => ({ ...s, count: 0 })), items: [] });
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const seen = readSeen();
      const qs = SINCE_KEYS.filter(k => seen[k]).map(k => `since_${k}=${encodeURIComponent(seen[k])}`).join('&');
      const res = await fetch(`/api/admin/notifications${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
      if (res.ok) setData(await res.json());
    } catch { /* still weiter */ } finally {
      busy.current = false;
    }
  }, []);

  // Beim Öffnen einer Seite „seit letztem Besuch“-Zähler dieser Seite zurücksetzen
  useEffect(() => {
    const src = NOTIFY_SOURCES.find(s => s.kind === 'since' && pathname?.startsWith(s.href));
    if (src) writeSeen({ ...readSeen(), [src.key]: new Date().toISOString() });
    load();
  }, [pathname, load]);

  useEffect(() => {
    const id = setInterval(load, POLL_MS);
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(id); window.removeEventListener('focus', onFocus); };
  }, [load]);

  // Anzahl im Browser-Tab, z. B. „(3) Admin“
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, '');
    document.title = data.total > 0 ? `(${data.total}) ${base}` : base;
  }, [data.total, pathname]);

  const markAllSeen = useCallback(() => {
    const now = new Date().toISOString();
    writeSeen({ ...readSeen(), ...Object.fromEntries(SINCE_KEYS.map(k => [k, now])) });
    load();
  }, [load]);

  const badges = Object.fromEntries(data.sources.filter(s => s.count > 0).map(s => [s.href, s.count]));
  return { ...data, badges, markAllSeen, reload: load };
}
