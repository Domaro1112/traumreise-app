import 'server-only';
import { createServerClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site-config';
import { embedUrl, watchUrl, VIDEO_PLATFORMS } from '@/lib/creator-video';
import { cdnDeep } from '@/lib/image-cdn';

const FIELDS = 'id, platform, url, video_id, orientation, title, destination_slug, cover_image_url, published_at, creator_profiles!creator_profile_id(display_name, slug, profile_image_url, status)';

function shape(row) {
  const c = row.creator_profiles;
  return {
    id: row.id,
    platform: row.platform,
    url: row.url,
    video_id: row.video_id,
    orientation: row.orientation,
    title: row.title,
    destination_slug: row.destination_slug,
    cover_image_url: row.cover_image_url,
    published_at: row.published_at,
    creator: c ? { name: c.display_name, slug: c.slug, image: c.profile_image_url } : null,
  };
}

/**
 * Freigegebene Videos laden – entweder eines Creators oder zu einem Reiseziel.
 * Videos von Creatorn, deren Profil nicht (mehr) online ist, werden nicht gezeigt.
 */
export async function loadPublishedVideos({ profileId, destinationSlug, limit = 12 } = {}) {
  try {
    const supabase = createServerClient();
    let q = supabase.from('creator_videos').select(FIELDS).eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false }).limit(limit);
    if (profileId) q = q.eq('creator_profile_id', profileId);
    if (destinationSlug) q = q.eq('destination_slug', destinationSlug);
    const { data, error } = await q;
    if (error) return [];
    // Titelbilder über den Bild-Proxy (verkleinert, im CDN zwischengespeichert)
    return (data ?? []).filter(r => r.creator_profiles?.status === 'published').map(r => cdnDeep(shape(r), 828));
  } catch {
    return [];
  }
}

/** Strukturierte Daten (VideoObject) – nur für Videos mit eigenem Titelbild. */
export function videoJsonLd(videos) {
  return videos
    .filter(v => v.cover_image_url && v.published_at)
    .map(v => ({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: v.title,
      description: v.creator?.name
        ? `${v.title} – Video von ${v.creator.name} auf ${VIDEO_PLATFORMS[v.platform]?.label ?? 'Social Media'}`
        : v.title,
      thumbnailUrl: [v.cover_image_url.startsWith('/') ? `${SITE_URL}${v.cover_image_url}` : v.cover_image_url],
      uploadDate: new Date(v.published_at).toISOString(),
      embedUrl: embedUrl(v.platform, v.video_id)?.split('?')[0],
      url: watchUrl(v),
      ...(v.creator?.slug ? { author: { '@type': 'Person', name: v.creator.name, url: `${SITE_URL}/creator/${v.creator.slug}` } } : {}),
    }));
}
