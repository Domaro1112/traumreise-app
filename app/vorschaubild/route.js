// ─────────────────────────────────────────────────────────────────────────────
// Vorschaubild beim Teilen (WhatsApp, Facebook, X …)
// /vorschaubild?src=<Bild-URL> → 1200 × 630 JPEG, meist unter 200 KB.
// Hintergrund: Hochgeladene Artikel- und Reiseziel-Bilder sind oft mehrere MB groß;
// WhatsApp lässt so große Vorschaubilder einfach weg.
// Bewusst nicht unter /api/, weil robots.txt /api/ sperrt.
// Erlaubt sind nur Bilder von der eigenen Seite und aus dem eigenen Supabase-Speicher.
// ─────────────────────────────────────────────────────────────────────────────
import { SITE_URL } from '@/lib/site-config';

export const runtime = 'nodejs';

const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const W = 1200;
const H = 630;

function allowedHosts() {
  const hosts = new Set(['apearound.de', 'www.apearound.de']);
  for (const u of [SITE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL]) {
    try { if (u) hosts.add(new URL(u).hostname); } catch { /* ungültige URL ignorieren */ }
  }
  return hosts;
}

function resolveSource(raw) {
  if (!raw) return null;
  const value = String(raw).split('#')[0];
  try {
    const url = value.startsWith('/') ? new URL(value, SITE_URL) : new URL(value);
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return null;
    return allowedHosts().has(url.hostname) || url.hostname === new URL(SITE_URL).hostname ? url : null;
  } catch {
    return null;
  }
}

export async function GET(request) {
  const source = resolveSource(new URL(request.url).searchParams.get('src'));
  if (!source) return new Response('Bildquelle nicht erlaubt', { status: 400 });

  let input;
  try {
    const res = await fetch(source, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return Response.redirect(source.toString(), 302);
    const len = Number(res.headers.get('content-length') || 0);
    if (len > MAX_SOURCE_BYTES) return Response.redirect(source.toString(), 302);
    input = Buffer.from(await res.arrayBuffer());
    if (input.length > MAX_SOURCE_BYTES) return Response.redirect(source.toString(), 302);
  } catch {
    return Response.redirect(source.toString(), 302);
  }

  try {
    const { default: sharp } = await import('sharp');
    const jpeg = await sharp(input, { failOn: 'none' })
      .rotate()
      .resize(W, H, { fit: 'cover', position: sharp.strategy.attention })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 78, mozjpeg: true, progressive: true })
      .toBuffer();

    return new Response(jpeg, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(jpeg.length),
        // Vercel-CDN hält das Bild ein Jahr; neue Bilder haben ohnehin neue URLs
        'Cache-Control': 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400',
      },
    });
  } catch {
    // Falls die Umwandlung scheitert, wenigstens das Originalbild liefern
    return Response.redirect(source.toString(), 302);
  }
}
