// ─────────────────────────────────────────────────────────────────────────────
// IndexNow: meldet neue, geänderte oder entfernte Seiten sofort an Bing
// (und weitere Suchmaschinen wie Yandex, Seznam, Naver). Google nimmt nicht teil.
// Der Schlüssel ist öffentlich und liegt als public/<KEY>.txt auf der Website –
// so prüfen die Suchmaschinen, dass die Meldung wirklich von apearound.de kommt.
// Gemeldet wird nur in der Live-Umgebung (Vercel Production), nie lokal oder in Vorschauen.
// ─────────────────────────────────────────────────────────────────────────────

import { SITE_URL } from '@/lib/site-config';

export const INDEXNOW_KEY = '0d9064d2f77cc00c425d6d78dd4ceba8';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_PER_REQUEST = 10000;

function isLive() {
  if (process.env.INDEXNOW_DISABLED === '1') return false;
  return process.env.VERCEL_ENV === 'production';
}

/** Pfade oder volle Adressen → eindeutige, absolute URLs von apearound.de */
export function toIndexNowUrls(items) {
  const base = SITE_URL.replace(/\/+$/, '');
  const host = new URL(base).host;
  const out = new Set();
  for (const raw of [].concat(items ?? [])) {
    if (!raw || typeof raw !== 'string') continue;
    try {
      const url = new URL(raw.startsWith('http') ? raw : `${base}${raw.startsWith('/') ? '' : '/'}${raw}`);
      if (url.host !== host) continue; // nur eigene Seiten melden
      url.hash = '';
      out.add(url.toString());
    } catch { /* ungültige Adresse überspringen */ }
  }
  return [...out];
}

/**
 * Seiten melden. Wirft nie einen Fehler – ein Ausfall von IndexNow darf das
 * Speichern im Admin nicht stören. Gibt { sent, status } zurück.
 * Mit force=true wird auch außerhalb der Live-Umgebung gemeldet (Admin-Knopf).
 */
export async function pingIndexNow(items, { force = false } = {}) {
  const urls = toIndexNowUrls(items);
  if (!urls.length) return { sent: 0, skipped: 'keine Adressen' };
  if (!force && !isLive()) return { sent: 0, skipped: 'nicht live' };

  const base = SITE_URL.replace(/\/+$/, '');
  const host = new URL(base).host;
  let sent = 0;
  let status = 0;
  for (let i = 0; i < urls.length; i += MAX_PER_REQUEST) {
    const urlList = urls.slice(i, i + MAX_PER_REQUEST);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${base}/${INDEXNOW_KEY}.txt`, urlList }),
        signal: AbortSignal.timeout(8000),
        cache: 'no-store',
      });
      status = res.status;
      // 200 = angenommen, 202 = angenommen (Schlüssel wird noch geprüft)
      if (res.ok) sent += urlList.length;
      else console.warn('[indexnow] Antwort', res.status);
    } catch (err) {
      console.warn('[indexnow] nicht erreichbar:', err instanceof Error ? err.message : err);
    }
  }
  return { sent, status };
}
