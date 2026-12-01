'use client';

import { useEffect } from 'react';

// Bereits gezählte Artikel – nur im Arbeitsspeicher dieses Tabs, nichts wird auf dem Gerät gespeichert
// (keine Cookies, kein localStorage → keine Einwilligung nach § 25 TDDDG nötig).
const counted = new Set();

/**
 * Unsichtbare Komponente: zählt einen Aufruf pro Artikel und geöffnetem Tab.
 * Admin-Vorschauen schließt die API serverseitig aus (nur veröffentlichte Artikel).
 * Es werden keine personenbezogenen Daten gesendet – nur Artikel-ID und Kurzname.
 */
export default function BlogArticleViewTracker({ articleId, slug }) {
  useEffect(() => {
    if (!articleId || !slug || counted.has(articleId)) return;
    counted.add(articleId);
    fetch('/api/blog/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articleId, slug }),
      keepalive: true,
    }).catch(() => { /* still – darf das Lesen nie stören */ });
  }, [articleId, slug]);

  return null;
}
