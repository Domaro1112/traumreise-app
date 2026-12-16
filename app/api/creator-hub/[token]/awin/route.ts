import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken, loadPrograms, isValidAwinId } from '@/lib/creator-program';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

// POST /api/creator-hub/[token]/awin – eigene Awin-ID und Programme mit Direktabrechnung speichern
// Body: { awin_publisher_id: "1234567" | "", direct_programs: ["check24"] }
export async function POST(request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile || !profile.partner_enabled) return NextResponse.json({ error: 'Nicht freigeschaltet.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const id = String(body?.awin_publisher_id ?? '').trim();
  if (id && !isValidAwinId(id)) {
    return NextResponse.json({ error: 'Die Awin-Publisher-ID besteht nur aus Ziffern, z. B. 1234567.' }, { status: 400 });
  }

  // Nur aktive Programme mit Direktabrechnung zulassen
  const allowed = new Set((await loadPrograms(true)).filter(p => p.active && p.settlement === 'direct').map(p => p.key));
  const direct = id
    ? Array.from(new Set<string>((Array.isArray(body?.direct_programs) ? body.direct_programs : []).map((k: unknown) => String(k)))).filter(k => allowed.has(k))
    : [];

  const supabase = createServerClient();
  const { error } = await supabase.from('creator_profiles')
    .update({ awin_publisher_id: id || null, awin_direct_programs: direct })
    .eq('id', profile.id);
  if (error) {
    const missing = /awin_publisher_id|awin_direct_programs/.test(error.message);
    return NextResponse.json({ error: missing ? 'Diese Funktion wird gerade eingerichtet. Bitte versuche es später noch einmal.' : 'Konnte nicht gespeichert werden.' }, { status: 500 });
  }
  return NextResponse.json({ awin_publisher_id: id || null, direct_programs: direct });
}
