import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { publishDueBlogArticles } from '@/lib/blog-schedule';

// Geplante Reiseblog-Artikel veröffentlichen. Läuft automatisch mit dem
// Newsletter-Zeitplan mit; diese Adresse ist nur ein zusätzlicher Einstieg.
// Geschützt über CRON_SECRET.

export const dynamic = 'force-dynamic';

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = request.headers.get('authorization') ?? '';
  const want = `Bearer ${secret}`;
  return got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

async function run(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  try {
    return NextResponse.json({ ok: true, ...(await publishDueBlogArticles()) });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

export const GET = run;
export const POST = run;
