import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { creatorEmail, hubUrl } from '@/lib/creator-links';
import { sendCreatorFeedbackReply } from '@/lib/email';
import { FEEDBACK_STATUS, kindOf } from '@/lib/creator-feedback';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };

// PATCH { status?, reply?, notify? } – Status setzen und/oder antworten (Antwort geht per Mail raus)
export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  let body: { status?: string; reply?: string; notify?: boolean } = {};
  try { body = await request.json(); } catch { /* leer */ }

  const supabase = createServerClient();
  const { data: fb } = await supabase.from('creator_feedback').select('id, kind, message, admin_reply, creator_profile_id').eq('id', id).maybeSingle();
  if (!fb) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.status !== undefined) {
    if (!(body.status in FEEDBACK_STATUS)) return NextResponse.json({ error: 'Unbekannter Status.' }, { status: 400 });
    patch.status = body.status;
  }
  const reply = body.reply !== undefined ? String(body.reply).trim().slice(0, 3000) : undefined;
  if (reply !== undefined) {
    patch.admin_reply = reply || null;
    patch.replied_at = reply ? new Date().toISOString() : null;
  }
  const { data, error } = await supabase.from('creator_feedback').update(patch).eq('id', id)
    .select('id, kind, message, screenshot_url, status, admin_reply, replied_at, created_at, updated_at, creator_profile_id').single();
  if (error) return NextResponse.json({ error: 'Speichern fehlgeschlagen.' }, { status: 500 });

  let mailed = false;
  if (reply && body.notify !== false && reply !== (fb.admin_reply ?? '')) {
    const { data: p } = await supabase.from('creator_profiles').select('display_name, contact_email, application_id, onboarding_token, status').eq('id', fb.creator_profile_id).maybeSingle();
    const email = p ? await creatorEmail(p) : null;
    if (p && email) {
      mailed = true;
      after(async () => {
        try {
          await sendCreatorFeedbackReply(email, p.display_name, {
            kindLabel: kindOf(fb.kind).noun, message: fb.message, reply,
            statusLabel: FEEDBACK_STATUS[(data.status as keyof typeof FEEDBACK_STATUS)]?.label ?? '',
            hubUrl: p.onboarding_token && p.status === 'published' ? hubUrl(p.onboarding_token) : null,
          });
        } catch (e) { console.error('[feedback reply mail]', e); }
      });
    }
  }
  return NextResponse.json({ item: data, mailed });
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data: fb } = await supabase.from('creator_feedback').select('screenshot_path').eq('id', id).maybeSingle();
  const { error } = await supabase.from('creator_feedback').delete().eq('id', id);
  if (error) return NextResponse.json({ error: 'Löschen fehlgeschlagen.' }, { status: 500 });
  if (fb?.screenshot_path) {
    try {
      const { deleteCreatorFile } = await import('@/lib/supabase/storage-creator');
      await deleteCreatorFile(fb.screenshot_path);
    } catch { /* egal */ }
  }
  return NextResponse.json({ ok: true });
}
