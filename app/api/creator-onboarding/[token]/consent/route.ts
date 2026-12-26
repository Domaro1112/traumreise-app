import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { CONSENTS } from '@/lib/creator-consent';

// Creator bestätigt Bildrechte oder Partnerlinks – wird als Nachweis gespeichert (creator_consents).
type Params = { params: Promise<{ token: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const { token } = await params;
  if (!token || token.length < 32) return NextResponse.json({ error: 'Ungültiger Link.' }, { status: 400 });
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const kind = typeof body.kind === 'string' && body.kind in CONSENTS ? body.kind as keyof typeof CONSENTS : null;
  if (!kind || body.accepted !== true) {
    return NextResponse.json({ error: 'Bitte die Bestätigung anhaken.' }, { status: 400 });
  }
  try {
    const supabase = createServerClient();
    const { data: profile } = await supabase.from('creator_profiles')
      .select('id, status, onboarding_token_expires_at').eq('onboarding_token', token).maybeSingle();
    if (!profile || profile.status === 'archived') return NextResponse.json({ error: 'Link nicht gefunden.' }, { status: 404 });
    if (profile.status !== 'published' && (!profile.onboarding_token_expires_at || new Date(profile.onboarding_token_expires_at) < new Date())) {
      return NextResponse.json({ error: 'Link abgelaufen.' }, { status: 410 });
    }
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.headers.get('x-real-ip') || null;
    const row = {
      creator_profile_id: profile.id,
      kind,
      version: CONSENTS[kind].version,
      text: CONSENTS[kind].text,
      context: body.context === 'beitrag' ? 'beitrag' : 'profil',
      ip,
      user_agent: (request.headers.get('user-agent') ?? '').slice(0, 400) || null,
    };
    const { data, error } = await supabase.from('creator_consents').insert(row).select('accepted_at').single();
    if (error) {
      console.error('[creator-consent] Speichern fehlgeschlagen:', error.message);
      return NextResponse.json({ error: 'Die Bestätigung konnte gerade nicht gespeichert werden. Bitte versuche es gleich noch einmal.' }, { status: 503 });
    }
    return NextResponse.json({ acceptedAt: data.accepted_at, version: CONSENTS[kind].version, kind });
  } catch (err) {
    console.error('[creator-consent]', err);
    return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });
  }
}
