import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { cleanNotice } from '@/lib/creator-notices-admin';

export const dynamic = 'force-dynamic';

// POST { title, body, audience, ends_at? } – neuen Hinweis an Creator anlegen
export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const input = await request.json().catch(() => ({}));
  const clean = cleanNotice(input, true);
  if ('error' in clean) return NextResponse.json({ error: clean.error }, { status: 400 });

  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_notices').insert({ ...clean.value, active: true })
    .select('id, title, body, audience, active, ends_at, created_at, updated_at').single();
  if (error) {
    const missing = /creator_notices/.test(error.message);
    return NextResponse.json({ error: missing ? 'Bitte zuerst supabase/creator-hinweise-awin.sql in Supabase ausführen.' : 'Speichern fehlgeschlagen.' }, { status: 500 });
  }
  return NextResponse.json({ notice: data });
}
