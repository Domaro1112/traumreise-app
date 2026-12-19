import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { cleanNotice } from '@/lib/creator-notices-admin';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };

// PATCH { title?, body?, audience?, ends_at?, active? } – Hinweis ändern, beenden oder wieder einschalten
export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const input = await request.json().catch(() => ({}));
  const clean = cleanNotice(input, false);
  if ('error' in clean) return NextResponse.json({ error: clean.error }, { status: 400 });
  const patch: Record<string, unknown> = { ...clean.value, updated_at: new Date().toISOString() };
  if ('active' in input) patch.active = !!input.active;

  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_notices').update(patch).eq('id', id)
    .select('id, title, body, audience, active, ends_at, created_at, updated_at').maybeSingle();
  if (error) return NextResponse.json({ error: 'Speichern fehlgeschlagen.' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  return NextResponse.json({ notice: data });
}

// DELETE – Hinweis ganz löschen (samt „gelesen“-Einträgen)
export async function DELETE(request: NextRequest, { params }: Ctx) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { error } = await supabase.from('creator_notices').delete().eq('id', id);
  if (error) return NextResponse.json({ error: 'Löschen fehlgeschlagen.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
