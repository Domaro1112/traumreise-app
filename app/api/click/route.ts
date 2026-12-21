import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { classifyUserAgent, visitorHash, clientIp, DUPLICATE_WINDOW_MS } from '@/lib/click-filter';
import { pathFromReferrer } from '@/lib/creator-program';

// Klickzählung für Partnerlinks, die NICHT über /go/ laufen dürfen (z. B. FeWo-direkt/CJ:
// Links müssen unverändert bleiben). Der Link selbst geht direkt zum Partner; der Browser
// meldet den Klick hier nur per sendBeacon. Kein Cookie, keine IP-Speicherung (nur Hash wie bei /go/).
// Creator werden hier bewusst nicht zugeordnet.

export const dynamic = 'force-dynamic';

// Nur diese Anbieter und nur ihre eigenen Tracking-Domains werden angenommen
const ALLOWED: Record<string, RegExp> = {
  fewodirekt: /^https:\/\/www\.(anrdoezrs\.net|jdoqocy\.com|kqzyfj\.com|tkqlhce\.com|dpbolvw\.net)\/click-\d+-\d+(\?url=https%3A%2F%2Fwww\.fewo-direkt\.de%2F[A-Za-z0-9%._~'()!*-]*)?$/,
};

export async function POST(request: NextRequest) {
  let body: { provider?: string; url?: string; destination?: string } = {};
  try { body = JSON.parse(await request.text()); } catch { /* leer */ }
  const provider = String(body.provider ?? '');
  const url = String(body.url ?? '');
  const rx = ALLOWED[provider];
  if (!rx || !rx.test(url)) return new NextResponse(null, { status: 204 });

  const destination = String(body.destination ?? '').slice(0, 120) || null;
  const ua = request.headers.get('user-agent') ?? '';
  const referrer = request.headers.get('referer') ?? null;
  const isAdmin = request.cookies.getAll().some(c => c.name.startsWith('sb-'));
  const hash = visitorHash(clientIp(request.headers), ua);

  after(async () => {
    try {
      const supabase = createServerClient();
      const { device, bot } = classifyUserAgent(ua);
      let reason: string | null = bot ? 'bot' : isAdmin ? 'admin' : null;
      if (!reason) {
        const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
        const { data } = await supabase.from('affiliate_clicks').select('id')
          .eq('visitor_hash', hash).eq('provider', provider).gte('created_at', since).limit(1);
        if (data?.length) reason = 'doppelklick';
      }
      const base = { provider, affiliate_url: url, user_agent: ua || null, referrer, destination_name: destination };
      let { error } = await supabase.from('affiliate_clicks').insert({
        ...base, device, visitor_hash: hash, is_bot: Boolean(reason), bot_reason: reason, source_path: pathFromReferrer(referrer),
      });
      if (error) ({ error } = await supabase.from('affiliate_clicks').insert(base));
    } catch { /* nicht blockierend */ }
  });

  return new NextResponse(null, { status: 204 });
}
