import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { IMG_WIDTHS, IMG_DEFAULT_WIDTH } from '@/lib/image-cdn';

// ─────────────────────────────────────────────────────────────────────────────
// Bild-Proxy: /img/<pfad-im-bucket>?w=1280&v=…
// Holt das Original einmal aus Supabase Storage, verkleinert es (WebP) und
// liefert es mit langem Cache aus. Vercel speichert die Antwort im CDN –
// weitere Aufrufe kosten weder Supabase-Datenvolumen noch Rechenzeit.
// Nur Bilder aus dem eigenen Bucket „destinations“ – kein offener Proxy.
// ─────────────────────────────────────────────────────────────────────────────

export const runtime = 'nodejs';
export const maxDuration = 30;

const BUCKET = 'destinations';
const MAX_INPUT = 25 * 1024 * 1024;

type Params = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { path } = await params;
  const base = String(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
  const clean = (path ?? []).map(s => decodeURIComponent(s));
  const ok = base && clean.length > 0 && clean.length <= 6
    && clean.every(s => /^[A-Za-z0-9._~-]+$/.test(s) && s !== '.' && s !== '..')
    && /\.(jpe?g|png|webp)$/i.test(clean[clean.length - 1]);
  if (!ok) return new NextResponse('Not found', { status: 404 });

  const sp = request.nextUrl.searchParams;
  const wanted = Number(sp.get('w')) || IMG_DEFAULT_WIDTH;
  const width = IMG_WIDTHS.find(w => w >= wanted) ?? IMG_WIDTHS[IMG_WIDTHS.length - 1];
  const version = (sp.get('v') ?? '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);

  const original = `${base}/storage/v1/object/public/${BUCKET}/${clean.map(encodeURIComponent).join('/')}${version ? `?v=${version}` : ''}`;

  try {
    const res = await fetch(original, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (!res.ok) {
      return new NextResponse('Not found', { status: res.status === 404 || res.status === 400 ? 404 : 502, headers: { 'Cache-Control': 'public, max-age=60' } });
    }
    const input = Buffer.from(await res.arrayBuffer());
    if (input.length > MAX_INPUT) return NextResponse.redirect(original, 302);

    const out = await sharp(input, { failOn: 'none' })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 74, effort: 4 })
      .toBuffer();

    return new NextResponse(new Uint8Array(out), {
      headers: {
        'Content-Type': 'image/webp',
        // Mit Versionsnummer ändert sich das Bild nie → 1 Jahr. Ohne: Browser 1 Tag, CDN 30 Tage.
        'Cache-Control': version
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    // Im Zweifel das Original zeigen – lieber groß als gar nicht
    return NextResponse.redirect(original, 302);
  }
}
