import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { sendCreatorContentSubmittedNotification } from '@/lib/email';
import { parseVideoUrl, isTikTokShortLink, MAX_VIDEOS_PER_CREATOR } from '@/lib/creator-video';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

const VIDEO_FIELDS = 'id, platform, url, video_id, orientation, title, destination_slug, cover_image_url, status, rejection_reason, submitted_at, published_at, created_at';

/** TikTok-Kurzlinks (vm.tiktok.com/…) zeigen per Weiterleitung auf den vollen Link mit Video-ID. */
async function resolveTikTokShortLink(raw: string): Promise<string | null> {
  try {
    let url = raw.trim();
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    for (let i = 0; i < 4; i++) {
      const res = await fetch(url, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(5000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; ApeAround/1.0)' } });
      const loc = res.headers.get('location');
      if (!loc) return null;
      url = new URL(loc, url).toString();
      if (parseVideoUrl(url)) return url;
    }
  } catch {}
  return null;
}

// GET – eigene Videos
export async function GET(_req: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });
  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_videos').select(VIDEO_FIELDS)
    .eq('creator_profile_id', profile.id).order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: 'Videos konnten nicht geladen werden.' }, { status: 500 });
  return NextResponse.json({ videos: data ?? [] });
}

// POST – Video einreichen (geht direkt zur Prüfung)
export async function POST(request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const rawUrl = typeof body.url === 'string' ? body.url.trim().slice(0, 500) : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const destinationSlug = typeof body.destination_slug === 'string' && /^[a-z0-9-]{1,120}$/.test(body.destination_slug) ? body.destination_slug : null;
  const cover = typeof body.cover_image_url === 'string' ? body.cover_image_url.trim() : '';

  if (!rawUrl) return NextResponse.json({ error: 'Bitte füge den Link zu deinem Video ein.' }, { status: 400 });
  if (!title) return NextResponse.json({ error: 'Bitte gib dem Video einen Titel.' }, { status: 400 });
  if (title.length > 120) return NextResponse.json({ error: 'Titel: höchstens 120 Zeichen.' }, { status: 400 });

  // Titelbild nur aus unserem eigenen Speicher (kein Fremd-Server, kein Tracking)
  const storageBase = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''}/storage/v1/object/public/`;
  if (cover && (!process.env.NEXT_PUBLIC_SUPABASE_URL || !cover.startsWith(storageBase))) {
    return NextResponse.json({ error: 'Bitte lade das Titelbild über das Formular hoch.' }, { status: 400 });
  }

  let parsed = parseVideoUrl(rawUrl);
  if (!parsed && isTikTokShortLink(rawUrl)) {
    const full = await resolveTikTokShortLink(rawUrl);
    parsed = full ? parseVideoUrl(full) : null;
  }
  if (!parsed) {
    return NextResponse.json({ error: 'Diesen Link erkennen wir nicht. Bitte nutze den Link zu einem Instagram-Reel, TikTok- oder YouTube-Video.' }, { status: 400 });
  }

  const supabase = createServerClient();
  const { count } = await supabase.from('creator_videos').select('id', { count: 'exact', head: true })
    .eq('creator_profile_id', profile.id).neq('status', 'archived');
  if ((count ?? 0) >= MAX_VIDEOS_PER_CREATOR) {
    return NextResponse.json({ error: `Du kannst höchstens ${MAX_VIDEOS_PER_CREATOR} Videos hinzufügen. Entferne ein älteres Video.` }, { status: 400 });
  }

  const { data: dup } = await supabase.from('creator_videos').select('id')
    .eq('creator_profile_id', profile.id).eq('platform', parsed.platform).eq('video_id', parsed.videoId).maybeSingle();
  if (dup) return NextResponse.json({ error: 'Dieses Video hast du schon hinzugefügt.' }, { status: 409 });

  const now = new Date().toISOString();
  const { data, error } = await supabase.from('creator_videos').insert({
    creator_profile_id: profile.id,
    platform: parsed.platform,
    url: parsed.url,
    video_id: parsed.videoId,
    orientation: parsed.orientation,
    title,
    destination_slug: destinationSlug,
    cover_image_url: cover || null,
    status: 'submitted',
    submitted_at: now,
  }).select(VIDEO_FIELDS).single();
  if (error || !data) {
    console.error('[creator-videos POST]', error);
    return NextResponse.json({ error: 'Video konnte nicht gespeichert werden.' }, { status: 500 });
  }

  sendCreatorContentSubmittedNotification({
    creator_name: profile.display_name ?? '',
    content_type: 'video',
    title,
    destination: destinationSlug,
    submission_id: data.id,
    submitted_at: now,
    admin_path: '/admin/creator-submissions#videos',
  }).catch(e => console.error('[creator-videos] Hinweis-Mail fehlgeschlagen:', e));

  return NextResponse.json({ video: data }, { status: 201 });
}
