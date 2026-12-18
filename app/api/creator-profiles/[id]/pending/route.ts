import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { validateProfileBody } from '@/lib/creator-profiles-validation';
import { isMissingCaptionsColumn } from '@/lib/creator-gallery';
import { revalidateCreatorPages } from '@/lib/creator-revalidate';

type Params = { params: Promise<{ id: string }> };

// Felder, die ein Creator an seinem veröffentlichten Profil ändern darf
const CHANGEABLE = [
  'display_name', 'short_bio', 'bio', 'creator_type', 'topics', 'destinations', 'travel_styles',
  'social_links', 'website_url', 'gallery_images', 'gallery_captions', 'featured_tips',
  'cta_label', 'cta_url', 'profile_image_url', 'hero_image_url',
  'packing_list', 'travel_profile',
];

// POST /api/creator-profiles/[id]/pending  { action: 'approve' | 'reject' }
// approve: eingereichte Änderungen ins Live-Profil übernehmen · reject: verwerfen
export async function POST(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const action = body?.action;
  if (action !== 'approve' && action !== 'reject') {
    return NextResponse.json({ error: 'Unbekannte Aktion.' }, { status: 400 });
  }

  try {
    const supabase = createServerClient();
    const { data: cur, error: curErr } = await supabase
      .from('creator_profiles').select('id, slug, pending_changes').eq('id', id).maybeSingle();
    if (curErr) throw curErr;
    if (!cur) return NextResponse.json({ error: 'Profil nicht gefunden.' }, { status: 404 });

    const clear = { pending_changes: null, pending_submitted_at: null };
    if (action === 'reject' || !cur.pending_changes) {
      const { error } = await supabase.from('creator_profiles').update(clear).eq('id', id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    // Nur erlaubte Felder übernehmen und wie bei jeder Admin-Änderung prüfen
    const raw = cur.pending_changes as Record<string, unknown>;
    const picked = Object.fromEntries(CHANGEABLE.filter(k => k in raw).map(k => [k, raw[k]]));
    const result = validateProfileBody(picked, { partial: true });
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });

    let { error } = await supabase.from('creator_profiles').update({ ...result, ...clear }).eq('id', id);
    if (error && isMissingCaptionsColumn(error)) {
      delete (result as Record<string, unknown>).gallery_captions;
      ({ error } = await supabase.from('creator_profiles').update({ ...result, ...clear }).eq('id', id));
    }
    if (error) throw error;
    revalidateCreatorPages(cur.slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[creator-profiles pending]', err);
    return NextResponse.json({ error: 'Änderungen konnten nicht verarbeitet werden.' }, { status: 500 });
  }
}
