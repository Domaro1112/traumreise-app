import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { validateProfileBody } from '@/lib/creator-profiles-validation';
import { isMissingCaptionsColumn } from '@/lib/creator-gallery';
import { sendCreatorProfileLive, sendCreatorDeleted } from '@/lib/email';
import { executeCreatorDeletion } from '@/lib/creator-deletion-server';
import { creatorEmail, hubUrl, profileUrl } from '@/lib/creator-links';
import { revalidateCreatorPages } from '@/lib/creator-revalidate';

type Params = { params: Promise<{ id: string }> };

// GET /api/creator-profiles/[id]
export async function GET(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
    return NextResponse.json({ profile: data });
  } catch (err) {
    console.error('[creator-profiles GET id]', err);
    return NextResponse.json({ error: 'Fehler beim Laden.' }, { status: 500 });
  }
}

// PATCH /api/creator-profiles/[id]
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  try {
    const body = await request.json().catch(() => ({}));
    const result = validateProfileBody(body, { partial: true });
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    // published_at bei Statuswechsel auf 'published' setzen
    if (result.status === 'published' && !result.published_at) {
      result.published_at = new Date().toISOString();
    }
    if (result.status && result.status !== 'published') {
      result.published_at = null;
    }

    const supabase = createServerClient();
    const { data: before } = await supabase.from('creator_profiles').select('status, slug').eq('id', id).single();
    const goesLive = result.status === 'published' && before?.status !== 'published';

    // Bei der Freigabe gilt der persönliche Link ein Jahr – er ist dann der
    // Zugang zum Creator-Bereich, über den Inhalte eingereicht werden
    if (goesLive) {
      (result as Record<string, unknown>).onboarding_token_expires_at = new Date(Date.now() + 365 * 864e5).toISOString();
    }

    let { data, error } = await supabase
      .from('creator_profiles')
      .update(result)
      .eq('id', id)
      .select()
      .single();
    // Spalte für Bildtexte fehlt noch → ohne Bildtexte speichern
    if (error && isMissingCaptionsColumn(error)) {
      delete (result as Record<string, unknown>).gallery_captions;
      ({ data, error } = await supabase.from('creator_profiles').update(result).eq('id', id).select().single());
    }
    if (error) throw error;

    // Live-Seiten sofort aktualisieren (auch die alte Adresse, falls der Slug geändert wurde)
    revalidateCreatorPages(data?.slug);
    if (before?.slug && before.slug !== data?.slug) revalidateCreatorPages(before.slug);

    if (goesLive && data?.onboarding_token) {
      after(async () => {
        const email = await creatorEmail(data);
        if (!email) return;
        const mail = await sendCreatorProfileLive(email, data.display_name, profileUrl(data.slug), hubUrl(data.onboarding_token));
        if (!mail.sent) console.error('[creator-profiles] Freigabe-Mail nicht versendet:', mail.error);
      });
    }
    return NextResponse.json({ profile: data, notified: goesLive });
  } catch (err) {
    console.error('[creator-profiles PATCH]', err);
    return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });
  }
}

// DELETE /api/creator-profiles/[id]
export async function DELETE(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const { id } = await params;
  try {
    const supabase = createServerClient();
    const { data: gone } = await supabase.from('creator_profiles').select('*').eq('id', id).maybeSingle();
    if (!gone) return NextResponse.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    // Adresse vorher holen – danach ist sie gelöscht
    const email = gone.deletion_requested_at ? await creatorEmail(gone) : null;

    // Sicher löschen: Abrechnungsdaten bleiben (Aufbewahrungspflicht), alles andere geht
    const r = await executeCreatorDeletion(id);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: 409 });
    revalidateCreatorPages(gone.slug);

    // Bestätigung an den Creator, wenn er die Löschung selbst beantragt hat
    if (email) after(async () => { try { await sendCreatorDeleted(email, gone.display_name); } catch (e) { console.error('[creator deleted mail]', e); } });
    return NextResponse.json({ success: true, mode: r.mode, mailed: !!email });
  } catch (err) {
    console.error('[creator-profiles DELETE]', err);
    return NextResponse.json({ error: 'Fehler beim Löschen.' }, { status: 500 });
  }
}
