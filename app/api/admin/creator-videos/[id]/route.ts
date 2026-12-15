import { NextRequest, NextResponse, after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { sendCreatorSubmissionDecision } from '@/lib/email';
import { creatorEmail, hubUrl, profileUrl } from '@/lib/creator-links';

type Params = { params: Promise<{ id: string }> };

const VALID = ['submitted', 'published', 'rejected', 'archived'];

// PATCH – Video freigeben, ablehnen oder archivieren
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data: existing } = await supabase.from('creator_videos')
    .select('id, status, published_at, destination_slug').eq('id', id).maybeSingle();
  if (!existing) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const update: Record<string, unknown> = {};
  if (typeof body.status === 'string') {
    if (!VALID.includes(body.status)) return NextResponse.json({ error: 'Ungültiger Status.' }, { status: 400 });
    update.status = body.status;
    if (body.status === 'published') {
      update.rejection_reason = null;
      if (!existing.published_at) update.published_at = new Date().toISOString();
    }
    if (body.status === 'rejected') {
      update.rejection_reason = typeof body.rejection_reason === 'string' ? (body.rejection_reason.trim() || null) : null;
    }
  }
  if (typeof body.title === 'string' && body.title.trim()) update.title = body.title.trim().slice(0, 120);
  if (body.destination_slug === null || (typeof body.destination_slug === 'string' && /^[a-z0-9-]{0,120}$/.test(body.destination_slug))) {
    update.destination_slug = body.destination_slug || null;
  }
  if (!Object.keys(update).length) return NextResponse.json({ error: 'Keine Änderung.' }, { status: 400 });

  const { data, error } = await supabase.from('creator_videos').update(update).eq('id', id)
    .select('*, creator_profiles!creator_profile_id(id, display_name, slug)').single();
  if (error || !data) return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });

  // Seiten mit Videos neu aufbauen
  try {
    if (data.creator_profiles?.slug) revalidatePath(`/creator/${data.creator_profiles.slug}`);
    for (const s of new Set([existing.destination_slug, data.destination_slug].filter(Boolean))) revalidatePath(`/reiseziele/${s}`);
  } catch {}

  const decided = (update.status === 'published' || update.status === 'rejected') && update.status !== existing.status;
  if (decided) {
    after(async () => {
      try {
        const { data: profile } = await supabase.from('creator_profiles')
          .select('display_name, slug, contact_email, application_id, onboarding_token')
          .eq('id', data.creator_profile_id).single();
        if (!profile?.onboarding_token) return;
        const email = await creatorEmail(profile);
        if (!email) return;
        const mail = await sendCreatorSubmissionDecision(email, profile.display_name, {
          title: data.title,
          typeLabel: 'Video',
          published: data.status === 'published',
          url: data.status === 'published' && profile.slug ? `${profileUrl(profile.slug)}#videos` : null,
          reason: data.rejection_reason,
          hubUrl: hubUrl(profile.onboarding_token),
        });
        if (!mail.sent) console.error('[creator-videos] Mail nicht versendet:', mail.error);
      } catch (e) {
        console.error('[creator-videos] Mail fehlgeschlagen:', e);
      }
    });
  }
  return NextResponse.json({ video: data, notified: decided });
}

// DELETE – Video endgültig löschen
export async function DELETE(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_videos').delete().eq('id', id)
    .select('destination_slug, creator_profiles!creator_profile_id(slug)');
  if (error) return NextResponse.json({ error: 'Fehler beim Löschen.' }, { status: 500 });
  try {
    const row = (data ?? [])[0] as { destination_slug?: string | null; creator_profiles?: { slug?: string } | null } | undefined;
    if (row?.creator_profiles?.slug) revalidatePath(`/creator/${row.creator_profiles.slug}`);
    if (row?.destination_slug) revalidatePath(`/reiseziele/${row.destination_slug}`);
  } catch {}
  return NextResponse.json({ success: true });
}
