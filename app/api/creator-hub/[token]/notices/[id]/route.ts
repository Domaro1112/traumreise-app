import { NextResponse } from 'next/server';
import { profileByHubToken } from '@/lib/creator-program';
import { markNoticeRead } from '@/lib/creator-notices';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string; id: string }> };

// POST /api/creator-hub/[token]/notices/[id] – Creator hat den Hinweis gelesen („Verstanden“)
export async function POST(_request: Request, { params }: Params) {
  const { token, id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Unbekannter Hinweis.' }, { status: 400 });
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  const ok = await markNoticeRead(id, profile).catch(() => false);
  if (!ok) return NextResponse.json({ error: 'Konnte nicht gespeichert werden.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
