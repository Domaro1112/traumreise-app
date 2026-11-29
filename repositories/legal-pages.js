import { createServerClient } from '@/lib/supabase/server';
import { LEGAL_PAGES, LEGAL_SLUGS } from '@/lib/legal-pages';
import { LEGAL_DEFAULTS } from '@/lib/legal-defaults';

// Rechtstexte aus der Tabelle legal_pages. Fehlt eine Zeile (oder die Tabelle),
// gilt der Standardtext aus lib/legal-defaults.js.

let _cache = null;
let _cacheTime = 0;
const TTL = 60 * 1000;

async function loadAll() {
  if (_cache && Date.now() - _cacheTime < TTL) return _cache;
  const supabase = createServerClient();
  const { data, error } = await supabase.from('legal_pages').select('slug, title, content, stand, updated_at');
  if (error) throw new Error(error.message);
  _cache = Object.fromEntries((data ?? []).map(r => [r.slug, r]));
  _cacheTime = Date.now();
  return _cache;
}

function merge(page, row) {
  return {
    slug: page.slug,
    path: page.path,
    title: row?.title?.trim() || page.title,
    content: row?.content ?? LEGAL_DEFAULTS[page.slug] ?? '',
    stand: row?.stand?.trim() || '',
    updatedAt: row?.updated_at ?? null,
    custom: !!row,
  };
}

/** Rechtstext für die öffentliche Seite – fällt bei Fehlern still auf den Standardtext zurück. */
export async function getLegalPage(slug) {
  const page = LEGAL_PAGES.find(p => p.slug === slug);
  if (!page) return null;
  try {
    const all = await loadAll();
    return merge(page, all[slug]);
  } catch {
    return merge(page, null);
  }
}

/** Alle Rechtstexte für den Admin (wirft bei fehlender Tabelle). */
export async function listLegalPagesAdmin() {
  _cache = null;
  const all = await loadAll();
  return LEGAL_PAGES.map(p => ({ ...merge(p, all[p.slug]), defaultContent: LEGAL_DEFAULTS[p.slug] ?? '', defaultTitle: p.title }));
}

export async function saveLegalPage(slug, { title, content, stand }) {
  if (!LEGAL_SLUGS.includes(slug)) throw new Error('Unbekannte Seite.');
  const supabase = createServerClient();
  const { error } = await supabase.from('legal_pages').upsert({
    slug,
    title: String(title ?? '').slice(0, 200),
    content: String(content ?? '').slice(0, 200000),
    stand: String(stand ?? '').slice(0, 100),
    updated_at: new Date().toISOString(),
  }, { onConflict: 'slug' });
  if (error) throw new Error(error.message);
  _cache = null;
}

export async function resetLegalPage(slug) {
  if (!LEGAL_SLUGS.includes(slug)) throw new Error('Unbekannte Seite.');
  const supabase = createServerClient();
  const { error } = await supabase.from('legal_pages').delete().eq('slug', slug);
  if (error) throw new Error(error.message);
  _cache = null;
}
