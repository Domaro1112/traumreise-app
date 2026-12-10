import { NextRequest, NextResponse } from 'next/server';
import { profileByHubToken, creatorStats } from '@/lib/creator-program';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

// GET /api/creator-hub/[token]/stats?days=30 – Zahlen für den Creator-Hub
export async function GET(request: NextRequest, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  if (!profile.partner_enabled || !profile.terms_accepted_at) return NextResponse.json({ error: 'Nicht freigeschaltet.' }, { status: 403 });

  const d = Number(request.nextUrl.searchParams.get('days'));
  const days = [7, 30, 90].includes(d) ? d : 30;
  try {
    const stats = await creatorStats(profile.id, days);
    return NextResponse.json({ enabled: true, share: Number(profile.commission_share), ...stats }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[creator-hub stats]', err);
    return NextResponse.json({ error: 'Zahlen konnten nicht geladen werden.' }, { status: 500 });
  }
}
