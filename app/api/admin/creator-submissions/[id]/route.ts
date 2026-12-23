import { NextRequest, NextResponse, after } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { sendCreatorSubmissionDecision } from '@/lib/email';
import { contentLabel, contentUrl, creatorEmail, hubUrl } from '@/lib/creator-links';
import { revalidateCreatorPages } from '@/lib/creator-revalidate';
import { pingIndexNow } from '@/lib/seo/indexnow';

type Params = { params: Promise<{ id: string }> };

const VALID_STATUSES = ['draft', 'submitted', 'published', 'rejected', 'archived'];

export async function GET(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('creator_submissions')
      .select(`
        *,
        creator_profiles!creator_profile_id (
          id, display_name, slug, creator_type
        )
      `)
      .eq('id', id)
      .single();
    if (error || !data) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
    return NextResponse.json({ submission: data });
  } catch (err) {
    console.error('[admin/creator-submissions/:id GET]', err);
    return NextResponse.json({ error: 'Fehler beim Laden.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  try {
    const supabase = createServerClient();
    const { data: existing } = await supabase
      .from('creator_submissions')
      .select('id, status, published_at, submitted_at')
      .eq('id', id)
      .single();
    if (!existing) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });

    const body = await request.json().catch(() => ({})) as Record<string, unknown>;
    const update: Record<string, unknown> = {};

    if (typeof body.status === 'string') {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json({ error: 'Ungültiger Status.' }, { status: 400 });
      }
      update.status = body.status;
      if (body.status === 'published' && !existing.published_at) {
        update.published_at = new Date().toISOString();
      }
      if (body.status === 'rejected') {
        update.rejection_reason = typeof body.rejection_reason === 'string'
          ? (body.rejection_reason.trim() || null)
          : null;
      }
    }

    for (const f of ['title', 'excerpt', 'destination', 'country', 'category', 'content', 'admin_notes', 'rejection_reason']) {
      if (typeof body[f] === 'string') update[f] = (body[f] as string).trim() || null;
    }

    for (const f of ['tags', 'images']) {
      if (Array.isArray(body[f])) update[f] = (body[f] as string[]).map(String).filter(Boolean);
    }

    // Highlight im Reiseblog: nur veröffentlichte Beiträge, immer höchstens einer
    if (typeof body.highlighted === 'boolean') {
      const nextStatus = (update.status as string | undefined) ?? existing.status;
      if (body.highlighted && nextStatus !== 'published') {
        return NextResponse.json({ error: 'Nur veröffentlichte Beiträge können Highlight sein.' }, { status: 400 });
      }
      if (body.highlighted) {
        const { error: clearErr } = await supabase.from('creator_submissions')
          .update({ highlighted_at: null }).not('highlighted_at', 'is', null).neq('id', id);
        if (clearErr && /highlighted_at/.test(clearErr.message)) {
          return NextResponse.json({ error: 'Bitte zuerst supabase/creator-highlight.sql in Supabase ausführen.' }, { status: 400 });
        }
      }
      update.highlighted_at = body.highlighted ? new Date().toISOString() : null;
    }
    // Nicht mehr veröffentlicht: Highlight endet
    if (typeof update.status === 'string' && update.status !== 'published' && typeof body.highlighted !== 'boolean') {
      update.highlighted_at = null;
    }

    if (body.route_data && typeof body.route_data === 'object' && !Array.isArray(body.route_data)) {
      update.route_data = body.route_data;
    }
    if (body.tip_data && typeof body.tip_data === 'object' && !Array.isArray(body.tip_data)) {
      update.tip_data = body.tip_data;
    }

    let { data, error } = await supabase
      .from('creator_submissions')
      .update(update)
      .eq('id', id)
      .select()
      .single();
    // Spalte highlighted_at noch nicht angelegt: ohne sie speichern
    if (error && /highlighted_at/.test(error.message) && typeof body.highlighted !== 'boolean') {
      delete update.highlighted_at;
      ({ data, error } = await supabase.from('creator_submissions').update(update).eq('id', id).select().single());
    }
    if (error && /highlighted_at/.test(error.message)) {
      return NextResponse.json({ error: 'Bitte zuerst supabase/creator-highlight.sql in Supabase ausführen.' }, { status: 400 });
    }

    if (error) throw error;

    // Beitrag erscheint auf Creator-Seite, Reiseblog, Reisezielen und Startseite – sofort aktualisieren
    if (update.status !== undefined || existing.status === 'published') {
      const { data: owner } = await supabase.from('creator_profiles').select('slug').eq('id', data.creator_profile_id).maybeSingle();
      revalidateCreatorPages(owner?.slug);
      // Veröffentlichte, geänderte oder zurückgezogene Beiträge an Bing melden (IndexNow)
      if (data?.slug) {
        const pages = [contentUrl(data.type, data.slug)];
        if (owner?.slug) pages.push(`/creator/${owner.slug}`);
        after(() => pingIndexNow(pages));
      }
    }

    // Creator über die Entscheidung informieren (nur beim Wechsel des Status)
    const decided = (update.status === 'published' || update.status === 'rejected') && update.status !== existing.status;
    if (decided && data) {
      after(async () => {
        try {
          const { data: profile } = await supabase
            .from('creator_profiles')
            .select('display_name, contact_email, application_id, onboarding_token')
            .eq('id', data.creator_profile_id)
            .single();
          if (!profile?.onboarding_token) return;
          const email = await creatorEmail(profile);
          if (!email) return;
          const mail = await sendCreatorSubmissionDecision(email, profile.display_name, {
            title: data.title,
            typeLabel: contentLabel(data.type),
            published: data.status === 'published',
            url: data.status === 'published' ? contentUrl(data.type, data.slug) : null,
            reason: data.rejection_reason,
            hubUrl: hubUrl(profile.onboarding_token),
          });
          if (!mail.sent) console.error('[creator-submissions] Mail nicht versendet:', mail.error);
        } catch (e) {
          console.error('[creator-submissions] Mail fehlgeschlagen:', e);
        }
      });
    }
    return NextResponse.json({ submission: data, notified: decided });
  } catch (err) {
    console.error('[admin/creator-submissions/:id PATCH]', err);
    return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  try {
    const supabase = createServerClient();
    const { error } = await supabase
      .from('creator_submissions')
      .delete()
      .eq('id', id);
    if (error) throw error;
    revalidateCreatorPages(null);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[admin/creator-submissions/:id DELETE]', err);
    return NextResponse.json({ error: 'Fehler beim Löschen.' }, { status: 500 });
  }
}
