import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { clearKiSettingsCache } from '@/lib/traumreise/ki-finder';

export const dynamic = 'force-dynamic';

// GET /api/admin/ki-finder → Einstellungen, Nutzung im Monat, Ideenliste
export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const supabase = createServerClient();
  const start = new Date(); start.setUTCDate(1); start.setUTCHours(0, 0, 0, 0);

  const [{ data: settings, error: sErr }, { data: log, error: lErr }, { data: ideas, error: iErr }] = await Promise.all([
    supabase.from('site_settings').select('ki_finder_mode, ki_finder_monthly_limit, ki_idea_threshold').eq('id', 'default').maybeSingle(),
    supabase.from('ki_finder_log').select('status, input_tokens, output_tokens, ms, created_at, reason').gte('created_at', start.toISOString()).order('created_at', { ascending: false }).limit(5000),
    supabase.from('ki_destination_ideas').select('*').order('times', { ascending: false }).limit(200),
  ]);
  if (sErr || lErr || iErr) {
    return NextResponse.json({ missing: true }, { status: 200 });
  }

  const rows = log ?? [];
  const by = (s: string) => rows.filter(r => r.status === s).length;
  const counted = rows.filter(r => ['ok', 'offtopic', 'fallback', 'error'].includes(r.status));
  const usage = {
    requests: counted.length,
    ok: by('ok'),
    offtopic: by('offtopic'),
    fallback: by('fallback') + by('error'),
    limited: by('limit') + by('busy'),
    inputTokens: counted.reduce((n, r) => n + (r.input_tokens ?? 0), 0),
    outputTokens: counted.reduce((n, r) => n + (r.output_tokens ?? 0), 0),
    avgMs: counted.length ? Math.round(counted.reduce((n, r) => n + (r.ms ?? 0), 0) / counted.length) : 0,
    lastErrors: rows.filter(r => r.status === 'error' || r.status === 'fallback').slice(0, 5).map(r => ({ at: r.created_at, reason: r.reason })),
  };

  return NextResponse.json({
    settings: {
      mode: settings?.ki_finder_mode ?? 'off',
      monthlyLimit: settings?.ki_finder_monthly_limit ?? 500,
      ideaThreshold: settings?.ki_idea_threshold ?? 5,
    },
    hasKey: Boolean(process.env.ANTHROPIC_API_KEY),
    model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
    usage,
    ideas: ideas ?? [],
  }, { headers: { 'Cache-Control': 'no-store' } });
}

// PUT /api/admin/ki-finder → { mode, monthlyLimit, ideaThreshold }
export async function PUT(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 }); }

  const patch: Record<string, unknown> = {};
  if (body.mode !== undefined) {
    if (!['off', 'preview', 'on'].includes(String(body.mode))) return NextResponse.json({ error: 'Ungültiger Modus.' }, { status: 400 });
    if (body.mode !== 'off' && !process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'Es ist noch kein ANTHROPIC_API_KEY in Vercel hinterlegt.' }, { status: 400 });
    }
    patch.ki_finder_mode = body.mode;
  }
  if (body.monthlyLimit !== undefined) {
    const n = Math.round(Number(body.monthlyLimit));
    if (!Number.isFinite(n) || n < 0 || n > 100000) return NextResponse.json({ error: 'Monatslimit: 0 bis 100.000.' }, { status: 400 });
    patch.ki_finder_monthly_limit = n;
  }
  if (body.ideaThreshold !== undefined) {
    const n = Math.round(Number(body.ideaThreshold));
    if (!Number.isFinite(n) || n < 1 || n > 100) return NextResponse.json({ error: 'Schwelle: 1 bis 100.' }, { status: 400 });
    patch.ki_idea_threshold = n;
  }
  if (!Object.keys(patch).length) return NextResponse.json({ error: 'Nichts zu speichern.' }, { status: 400 });

  const supabase = createServerClient();
  const { error } = await supabase.from('site_settings').update(patch).eq('id', 'default');
  if (error) return NextResponse.json({ error: 'Speichern fehlgeschlagen. Wurde supabase/ki-reisefinder.sql ausgeführt?' }, { status: 500 });
  clearKiSettingsCache();
  return NextResponse.json({ ok: true });
}
