import { ImageResponse } from 'next/og';
import { getDestinationBySlugPublic } from '@/repositories/destinations-cms';
import { SITE_URL } from '@/lib/site-config';
import { STORY_THEMES as THEMES } from '@/lib/creator-story';

// Story-Vorlagen für Creator (1080 × 1920, Instagram/TikTok-Story).
// ?typ=reiseziel&slug=kreta&name=Lisa  oder  ?typ=thema&thema=mietwagen&name=Lisa
// Das Foto steht als scharfe Karte in der Mitte (Querformat-Fotos würden im Vollbild
// unscharf), unten bleibt Platz für den Link-Sticker der App.

const W = 1080, H = 1920;

/** Datei über die Website laden. Bilder nur als JPG/PNG (WebP kann der Renderer nicht). */
async function load(src, asImage = true) {
  if (!src) return null;
  try {
    const res = await fetch(new URL(String(src).split('#')[0], SITE_URL), { cache: 'force-cache' });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (!asImage) return buf;
    const type = res.headers.get('content-type') || '';
    if (!/image\/(jpe?g|png)/.test(type)) return null;
    return `data:${type.split(';')[0]};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

const clean = (v, max) => String(v ?? '').replace(/[<>{}]/g, '').trim().slice(0, max);

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const typ = sp.get('typ') === 'thema' ? 'thema' : 'reiseziel';
  const name = clean(sp.get('name'), 30);

  let kicker = 'MEINE TIPPS FÜR', title = 'Reiseziele', sub = '', imageSrc = '/images/reisefinder.jpg';

  if (typ === 'thema') {
    const t = THEMES[sp.get('thema')] ?? THEMES.reisefinder;
    ({ kicker, title, sub } = t);
    imageSrc = t.image;
  } else {
    const slug = clean(sp.get('slug'), 80).toLowerCase();
    const dest = slug ? await getDestinationBySlugPublic(slug, { cdn: false }).catch(() => null) : null;
    if (dest) {
      title = dest.name;
      sub = dest.country && dest.country !== dest.name ? dest.country : '';
      imageSrc = dest.heroImage || dest.openGraphImage || imageSrc;
    }
  }

  const [photo0, logo, bold, medium] = await Promise.all([
    load(imageSrc),
    load('/images/logo/apearound-logo-hell.png'),
    load('/fonts/Poppins-Bold.ttf', false),
    load('/fonts/Poppins-Medium.ttf', false),
  ]);
  const photo = photo0 || (await load('/images/reisefinder.jpg'));
  const titleSize = title.length > 22 ? 84 : title.length > 14 ? 104 : 132;
  const fonts = [
    bold && { name: 'Poppins', data: bold, weight: 700, style: 'normal' },
    medium && { name: 'Poppins', data: medium, weight: 500, style: 'normal' },
  ].filter(Boolean);

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: 'linear-gradient(170deg, #0C1A2E 0%, #12345E 100%)', fontFamily: fonts.length ? 'Poppins' : 'sans-serif' }}>
        {/* Hintergrund: dasselbe Foto, stark abgedunkelt */}
        {photo && <img src={photo} width={W} height={H} style={{ position: 'absolute', top: 0, left: 0, width: W, height: H, objectFit: 'cover', opacity: 0.35 }} />}
        <div style={{ position: 'absolute', top: 0, left: 0, width: W, height: H, display: 'flex', background: 'linear-gradient(180deg, rgba(8,18,36,0.55) 0%, rgba(8,18,36,0.35) 45%, rgba(8,18,36,0.85) 100%)' }} />

        {/* Kopf: Kennzeichnung + Logo (unterhalb der Instagram-Leiste) */}
        <div style={{ position: 'absolute', top: 190, left: 72, right: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', padding: '10px 24px', borderRadius: 999, background: 'rgba(255,255,255,0.94)', color: '#0F172A', fontSize: 30, fontWeight: 700 }}>Werbung</div>
          {logo ? <img src={logo} height={92} style={{ height: 92 }} /> : <div style={{ display: 'flex', fontSize: 44, fontWeight: 700, color: '#FFFFFF' }}>ApeAround.de</div>}
        </div>

        {/* Titel */}
        <div style={{ position: 'absolute', top: 380, left: 72, right: 72, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignSelf: 'flex-start', padding: '12px 28px', borderRadius: 999, background: '#F97316', color: '#FFFFFF', fontSize: 32, fontWeight: 700, letterSpacing: 3 }}>{kicker}</div>
          <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.05, marginTop: 24 }}>{title}</div>
          {sub && <div style={{ display: 'flex', fontSize: 42, fontWeight: 500, color: '#7DD3FC', marginTop: 10, lineHeight: 1.25 }}>{sub}</div>}
        </div>

        {/* Foto als Karte */}
        {photo && (
          <div style={{ position: 'absolute', top: 800, left: 72, width: 936, height: 600, display: 'flex', borderRadius: 40, overflow: 'hidden', border: '6px solid rgba(255,255,255,0.95)', boxShadow: '0 30px 60px rgba(0,0,0,0.45)' }}>
            <img src={photo} width={924} height={588} style={{ width: 924, height: 588, objectFit: 'cover' }} />
          </div>
        )}

        {/* Hinweis auf den Link-Sticker; darunter bleibt Platz für den Sticker */}
        <div style={{ position: 'absolute', top: 1450, left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: '#FFFFFF' }}>Hier geht’s direkt dorthin</div>
          <div style={{ display: 'flex', width: 34, height: 34, marginTop: 14, borderRight: '7px solid #FFFFFF', borderBottom: '7px solid #FFFFFF', transform: 'rotate(45deg)' }} />
        </div>

        {/* Fuß */}
        <div style={{ position: 'absolute', bottom: 110, left: 72, right: 72, display: 'flex', justifyContent: 'center', color: '#CBD5E1', fontSize: 30, fontWeight: 500 }}>
          {name ? `Tipp von ${name} · apearound.de` : 'apearound.de'}
        </div>
      </div>
    ),
    { width: W, height: H, fonts, headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
  );
}
