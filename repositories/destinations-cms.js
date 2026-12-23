import 'server-only';
import { createServerClient } from '@/lib/supabase/server';
import { check24RegionIdFrom } from '@/lib/check24-region';
import { cdnDeep } from '@/lib/image-cdn';

// ─────────────────────────────────────────────────────────────────────────────
// Shape mapper: DB row (snake_case) → public destination shape (camelCase)
// Must match the shape expected by /reiseziele/[slug]/page.jsx and components.
// ─────────────────────────────────────────────────────────────────────────────
function dbToPublic(row) {
  if (!row) return null;
  return {
    // identity
    id:           row.id,
    name:         row.name,
    slug:         row.slug,
    country:      row.country      ?? '',
    region:       row.region       ?? '',
    continent:    row.continent    ?? '',
    // media
    // Titelbild: eigenes Hero-Bild → sonst erstes Galeriebild → sonst Standardpfad
    heroImage:    row.hero_image
                  || (Array.isArray(row.gallery_images) && row.gallery_images[0])
                  || `/images/destinations/${row.slug}.jpg`,
    heroGradient: 'linear-gradient(160deg, #0C1A3A 0%, #0B3D6B 50%, #0EA5E9 100%)',
    // content
    shortDescription: row.short_description ?? '',
    longDescription:  row.long_description  ?? '',
    aiSummary:        row.ai_summary        ?? '',
    bestTravelTime:   row.best_travel_time  ?? '',
    idealDuration:    row.ideal_duration    ?? '',
    travelType:       row.travel_type       ?? [],
    quickFacts:       row.quick_facts       ?? {},
    // array fields – stored as jsonb arrays of strings or objects
    highlights:  normaliseStringArray(row.highlights),
    insiderTips: normaliseStringArray(row.insider_tips),
    faq:         row.faq ?? [],
    // relations / internal linking
    similarDestinations:   Array.isArray(row.similar_destinations) ? row.similar_destinations : [],
    // affiliate
    carRentalRecommended:  row.car_rental_recommended  ?? false,
    affiliateSearchIntent: row.affiliate_search_intent ?? row.name,
    hasCheck24Url:         Boolean(row.check24_url),
    // Reiseziel-Nummer für den CHECK24-Pauschalreise-Vergleich (aus dem gespeicherten Link)
    check24RegionId:       check24RegionIdFrom(row.check24_url),
    // status / cms
    isPlaceholder:  false,
    status:         row.status,
    updatedAt:      row.updated_at ?? null,
    publishedAt:    row.published_at ?? row.created_at ?? null,
    // SEO extras (used by metadata generator)
    seoTitle:             row.seo_title              ?? null,
    seoDescription:       row.seo_description        ?? null,
    canonicalUrl:         row.canonical_url          ?? null,
    // Open Graph — fall back chain: explicit → hero_image
    openGraphImage:       row.open_graph_image       ?? row.hero_image ?? null,
    openGraphTitle:       row.open_graph_title       ?? row.seo_title  ?? null,
    openGraphDescription: row.open_graph_description ?? row.seo_description ?? null,
    // Twitter / X — fall back chain: explicit → OG → SEO
    twitterImage:         row.twitter_image          ?? row.open_graph_image ?? row.hero_image ?? null,
    twitterTitle:         row.twitter_title          ?? row.open_graph_title ?? row.seo_title  ?? null,
    twitterDescription:   row.twitter_description    ?? row.open_graph_description ?? row.seo_description ?? null,
    // LLMO
    llmoQuickAnswer:      row.llmo_quick_answer      ?? null,
    llmoAnswerBlock:      row.llmo_answer_block       ?? null,
    // media gallery
    galleryImages:        Array.isArray(row.gallery_images)  ? row.gallery_images  : [],
    imageAltTexts:        row.image_alt_texts ?? {},
  };
}

/** Handles both jsonb string[] and legacy object[] with a .text field */
function normaliseStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(item => (typeof item === 'string' ? item : item?.text ?? ''));
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin operations – full access via service_role
// ─────────────────────────────────────────────────────────────────────────────

/** All destinations for the admin list (all statuses). */
export async function listDestinationsAdmin() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('destinations')
    .select('id, name, slug, country, continent, status, created_at, updated_at, published_at, check24_url')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Full destination row for the admin editor. */
export async function getDestinationAdmin(id) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Create a new destination. Returns the inserted row. */
export async function createDestination(fields) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('destinations')
    .insert(sanitise(fields))
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Partial update of a destination. Returns the updated row. */
export async function updateDestination(id, fields) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('destinations')
    .update(sanitise(fields))
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Set status = 'published' and record published_at timestamp. */
export async function publishDestination(id) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('destinations')
    .update({ status: 'published', published_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, slug, status, published_at')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Set status = 'archived'. */
export async function archiveDestination(id) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('destinations')
    .update({ status: 'archived' })
    .eq('id', id)
    .select('id, slug, status')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Hard-delete a destination by id. Works for any status. */
export async function deleteDestination(id) {
  const supabase = createServerClient();
  const { data: existing } = await supabase
    .from('destinations')
    .select('id, status')
    .eq('id', id)
    .single();
  if (!existing) throw new Error('Reiseziel nicht gefunden.');
  const { error } = await supabase
    .from('destinations')
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);
}

// ─────────────────────────────────────────────────────────────────────────────
// Public operations – always filter status = 'published'
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Load a published destination by slug.
 * Returns the camelCase public shape, or null if not found / not published.
 *
 * Diagnostic logging distinguishes three cases:
 *   A) Found & published   → returns data
 *   B) Exists but draft    → logs a warning (→ 404 because not published)
 *   C) Not in DB at all    → logs info     (→ 404 because slug doesn't exist)
 *   D) Real Supabase error → logs error    (→ 404 because of DB issue)
 */
