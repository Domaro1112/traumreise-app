// ─────────────────────────────────────────────────────────────────────────────
// Creator-Beiträge laden (nur Server). Es erscheinen nur freigegebene Beiträge
// von freigegebenen Creator-Profilen.
// ─────────────────────────────────────────────────────────────────────────────
import { createServerClient } from '@/lib/supabase/server';
import { cdnDeep } from '@/lib/image-cdn';
import { readingMinutes } from '@/lib/creator-content';

const FIELDS = 'id, type, title, slug, excerpt, destination, country, category, images, content, tip_data, route_data, published_at, '
  + 'creator_profiles!creator_profile_id!inner(id, display_name, slug, profile_image_url, creator_type, status)';

const norm = v => String(v ?? '').trim().toLowerCase();
// Für PostgREST-Filter: Kommas, Klammern und Prozentzeichen entfernen
const safe = v => String(v ?? '').replace(/[,()%*\\]/g, ' ').trim();

// Lesezeit wie auf der Beitragsseite: Text (bei Tipps der Tipp-Text) plus Beschreibungen der Routen-Stopps
function minutesOf(row) {
  const body = row.type === 'tip' ? (row.tip_data?.text ?? row.content ?? '') : (row.content ?? '');
  const stops = Array.isArray(row.route_data?.stops) ? row.route_data.stops.map(s => s?.description ?? '') : [];
  return readingMinutes([body, ...stops].join(' '));
}

function shape(row) {
  const c = row.creator_profiles ?? {};
  return {
    id: row.id, type: row.type, title: row.title, slug: row.slug, excerpt: row.excerpt,
    destination: row.destination, country: row.country, category: row.category,
    images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
    hasText: Boolean(row.content), publishedAt: row.published_at,
    readingMinutes: minutesOf(row),
    creator: { id: c.id, name: c.display_name, slug: c.slug, image: c.profile_image_url, type: c.creator_type },
  };
}

/**
 * Creator-Beiträge für eine Seite.
 * - destination / country: passende Beiträge zuerst (genaues Ziel vor Land)
 * - fallbackLatest: fehlen passende Beiträge, mit den neuesten auffüllen
 * Rückgabe: { items, matched } – matched = Anzahl passender Beiträge.
 */
export async function loadCreatorContent({ destination, country, excludeId, limit = 3, fallbackLatest = true } = {}) {
  try {
    const supabase = createServerClient();
    const base = () => supabase.from('creator_submissions').select(FIELDS)
      .eq('status', 'published').eq('creator_profiles.status', 'published')
      .order('published_at', { ascending: false });

    let matched = [];
    const ors = [];
    if (safe(destination)) ors.push(`destination.ilike.${safe(destination)}`);
    if (safe(country)) ors.push(`country.ilike.${safe(country)}`, `destination.ilike.${safe(country)}`);
    if (ors.length) {
      const { data } = await base().or(ors.join(',')).limit(limit + 6);
      matched = (data ?? []).filter(r => r.id !== excludeId)
        .sort((a, b) => (norm(b.destination) === norm(destination)) - (norm(a.destination) === norm(destination)));
    }

    let items = matched.slice(0, limit);
    if (fallbackLatest && items.length < limit) {
      const { data } = await base().limit(limit + 6);
      const seen = new Set(items.map(r => r.id).concat(excludeId ? [excludeId] : []));
      items = items.concat((data ?? []).filter(r => !seen.has(r.id))).slice(0, limit);
    }
    return { items: items.map(r => cdnDeep(shape(r), 1280)), matched: Math.min(matched.length, limit) };
  } catch {
    return { items: [], matched: 0 };
  }
}

/** Alle veröffentlichten Beiträge einer Art (Übersichtsseiten /reiseguides, /reisetipps, /reiserouten). */
export async function listPublishedByType(type, limit = 60) {
  try {
    const supabase = createServerClient();
    const { data } = await supabase.from('creator_submissions').select(FIELDS)
      .eq('status', 'published').eq('type', type).eq('creator_profiles.status', 'published')
      .order('published_at', { ascending: false }).limit(limit);
    return (data ?? []).map(r => cdnDeep(shape(r), 1280));
  } catch {
    return [];
  }
}

