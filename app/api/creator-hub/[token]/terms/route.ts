import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

// POST /api/creator-hub/[token]/terms – Teilnahmebedingungen akzeptieren
export async function POST(request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile || !profile.partner_enabled) return NextResponse.json({ error: 'Nicht freigeschaltet.' }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  if (body?.accept !== true) return NextResponse.json({ error: 'Bitte die Bedingungen bestätigen.' }, { status: 400 });
  if (profile.terms_accepted_at) return NextResponse.json({ acceptedAt: profile.terms_accepted_at });

  const acceptedAt = new Date().toISOString();
  const supabase = createServerClient();
  const { error } = await supabase.from('creator_profiles').update({ terms_accepted_at: acceptedAt }).eq('id', profile.id);
  if (error) return NextResponse.json({ error: 'Konnte nicht gespeichert werden.' }, { status: 500 });
  return NextResponse.json({ acceptedAt });
}
