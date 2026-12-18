import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { validateAnswer, validateQuestion } from '@/lib/creator-questions';

type Params = { params: Promise<{ id: string }> };

const VALID = ['answered', 'published', 'rejected'];
const CONTENT_PATH: Record<string, string> = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };
const FIELDS = 'id, question, asker_name, answer, status, created_at, answered_at, published_at, submission_id, creator_profiles!creator_profile_id(id, display_name, slug), creator_submissions!submission_id(title, slug, type)';

function refresh(row: { creator_profiles?: { slug?: string } | null; creator_submissions?: { slug?: string; type?: string } | null }) {
  try {
    if (row.creator_profiles?.slug) revalidatePath(`/creator/${row.creator_profiles.slug}`);
    const s = row.creator_submissions;
    if (s?.slug && s.type && CONTENT_PATH[s.type]) revalidatePath(`/${CONTENT_PATH[s.type]}/${s.slug}`);
  } catch {}
}

// PATCH – freigeben, ablehnen, Text korrigieren
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data: existing } = await supabase.from('creator_questions').select('id, status, answer, published_at').eq('id', id).maybeSingle();
  if (!existing) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.question === 'string') {
    const v = validateQuestion({ question: body.question, name: null });
    if ('error' in v) return NextResponse.json({ error: `Frage: ${v.error}` }, { status: 400 });
    update.question = v.question;
  }
  if (typeof body.answer === 'string') {
    const v = validateAnswer(body.answer);
    if ('error' in v) return NextResponse.json({ error: `Antwort: ${v.error}` }, { status: 400 });
    update.answer = v.answer;
  }
  if (typeof body.status === 'string') {
    if (!VALID.includes(body.status)) return NextResponse.json({ error: 'Ungültiger Status.' }, { status: 400 });
    if (body.status === 'published' && !(update.answer ?? existing.answer)) {
      return NextResponse.json({ error: 'Ohne Antwort kann die Frage nicht veröffentlicht werden.' }, { status: 400 });
    }
    update.status = body.status;
    if (body.status === 'published') update.published_at = existing.published_at ?? new Date().toISOString();
  }
  if (Object.keys(update).length === 1) return NextResponse.json({ error: 'Keine Änderung.' }, { status: 400 });

  const { data, error } = await supabase.from('creator_questions').update(update).eq('id', id).select(FIELDS).single();
  if (error || !data) return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });
  refresh(data as Parameters<typeof refresh>[0]);
  return NextResponse.json({ question: data });
}

// DELETE – Frage endgültig löschen
export async function DELETE(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data } = await supabase.from('creator_questions').select(FIELDS).eq('id', id).maybeSingle();
  if (!data) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  const { error } = await supabase.from('creator_questions').delete().eq('id', id);
  if (error) return NextResponse.json({ error: 'Fehler beim Löschen.' }, { status: 500 });
  refresh(data as Parameters<typeof refresh>[0]);
  return NextResponse.json({ success: true });
}
