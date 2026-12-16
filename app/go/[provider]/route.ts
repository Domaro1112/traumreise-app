import { NextRequest, NextResponse, after } from 'next/server';
import { generateAffiliateUrl, injectAffiliateParam, isAllowedAffiliateUrl, cleanCheck24Url, check24NetTarget } from '@/lib/affiliate';
import { AFFILIATE_PROVIDERS, AWIN_MERCHANT_IDS, buildAwinDeeplink } from '@/lib/affiliate-config';
import { getCachedAffiliateSettings } from '@/repositories/affiliate-settings';
import { createServerClient } from '@/lib/supabase/server';
import {
  classifyUserAgent, visitorHash, clientIp,
  DUPLICATE_WINDOW_MS, BURST_WINDOW_MS, BURST_MIN_CLICKS,
} from '@/lib/click-filter';
import { creatorForClick, pathFromReferrer, refFromRequest } from '@/lib/creator-program';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  // Kopierte CHECK24-Links: persönliche Klick-Kennung entfernen
  const targetUrl = cleanCheck24Url(request.nextUrl.searchParams.get('url') ?? '');

  // Pflichtparameter
  if (!targetUrl) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Sicherheit: nur erlaubte Domains — kein Open Redirect
  if (!isAllowedAffiliateUrl(targetUrl)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  let finalUrl = targetUrl;

  try {
    const providerConfig = (AFFILIATE_PROVIDERS as Record<string, { network?: string; buildUrl?: (u?: string) => string }>)[provider];

    if (providerConfig?.network === 'awin' && providerConfig.buildUrl) {
      // AWIN-Anbieter: Tracking-URL nur aufbauen wenn Affiliate-ID konfiguriert + aktiviert.
      // targetUrl (die Such-URL des Anbieters) wird als ued= in den AWIN-Deeplink eingebettet.
      // Ohne ID gehen wir direkt zur sauberen Provider-URL (targetUrl) — kein AWIN-Redirect.
      const settings = await getCachedAffiliateSettings();
      const setting  = settings[provider];

      if (setting?.enabled && setting?.affiliate_id) {
        const awinBase = providerConfig.buildUrl(targetUrl);
        finalUrl = injectAffiliateParam(awinBase, 'awinaffid', setting.affiliate_id);
      }
      // else: finalUrl bleibt = targetUrl (saubere Provider-URL)
    } else {
      // Nicht-AWIN-Anbieter: bestehende Logik
      finalUrl = await generateAffiliateUrl(provider, targetUrl);
    }
  } catch {
    // Weiterleitung ohne Tracking im Fehlerfall — kein Abbruch
  }

  // Creator-Programm: Klick dem Creator zuordnen (?ref= am Link oder in der Herkunftsseite)
  const clickId = crypto.randomUUID();
  let creatorId: string | null = null;
  try {
    const match = await creatorForClick(refFromRequest(request.nextUrl.searchParams.get('ref'), request.headers.get('referer')), provider);
    if (match?.mode === 'direct') {
      // Direktabrechnung (z. B. CHECK24): Link läuft mit der Awin-ID des Creators,
      // der Partner zahlt direkt an ihn. ApeAround wird daran nicht beteiligt.
      const creatorAwinId = String(match.creator.awin_publisher_id ?? '').trim();
      const u = new URL(finalUrl);
      if (/(^|\.)awin1\.com$/.test(u.hostname)) {
        u.searchParams.set('awinaffid', creatorAwinId);
        u.searchParams.set('clickref', 'apearound');
        u.searchParams.delete('clickref2');
        finalUrl = u.toString();
        creatorId = match.creator.id;
      } else {
        // Kein Awin-Link (z. B. eigene ID im Admin deaktiviert): Deeplink mit der ID des Creators bauen
        const key = provider.startsWith('check24_') ? 'check24' : provider;
        const mid = (AWIN_MERCHANT_IDS as Record<string, number>)[key];
        if (mid) {
          const target = key === 'check24' ? check24NetTarget(targetUrl) : targetUrl;
          finalUrl = `${buildAwinDeeplink(mid, creatorAwinId, target)}&clickref=apearound`;
          creatorId = match.creator.id;
        }
      }
    } else if (match) {
      creatorId = match.creator.id;
      const u = new URL(finalUrl);
      // Nur Awin gibt clickref an uns zurück – damit kommt die Buchung beim richtigen Creator an
      if (/(^|\.)awin1\.com$/.test(u.hostname)) {
        u.searchParams.set('clickref', match.creator.ref_code);
        u.searchParams.set('clickref2', clickId.replace(/-/g, ''));
        finalUrl = u.toString();
      }
    }
  } catch { /* Zuordnung ist optional */ }

  console.log('[GO_REDIRECT_HIT]', { provider, targetUrl, finalUrl, changed: finalUrl !== targetUrl });

  // Klick-Tracking nach der Weiterleitung (blockiert den Nutzer nicht)
  const ua       = request.headers.get('user-agent') ?? '';
  const referrer = request.headers.get('referer') ?? null;
  const sourcePath = pathFromReferrer(referrer);
  const isAdmin  = request.cookies.getAll().some(c => c.name.startsWith('sb-'));
  const hash     = visitorHash(clientIp(request.headers), ua);

  after(async () => {
    try {
      const supabase = createServerClient();
      const { device, bot } = classifyUserAgent(ua);
      let reason: string | null = bot ? 'bot' : isAdmin ? 'admin' : null;

      if (!reason) {
        const since = new Date(Date.now() - BURST_WINDOW_MS).toISOString();
        const { data: recent } = await supabase
          .from('affiliate_clicks')
          .select('id, provider, created_at, is_bot')
          .eq('visitor_hash', hash)
          .gte('created_at', since);
        const list = recent ?? [];
        const dupSince = Date.now() - DUPLICATE_WINDOW_MS;
        if (list.some(r => r.provider === provider && new Date(r.created_at).getTime() >= dupSince)) {
          reason = 'doppelklick';
        } else if (list.length + 1 >= BURST_MIN_CLICKS) {
          reason = 'serie';
          // die vorherigen Klicks dieser Serie ebenfalls markieren
          const ids = list.filter(r => !r.is_bot).map(r => r.id);
          if (ids.length) {
            await supabase.from('affiliate_clicks').update({ is_bot: true, bot_reason: 'serie' }).in('id', ids);
          }
        }
      }

      const base = { provider, affiliate_url: finalUrl, user_agent: ua || null, referrer };
      const full = { ...base, device, visitor_hash: hash, is_bot: Boolean(reason), bot_reason: reason };
      let { error } = await supabase.from('affiliate_clicks').insert({
        ...full, id: clickId, creator_id: creatorId, source_path: sourcePath,
      });
      // Falls die neuen Spalten noch nicht angelegt sind: wie bisher speichern
      if (error) ({ error } = await supabase.from('affiliate_clicks').insert(full));
      if (error) await supabase.from('affiliate_clicks').insert(base);
    } catch { /* non-blocking */ }
  });

  const response = NextResponse.redirect(finalUrl, { status: 302 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