/** Weitere Beiträge desselben Creators (für die Seitenleiste eines Beitrags). */
export async function loadMoreFromCreator(creatorId, excludeId, limit = 3) {
  if (!creatorId) return [];
  try {
    const supabase = createServerClient();
    const { data } = await supabase.from('creator_submissions').select(FIELDS)
      .eq('status', 'published').eq('creator_profile_id', creatorId)
      .order('published_at', { ascending: false }).limit(limit + 1);
    return (data ?? []).filter(r => r.id !== excludeId).slice(0, limit).map(r => cdnDeep(shape(r), 1280));
  } catch {
    return [];
  }
}

/** Ein veröffentlichter Beitrag mit Creator-Angaben (für die Beitragsseite). */
export async function getPublishedContent(type, slug) {
  try {
    const supabase = createServerClient();
    const profile = 'id, display_name, slug, profile_image_url, creator_type, short_bio, social_links, website_url, status, ref_code, partner_enabled, commission_share, program_shares, terms_accepted_at';
    const run = fields => supabase.from('creator_submissions')
      .select(`*, creator_profiles!creator_profile_id!inner(${fields})`)
      .eq('slug', slug).eq('status', 'published').eq('type', type)
      .eq('creator_profiles.status', 'published')
      .maybeSingle();
    let { data, error } = await run(`${profile}, awin_publisher_id, awin_direct_programs, awin_verified_programs, awin_verified_id`);
    // Falls die Spalten für die Direktabrechnung noch nicht angelegt sind
    if (error) ({ data } = await run(profile));
    return data ? cdnDeep(data) : null; // Bilder (auch im Text) über den Bild-Proxy
  } catch {
    return null;
  }
}

/**
 * Alles, was eine Beitragsseite außer dem Beitrag braucht:
 * passende Angebote, Link zur Reiseziel-Seite, „Mehr von …“ und weitere Creator-Tipps.
 */
export async function buildContentPageExtras(item) {
  const { listPublishedDestinations } = await import('@/repositories/destinations-cms');
  const { campingInfoFor } = await import('@/lib/camping-config');
  const wanted = norm(item.destination);
  const dests = wanted ? await listPublishedDestinations().catch(() => []) : [];
  const dest = dests.find(d => norm(d.name) === wanted || d.slug === wanted) ?? null;

  const name = item.destination || item.country || undefined;
  // CHECK24-Nummer: vom Reiseziel im Admin, sonst aus den Reisefinder-Zielen (z. B. „Nordsee“)
  let regionId = dest?.check24RegionId ?? null;
  if (!regionId && item.destination) {
    const [{ CATALOG }, { catalogCheck24RegionFor }] = await Promise.all([
      import('@/lib/traumreise/catalog'), import('@/lib/traumreise/check24-catalog'),
    ]);
    regionId = catalogCheck24RegionFor(item.destination, CATALOG);
    if (!regionId) {
      const { check24RegionIdsForText } = await import('@/lib/check24-region');
      regionId = check24RegionIdsForText(item.destination, dests);
    }
  }
  const offers = [{ kind: 'package', destinationName: name, provider: 'check24', check24RegionId: regionId ?? undefined }];
  if (item.destination) offers.push({ kind: 'car', destinationName: item.destination, provider: 'check24' });
  const camping = campingInfoFor(dest ?? { name: item.destination, country: item.country });
  if (camping) offers.push({ kind: 'camping', destinationName: name, targetUrl: camping.url, placeLabel: camping.label, provider: 'campinginfo' });

  // Creator-Code nur an Angebote hängen, deren Partnerprogramm im Admin aktiv und für
  // diesen Creator freigegeben ist (z. B. erlaubt CHECK24 keine Weitergabe an Creator).
  // Bei Programmen mit Direktabrechnung (z. B. CHECK24) nur, wenn der Creator dort mit eigener Awin-ID freigeschaltet ist.
  const { loadPrograms, programForProvider, shareFor, canSettleDirect } = await import('@/lib/creator-program');
  const c = item.creator_profiles ?? {};
  const canEarn = Boolean(c.partner_enabled && c.ref_code && c.terms_accepted_at);
  const programs = canEarn ? await loadPrograms() : [];
  for (const o of offers) {
    const program = programForProvider(programs, o.provider);
    o.credit = Boolean(canEarn && program?.active && (
      program.settlement === 'direct' ? canSettleDirect(c, program.key) : shareFor(c, program.key) !== null
    ));
  }

  const creatorId = item.creator_profiles?.id;
  const { loadPublishedQuestions } = await import('@/lib/creator-questions-server');
  const [moreFromCreator, rel, questions] = await Promise.all([
    loadMoreFromCreator(creatorId, item.id, 3),
    loadCreatorContent({ destination: item.destination, country: item.country, excludeId: item.id, limit: 4 }),
    loadPublishedQuestions({ profileId: creatorId, submissionId: item.id, limit: 20 }),
  ]);
  const shown = new Set(moreFromCreator.map(r => r.id));
  const related = rel.items.filter(r => !shown.has(r.id) && r.creator.id !== creatorId).slice(0, 3);

  return { offers, destHref: dest ? `/reiseziele/${dest.slug}` : null, moreFromCreator, related, questions };
}

