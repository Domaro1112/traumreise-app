import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { awinSync } from '@/lib/creator-awin-sync';

// Nächtlicher Awin-Abgleich für das Creator-Programm (siehe
// supabase/creator-awin-abgleich.sql) – geschützt über CRON_SECRET.
// Gleicht 31 Tage ab, damit auch spät bestätigte oder stornierte Buchungen
// ihren aktuellen Status bekommen.

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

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
    const result = await awinSync(31, 'cron');
    if (!result.ok) console.error('[CREATOR_AWIN_CRON]', result.error);
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[CREATOR_AWIN_CRON]', msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

export const GET = run;
export const POST = run;
