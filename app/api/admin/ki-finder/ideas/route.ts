import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// PATCH /api/admin/ki-finder/ideas → { key, action: 'later' | 'ignored' | 'created' | 'new' }
export async function PATCH(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 }); }
  const key = typeof body.key === 'string' ? body.key.slice(0, 120) : '';
  const action = String(body.action ?? '');
  if (!key || !['later', 'ignored', 'created', 'new'].includes(action)) {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }
  const patch: Record<string, unknown> = { status: action, snooze_until: null };
  // „Später“: 30 Tage Ruhe, danach zählt der Vorschlag wieder als Aufgabe
  if (action === 'later') patch.snooze_until = new Date(Date.now() + 30 * 864e5).toISOString();
  const supabase = createServerClient();
  const { error } = await supabase.from('ki_destination_ideas').update(patch).eq('key', key);
  if (error) return NextResponse.json({ error: 'Speichern fehlgeschlagen.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
