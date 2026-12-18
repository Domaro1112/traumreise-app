import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { validateAnswer } from '@/lib/creator-questions';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

const FIELDS = 'id, question, asker_name, answer, status, created_at, answered_at, published_at, submission_id, creator_submissions!submission_id(title, slug, type)';

// GET – Fragen an diesen Creator (ohne übersprungene, älteste offene zuerst)
export async function GET(_req: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });
  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_questions').select(FIELDS)
    .eq('creator_profile_id', profile.id).neq('status', 'dismissed')
    .order('created_at', { ascending: false }).limit(200);
  if (error) {
    if (/creator_questions/.test(error.message)) return NextResponse.json({ questions: [], missing: true });
    return NextResponse.json({ error: 'Fragen konnten nicht geladen werden.' }, { status: 500 });
  }
  return NextResponse.json({ questions: data ?? [] });
}

// PATCH – antworten ({ id, answer }) oder überspringen ({ id, action: 'dismiss' })
export async function PATCH(request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const id = typeof body.id === 'string' && /^[0-9a-f-]{36}$/i.test(body.id) ? body.id : null;
  if (!id) return NextResponse.json({ error: 'Frage nicht gefunden.' }, { status: 400 });

  const supabase = createServerClient();
  const { data: existing } = await supabase.from('creator_questions').select('id, status')
    .eq('id', id).eq('creator_profile_id', profile.id).maybeSingle();
  if (!existing) return NextResponse.json({ error: 'Frage nicht gefunden.' }, { status: 404 });

  const now = new Date().toISOString();
  let update: Record<string, unknown>;
  if (body.action === 'dismiss') {
    if (existing.status === 'published') return NextResponse.json({ error: 'Diese Frage ist schon online. Schreib uns, wenn sie entfernt werden soll.' }, { status: 400 });
    update = { status: 'dismissed', ip_hash: null, updated_at: now };
  } else {
    const v = validateAnswer(body.answer);
    if ('error' in v) return NextResponse.json({ error: v.error }, { status: 400 });
    // Jede neue oder geänderte Antwort geht erneut zur Prüfung – auch wenn sie schon online war
    update = { answer: v.answer, status: 'answered', answered_at: now, ip_hash: null, updated_at: now };
  }

  const { data, error } = await supabase.from('creator_questions').update(update).eq('id', id).select(FIELDS).single();
  if (error || !data) return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });
  return NextResponse.json({ question: data });
}
