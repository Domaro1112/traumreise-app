import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { touchCreatorSeen } from '@/lib/creator-presence';

// POST /api/creator-hub/<token>/ping – „Creator-Bereich ist geöffnet“ (für die Admin-Anzeige)
export async function POST(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const profile = await profileByHubToken(token);
  if (!profile) return NextResponse.json({ ok: false }, { status: 404 });
  await touchCreatorSeen(createServerClient(), profile.id);
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
