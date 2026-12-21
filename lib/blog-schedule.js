import 'server-only';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';

// ─────────────────────────────────────────────────────────────────────────────
// Geplante Veröffentlichung im Reiseblog (supabase/blog-planung.sql)
// Ein Entwurf mit scheduled_at geht automatisch online, sobald der Zeitpunkt
// erreicht ist. Aufgerufen vom Zeitplan-Job (/api/cron/newsletter und /api/cron/blog).
// ─────────────────────────────────────────────────────────────────────────────

/** Seiten neu aufbauen, damit der Artikel sofort überall erscheint. */
export function revalidateBlog(slug) {
  try {
    revalidatePath('/');
    revalidatePath('/reiseblog');
    revalidatePath('/sitemap.xml');
    if (slug) revalidatePath(`/reiseblog/${slug}`);
  } catch { /* außerhalb eines Requests egal */ }
}

/** Fällige Entwürfe veröffentlichen. Gibt die Anzahl zurück. */
export async function publishDueBlogArticles() {
  const supabase = createServerClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('blog_articles')
    .select('id, slug, published_at, scheduled_at')
    .eq('status', 'draft')
    .not('scheduled_at', 'is', null)
    .lte('scheduled_at', now)
    .limit(20);
  if (error) return { published: 0, missing: /scheduled_at/.test(error.message) };

  let published = 0;
  for (const a of data ?? []) {
    const { error: upErr } = await supabase
      .from('blog_articles')
      .update({ status: 'published', published_at: a.published_at ?? a.scheduled_at, scheduled_at: null, updated_at: now })
      .eq('id', a.id)
      .eq('status', 'draft'); // nicht doppelt, falls inzwischen von Hand veröffentlicht
    if (!upErr) { published++; revalidateBlog(a.slug); }
  }
  return { published };
}