// cdn: Bilder über den eigenen Bild-Proxy (/img) ausliefern. false nur für Stellen,
// die das Originalbild selbst laden (z. B. Story-Bild für Creator).
export async function getDestinationBySlugPublic(slug, { cdn = true } = {}) {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('destinations')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No published row for this slug. Check whether it exists at all.
        const { data: anyRow } = await supabase
          .from('destinations')
          .select('id, slug, status')
          .eq('slug', slug)
          .maybeSingle();

        if (anyRow) {
          // Row exists but is not published → most common cause of 404 for new destinations
          console.warn(
            `[destinations-cms] Destination "${slug}" exists in DB but status="${anyRow.status}" (must be "published" to appear publicly)`
          );
        } else {
          console.info(`[destinations-cms] Destination "${slug}" not found in DB at all`);
        }
      } else {
        console.error('[destinations-cms] getDestinationBySlugPublic Supabase error:', error.message, { slug, code: error.code });
      }
      return null;
    }

    if (!data) return null;
    return cdn ? cdnDeep(dbToPublic(data)) : dbToPublic(data);
  } catch (err) {
    console.error('[destinations-cms] getDestinationBySlugPublic threw:', err instanceof Error ? err.message : err, { slug });
    return null;
  }
}

/**
 * Gespeicherter CHECK24-Suchlink eines veröffentlichten Reiseziels (nur serverseitig).
 * Wird nie an den Browser gegeben – die Klick-API liest ihn anhand des Slugs.
 */
export async function getDestinationCheck24Url(slug) {
  if (!slug) return null;
  try {
    const { data } = await createServerClient()
      .from('destinations')
      .select('check24_url')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    return data?.check24_url || null;
  } catch {
    return null; // Spalte fehlt noch o. Ä. → Standard-Link
  }
}

/**
 * Load all published destinations for the /reiseziele overview.
 * Returns camelCase public shapes sorted by name.
 */
export async function listPublishedDestinations({ cdn = true } = {}) {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('destinations')
      .select('*')
      .eq('status', 'published')
      .order('name');
    if (error || !data?.length) return [];
    // Listen zeigen Bilder meist als Karten → 1280 px reichen
    return cdn ? data.map(r => cdnDeep(dbToPublic(r), 1280)) : data.map(dbToPublic);
  } catch {
    return [];
  }
}

/**
 * Returns slug strings of all published destinations.
 * Used by generateStaticParams to extend the static slug list.
 */
export async function listPublishedSlugs() {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('destinations')
      .select('slug')
      .eq('status', 'published');
    if (error || !data?.length) return [];
    return data.map(d => d.slug);
  } catch {
    return [];
  }
}

/**
 * Fetch slug + name for a list of slugs (published only).
 * Returns only rows that exist; caller is responsible for fallbacks.
 */
export async function getDestinationsBySlugsBatch(slugs) {
  if (!slugs?.length) return [];
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('destinations')
      .select('slug, name')
      .in('slug', slugs)
      .eq('status', 'published');
    return data ?? [];
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Exact set of writable columns in the destinations table.
 * Any field NOT in this set is silently dropped before INSERT / UPDATE,
 * preventing "column not found in schema cache" errors when the form sends
 * editor-only state (e.g. gallery_items) or a new field before its migration runs.
 */
const DB_COLUMNS = new Set([
  // identity / status
  'name', 'slug', 'country', 'region', 'continent', 'status', 'published_at',
  // content
  'short_description', 'long_description', 'ai_summary',
  'quick_facts', 'best_travel_time', 'ideal_duration',
  'travel_type', 'suitable_for', 'not_suitable_for',
  'highlights', 'insider_tips', 'faq',
  // media
  'hero_image', 'gallery_images', 'image_alt_texts',
  // affiliate / planning
  'car_rental_recommended', 'car_rental_reason', 'affiliate_search_intent', 'check24_url',
  // SEO
  'seo_title', 'seo_description', 'canonical_url',
  // Open Graph
  'open_graph_image', 'open_graph_title', 'open_graph_description',
  // Twitter / X
  'twitter_image', 'twitter_title', 'twitter_description',
  // LLMO / AEO
  'llmo_entities', 'llmo_answer_block', 'llmo_quick_answer',
  // internal linking
  'internal_links', 'similar_destinations',
]);

/**
 * Keep only known DB columns and drop undefined values.
 * Unknown fields are silently ignored — this prevents Supabase schema-cache
 * errors when the client sends fields that don't (yet) exist in the table.
 */
function sanitise(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([k, v]) => DB_COLUMNS.has(k) && v !== undefined)
  );
}
