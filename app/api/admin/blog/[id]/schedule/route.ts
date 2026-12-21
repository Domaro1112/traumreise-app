import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { berlinLocalToDate } from '@/lib/berlin-time';

export const dynamic = 'force-dynamic';
type RouteParams = { params: Promise<{ id: string }> };

const MISSING = 'Bitte zuerst supabase/blog-planung.sql in Supabase ausführen.';

// POST { at: "2026-12-24T08:00" } (deutsche Uhrzeit) – Artikel zeitgesteuert veröffentlichen
export async function POST(request: NextRequest, { params }: RouteParams) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const at = berlinLocalToDate(body?.at);
  if (!at) return NextResponse.json({ error: 'Bitte Datum und Uhrzeit angeben.' }, { status: 400 });
  if (at.getTime() < Date.now() + 60_000) return NextResponse.json({ error: 'Der Zeitpunkt muss in der Zukunft liegen. Zum sofortigen Veröffentlichen „Veröffentlichen“ nutzen.' }, { status: 400 });
  if (at.getTime() > Date.now() + 366 * 86_400_000) return NextResponse.json({ error: 'Bitte höchstens ein Jahr im Voraus planen.' }, { status: 400 });

  const supabase = createServerClient();
  const { data: cur } = await supabase.from('blog_articles').select('id, status').eq('id', id).maybeSingle();
  if (!cur) return NextResponse.json({ error: 'Artikel nicht gefunden.' }, { status: 404 });
  if (cur.status === 'published') return NextResponse.json({ error: 'Der Artikel ist bereits veröffentlicht.' }, { status: 400 });

  // Archivierte Artikel werden beim Planen wieder zum Entwurf
  const { data, error } = await supabase.from('blog_articles')
    // Das sichtbare Erscheinungsdatum im Blog folgt dem geplanten Tag
    .update({ status: 'draft', scheduled_at: at.toISOString(), date: String(body.at).slice(0, 10), updated_at: new Date().toISOString() })
    .eq('id', id).select('id, status, scheduled_at, date').single();
  if (error) return NextResponse.json({ error: /scheduled_at/.test(error.message) ? MISSING : 'Speichern fehlgeschlagen.' }, { status: 500 });
  return NextResponse.json({ article: data });
}

// DELETE – Planung aufheben (Artikel bleibt Entwurf)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data, error } = await supabase.from('blog_articles')
    .update({ scheduled_at: null, updated_at: new Date().toISOString() })
    .eq('id', id).select('id, status, scheduled_at').maybeSingle();
  if (error) return NextResponse.json({ error: /scheduled_at/.test(error.message) ? MISSING : 'Speichern fehlgeschlagen.' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Artikel nicht gefunden.' }, { status: 404 });
  return NextResponse.json({ article: data });
}