/**
 * Alle freigegebenen Creator für das Verzeichnis /creator,
 * mit Anzahl ihrer veröffentlichten Beiträge (neueste Aktivität zuerst).
 */
export async function listPublishedCreators() {
  try {
    const supabase = createServerClient();
    const [{ data: profiles }, { data: posts }, ext] = await Promise.all([
      supabase.from('creator_profiles')
        .select('id, slug, display_name, creator_type, short_bio, profile_image_url, hero_image_url, created_at, topics, travel_styles')
        .eq('status', 'published').not('slug', 'is', null),
      supabase.from('creator_submissions')
        .select('creator_profile_id, published_at, destination, category, tags')
        .eq('status', 'published'),
      // Steckbrief separat – Spalte fehlt evtl. noch
      supabase.from('creator_profiles').select('id, travel_profile').eq('status', 'published'),
    ]);
    const { creatorStyle } = await import('@/lib/creator-style');
    const { normalizeTravelProfile } = await import('@/lib/creator-extras');
    const travelById = new Map(!ext.error ? (ext.data ?? []).map(r => [r.id, normalizeTravelProfile(r.travel_profile)]) : []);
    const postsBy = new Map();
    for (const p of posts ?? []) postsBy.set(p.creator_profile_id, [...(postsBy.get(p.creator_profile_id) ?? []), p]);
    const stats = new Map();
    for (const p of posts ?? []) {
      const s = stats.get(p.creator_profile_id) ?? { count: 0, last: '', places: new Set() };
      s.count += 1;
      if (String(p.published_at ?? '') > s.last) s.last = String(p.published_at ?? '');
      if (p.destination) s.places.add(String(p.destination).trim());
      stats.set(p.creator_profile_id, s);
    }
    return (profiles ?? []).map(p => {
      const s = stats.get(p.id) ?? { count: 0, last: '', places: new Set() };
      const style = creatorStyle(p, postsBy.get(p.id) ?? []);
      const travel = travelById.get(p.id) ?? {};
      // Für „Passt zu dir“ nur, wenn es echte Angaben gibt (sonst wären es Standard-Stimmungen)
      const match = style.scores.length || Object.keys(travel).length ? { moods: style.moods, travel } : null;
      return {
        match,
        slug: p.slug, name: p.display_name, type: p.creator_type, bio: p.short_bio,
        image: cdnDeep(p.profile_image_url, 480), cover: cdnDeep(p.hero_image_url, 1280),
        posts: s.count, places: [...s.places].slice(0, 3), lastActive: s.last || String(p.created_at ?? ''),
      };
    }).sort((a, b) => (b.posts > 0) - (a.posts > 0) || b.lastActive.localeCompare(a.lastActive));
  } catch {
    return [];
  }
}
