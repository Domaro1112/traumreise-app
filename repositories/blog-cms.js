import 'server-only';
import { createServerClient } from '@/lib/supabase/server';
import { calculateSeoScore, calculateLlmoScore } from '@/lib/blog-scores';
import { cdnDeep } from '@/lib/image-cdn';

// ─────────────────────────────────────────────────────────────────────────────
// Shape mapper: DB row (snake_case) → public article shape (camelCase)
// Must match the shape consumed by BlogPageClient, ArticleSidebar, etc.
// ─────────────────────────────────────────────────────────────────────────────
function dbToPublic(row) {
  if (!row) return null;
  return {
    // identity
    id:           row.id,
    slug:         row.slug,
    title:        row.title         ?? '',
    excerpt:      row.excerpt       ?? '',
    category:     row.category      ?? '',
    destination:  row.destination   ?? '',
    country:      row.country       ?? '',
    // media
    imageUrl:        row.cover_image_url || row.hero_image_url || '',
    coverImageUrl:   row.cover_image_url ?? '',
    heroImageUrl:    row.hero_image_url  ?? '',
    // meta
    date:          row.date          ?? '',
    lastUpdated:   row.last_updated  ?? row.updated_at ?? '',
    readingTime:   row.reading_time  ?? '',
    author:        row.author        ?? '',
    authorBio:     row.author_bio    ?? '',
    tags:          Array.isArray(row.tags) ? row.tags : [],
    featured:      row.featured      ?? false,
    // status
    status:        row.status        ?? 'draft',
    publishedAt:   row.published_at  ?? null,
    createdAt:     row.created_at    ?? null,
    updatedAt:     row.updated_at    ?? null,
    // content
    keyTakeaways:    row.key_takeaways    ?? [],
    tableOfContents: row.table_of_contents ?? [],
    contentSections: row.content_sections  ?? [],
    faq:             row.faq              ?? [],
    relatedArticles: row.related_articles  ?? [],
    internalLinks:   row.internal_links    ?? [],
    // SEO
    seoTitle:       row.seo_title       ?? null,
    seoDescription: row.seo_description ?? null,
    canonicalUrl:   row.canonical_url   ?? null,
    openGraphTitle: row.open_graph_title ?? null,
    openGraphDescription: row.open_graph_description ?? null,
    openGraphImage: row.open_graph_image ?? row.cover_image_url ?? null,
    // gallery
    galleryImages: parseGallery(row.gallery_images),
    // feedback
    helpfulCount:    row.helpful_count    ?? 0,
    notHelpfulCount: row.not_helpful_count ?? 0,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin operations – full access via service_role
// ─────────────────────────────────────────────────────────────────────────────

/** All articles for the admin list (all statuses). */
export async function listBlogAdmin() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('blog_articles')
    .select('id, slug, title, category, status, featured, published_at, created_at, updated_at, helpful_count, not_helpful_count')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Admin list enriched with view counts and SEO/LLMO scores.
 * Runs exactly 2 DB queries regardless of article count (no N+1).
 */
export async function listBlogAdminWithStats() {
  const supabase = createServerClient();

  // All fields required for score calculation
  const { data: articles, error } = await supabase
    .from('blog_articles')
    .select(
      'id, slug, title, excerpt, category, destination, country, ' +
      'status, featured, published_at, created_at, updated_at, ' +
      'helpful_count, not_helpful_count, ' +
      'seo_title, seo_description, ' +
      'hero_image_url, cover_image_url, ' +
      'date, reading_time, author, tags, ' +
      'key_takeaways, faq, internal_links, content_sections'
    )
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  // Aggregated view counts via Postgres function (single query for all articles)
  const { data: viewRows } = await supabase.rpc('get_blog_view_counts');
  const viewMap = Object.fromEntries(
    (viewRows ?? []).map(v => [v.article_id, v])
  );

  // Geplante Veröffentlichung (supabase/blog-planung.sql) – fehlt die Spalte, bleibt es leer
  const { data: planRows, error: planErr } = await supabase
    .from('blog_articles').select('id, scheduled_at').not('scheduled_at', 'is', null);
  const planMap = planErr ? {} : Object.fromEntries((planRows ?? []).map(p => [p.id, p.scheduled_at]));

  return (articles ?? []).map(article => {
    const views = viewMap[article.id] ?? { total_views: 0, views_30d: 0 };
    return {
      ...article,
      scheduled_at: planMap[article.id] ?? null,
      total_views: Number(views.total_views ?? 0),
      views_30d:   Number(views.views_30d   ?? 0),
      seo_score:   calculateSeoScore(article),
      llmo_score:  calculateLlmoScore(article),
    };
  });
}

/** Full article row for the admin editor. */
export async function getBlogAdmin(id) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('blog_articles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Create a new article. Returns the inserted row. */
export async function createBlogArticle(fields) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('blog_articles')
    .insert(sanitise(fields))
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Partial update of an article. Returns the updated row. */
export async function updateBlogArticle(id, fields) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('blog_articles')
    .update({ ...sanitise(fields), updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Set status = 'published'. published_at is only set the first time, so re-publishing keeps the position in the blog. */
export async function publishBlogArticle(id) {
  const supabase = createServerClient();
  const { data: current } = await supabase.from('blog_articles').select('published_at').eq('id', id).maybeSingle();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('blog_articles')
    .update({ status: 'published', published_at: current?.published_at ?? now, updated_at: now })
    .eq('id', id)
    .select('id, slug, status, published_at')
    .single();
  if (error) throw new Error(error.message);
  // Eine evtl. geplante Veröffentlichung ist damit erledigt (Spalte fehlt evtl. noch)
  await supabase.from('blog_articles').update({ scheduled_at: null }).eq('id', id).then(() => {}, () => {});
  return data;
}

/** Set status = 'archived'. */
export async function archiveBlogArticle(id) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('blog_articles')
    .update({ status: 'archived', updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, slug, status')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Duplicate an article as a new draft. Returns the new article row. */
export async function duplicateBlogArticle(id) {
  const supabase = createServerClient();

  const { data: original, error: fetchError } = await supabase
    .from('blog_articles')
    .select('*')
    .eq('id', id)
    .single();
  if (fetchError || !original) throw new Error('Artikel nicht gefunden.');

  // Find a unique slug
  const baseSlug = (original.slug ?? 'artikel');
  let newSlug = baseSlug + '-kopie';
  let counter = 1;
  for (;;) {
    const { data: conflict } = await supabase
      .from('blog_articles')
      .select('id')
      .eq('slug', newSlug)
      .maybeSingle();
    if (!conflict) break;
    counter++;
    newSlug = baseSlug + '-kopie-' + counter;
  }

  // eslint-disable-next-line no-unused-vars
  const { id: _id, created_at: _c, updated_at: _u, published_at: _p, ...rest } = original;
  const copy = sanitise({
    ...rest,
    title: (original.title ?? 'Artikel') + ' Kopie',
    slug: newSlug,
    status: 'draft',
    published_at: null,
    sort_order: null,
  });

  const { data, error } = await supabase
    .from('blog_articles')
    .insert(copy)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Restore an archived article back to draft status. */
export async function restoreBlogArticle(id) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('blog_articles')
    .update({ status: 'draft', updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, status')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Hard-delete an article by id. Works for any status. */
export async function deleteBlogArticle(id) {
  const supabase = createServerClient();
  const { data: existing } = await supabase
    .from('blog_articles')
    .select('id, status')
    .eq('id', id)
    .single();
  if (!existing) throw new Error('Artikel nicht gefunden.');
  const { error } = await supabase
    .from('blog_articles')
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);
}

// ─────────────────────────────────────────────────────────────────────────────
// Public operations – always filter status = 'published'
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Load a published article by slug.
 * Returns the camelCase public shape, or null if not found / not published.
 */
export async function getBlogArticleBySlugPublic(slug) {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('blog_articles')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();
    if (error || !data) return null;
    return cdnDeep(dbToPublic(data)); // Bilder (auch im Text) über den Bild-Proxy
  } catch {
    return null;
  }
}

/**
 * Load all published articles for the /reiseblog overview.
 * Returns camelCase public shapes sorted by published_at desc.
 */
export async function listPublishedBlogArticles({ limit } = {}) {
  try {
    const supabase = createServerClient();
    let query = supabase
      .from('blog_articles')
      .select('*')
      .eq('status', 'published')
      // Sortiert nach dem sichtbaren Erscheinungsdatum, damit aktualisierte Artikel nicht nach oben springen
      .order('date', { ascending: false, nullsFirst: false })
      .order('published_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error || !data?.length) return [];
    return data.map(r => cdnDeep(dbToPublic(r), 1280));
  } catch {
    return [];
  }
}

/**
 * Returns slug strings of all published articles.
 * Used by generateStaticParams.
 */
export async function listPublishedBlogSlugs() {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('blog_articles')
      .select('slug')
      .eq('status', 'published');
    if (error || !data?.length) return [];
    return data.map(d => d.slug);
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const DB_COLUMNS = new Set([
  'slug', 'title', 'excerpt', 'category', 'destination', 'country',
  'cover_image_url', 'hero_image_url', 'gallery_images',
  'date', 'last_updated', 'reading_time', 'author', 'author_bio',
  'tags', 'featured',
  'seo_title', 'seo_description', 'canonical_url',
  'open_graph_title', 'open_graph_description', 'open_graph_image',
  'key_takeaways', 'table_of_contents', 'content_sections',
  'faq', 'related_articles', 'internal_links',
  'status', 'published_at', 'updated_at', 'sort_order',
]);

function sanitise(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([k, v]) => DB_COLUMNS.has(k) && v !== undefined)
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Public feedback – atomic vote increment via Postgres RPC
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Atomically increments helpful_count or not_helpful_count for a published article.
 * Uses a SECURITY DEFINER Postgres function so no RLS bypass is needed at the
 * application layer; the function itself validates the vote string.
 */
export async function incrementBlogFeedback(slug, vote) {
  const supabase = createServerClient();
  const { error } = await supabase.rpc('increment_blog_feedback', {
    p_slug: slug,
    p_vote: vote,
  });
  if (error) throw new Error(error.message);
}

// Galerie kann als JSON-Liste oder (ältere Einträge) als JSON-Text gespeichert sein
function parseGallery(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim().startsWith('[')) {
    try { const v = JSON.parse(value); return Array.isArray(v) ? v : []; } catch { return []; }
  }
  return [];
}
