import { ImageResponse } from 'next/og';
import { createServerClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site-config';

// ─────────────────────────────────────────────────────────────────────────────
// Vorschaubild beim Teilen eines Creator-Profils (WhatsApp, Facebook, X …)
// /vorschaubild/creator/<slug> → 1200 × 630 JPEG mit Hero-Bild, Profilbild,
// Name, Kurzbeschreibung und ApeAround-Logo. Nur freigegebene Profile.
// JPEG statt PNG, weil WhatsApp große Vorschaubilder weglässt.
// ─────────────────────────────────────────────────────────────────────────────

export const runtime = 'nodejs';

const W = 1200, H = 630;
const FALLBACK_HERO = '/images/creator/creator-header-2.jpg';
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

/** Nur eigene Quellen (Website und eigener Supabase-Speicher). */
function ownUrl(raw) {
  if (!raw) return null;
  try {
    const url = new URL(String(raw).split('#')[0], SITE_URL);
    const hosts = new Set(['apearound.de', 'www.apearound.de', new URL(SITE_URL).hostname]);
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) hosts.add(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname);
    return hosts.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

async function fetchBuffer(raw) {
  const url = ownUrl(raw);
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: 'force-cache' });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > MAX_SOURCE_BYTES ? null : buf;
  } catch {
    return null;
  }
}

/** Bild laden, mit sharp verkleinern (auch WebP) und als data:-Adresse liefern. */
async function prepared(sharp, raw, w, h) {
  const buf = await fetchBuffer(raw);
  if (!buf) return null;
  try {
    const out = await sharp(buf, { failOn: 'none' })
      .rotate()
      .resize(w, h, { fit: 'cover', position: sharp.strategy.attention })
      .flatten({ background: '#0C1A2E' })
      .jpeg({ quality: 82 })
      .toBuffer();
    return `data:image/jpeg;base64,${out.toString('base64')}`;
  } catch {
    return null;
  }
}

const clean = (v, max) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
};

export async function GET(_request, { params }) {
  const { slug } = await params;
  let profile = null;
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('creator_profiles')
      .select('slug, display_name, short_bio, hero_image_url, profile_image_url, status')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();
    profile = data ?? null;
  } catch { /* unbekannt → Ersatzbild */ }

  if (!profile) return Response.redirect(new URL('/og/creator.jpg', SITE_URL), 302);

  const { default: sharp } = await import('sharp');
  const [hero, avatar, logo, bold, medium] = await Promise.all([
    prepared(sharp, profile.hero_image_url || FALLBACK_HERO, W, H).then(x => x ?? prepared(sharp, FALLBACK_HERO, W, H)),
    prepared(sharp, profile.profile_image_url, 220, 220),
    fetchBuffer('/images/logo/apearound-logo-hell.png').then(b => (b ? `data:image/png;base64,${b.toString('base64')}` : null)),
    fetchBuffer('/fonts/Poppins-Bold.ttf'),
    fetchBuffer('/fonts/Poppins-Medium.ttf'),
  ]);
  const fonts = [
    bold && { name: 'Poppins', data: bold, weight: 700, style: 'normal' },
    medium && { name: 'Poppins', data: medium, weight: 500, style: 'normal' },
  ].filter(Boolean);

  const name = clean(profile.display_name, 32);
  const bio = clean(profile.short_bio, 110);
  const initial = name.slice(0, 1).toUpperCase() || 'A';
  const nameSize = name.length > 22 ? 52 : name.length > 16 ? 62 : 72;

  const png = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: '#0C1A2E', fontFamily: fonts.length ? 'Poppins' : 'sans-serif' }}>
        {hero && <img src={hero} width={W} height={H} style={{ position: 'absolute', top: 0, left: 0, width: W, height: H, objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', top: 0, left: 0, width: W, height: H, display: 'flex', background: 'linear-gradient(90deg, rgba(12,26,46,0.94) 0%, rgba(12,26,46,0.86) 34%, rgba(12,26,46,0.40) 58%, rgba(12,26,46,0.05) 78%)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, display: 'flex', background: 'linear-gradient(90deg, #0EA5E9, #38BDF8)' }} />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '52px 64px 46px', width: 720, height: H }}>
          <div style={{ display: 'flex' }}>
            {logo ? <img src={logo} height={78} style={{ height: 78 }} /> : <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>ApeAround.de</div>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {avatar ? (
                <img src={avatar} width={128} height={128} style={{ width: 128, height: 128, borderRadius: 64, border: '5px solid #FFFFFF', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: 128, height: 128, borderRadius: 64, border: '5px solid #FFFFFF', background: '#0369A1', color: '#FFFFFF', fontSize: 56, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{initial}</div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 26 }}>
                <div style={{ display: 'flex', alignSelf: 'flex-start', padding: '7px 16px', borderRadius: 999, background: '#F97316', color: '#FFFFFF', fontSize: 17, fontWeight: 700, letterSpacing: 2 }}>CREATOR CLUB</div>
                <div style={{ display: 'flex', fontSize: 22, fontWeight: 500, color: '#7DD3FC', marginTop: 10 }}>Reisetipps aus eigener Erfahrung</div>
              </div>
            </div>
            <div style={{ display: 'flex', fontSize: nameSize, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.05, marginTop: 26, letterSpacing: -1 }}>{name}</div>
            {bio && <div style={{ display: 'flex', fontSize: 23, fontWeight: 500, color: '#E2E8F0', lineHeight: 1.45, marginTop: 14, maxWidth: 600 }}>{bio}</div>}
          </div>
          <div style={{ display: 'flex', fontSize: 21, fontWeight: 500, color: '#7DD3FC' }}>{`apearound.de/creator/${clean(profile.slug, 40)}`}</div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts },
  );

  try {
    const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true, progressive: true }).toBuffer();
    return new Response(jpeg, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch {
    return png;
  }
}
