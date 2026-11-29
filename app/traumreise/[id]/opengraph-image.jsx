import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getSession } from '@/repositories/travel-funnel';
import { getResultImage } from '@/lib/traumreise/result-image';
import { SITE_URL } from '@/lib/site-config';

// Vorschaubild beim Teilen einer Traumreise (WhatsApp, Facebook, Messenger …):
// Foto des ersten Reiseziels, Name, Land und Motto – im ApeAround-Stil.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Meine Traumreise auf ApeAround';

/** Bild als data:-Adresse laden (eigene Dateien direkt, sonst über das Netz). Nur JPG/PNG. */
async function loadImage(src) {
  if (!src) return null;
  try {
    if (src.startsWith('/')) {
      try {
        const buf = await readFile(path.join(process.cwd(), 'public', src.split('?')[0]));
        const type = /\.png$/i.test(src) ? 'image/png' : 'image/jpeg';
        return `data:${type};base64,${buf.toString('base64')}`;
      } catch { /* Datei nicht im Server-Paket: über die Website laden */ }
    }
    const res = await fetch(new URL(src.split('#')[0], SITE_URL), { cache: 'force-cache' });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !/image\/(jpe?g|png)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${type.split(';')[0]};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }) {
  const { id } = await params;
  let dest = null, others = [], moods = [];
  try {
    const session = await getSession(id);
    const list = session?.generated_destinations?.destinations ?? [];
    dest = list[0] ?? null;
    others = list.slice(1, 3).map(d => d.destination);
    moods = session?.mood_selection ?? [];
  } catch { /* unbekannte Reise: allgemeines Bild */ }

  const photo = dest ? await loadImage(await getResultImage(dest, moods)) : null;
  const fallback = photo ? null : await loadImage('/og/traumreise.jpg');
  const logo = await loadImage('/images/logo/apearound-logo-hell.png');
  const tagline = String(dest?.tagline ?? '').replace(/^["„“]+|["“”]+$/g, '');

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0C1A2E', fontFamily: 'sans-serif' }}>
        {(photo || fallback) && (
          <img src={photo || fallback} width={1200} height={630} style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, objectFit: 'cover' }} />
        )}
        {/* Abdunklung für gut lesbare Schrift */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex', background: 'linear-gradient(90deg, rgba(8,18,36,0.92) 0%, rgba(8,18,36,0.70) 45%, rgba(8,18,36,0.10) 80%)' }} />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 64px', width: '100%' }}>
          <div style={{ display: 'flex' }}>
            {logo ? <img src={logo} height={64} style={{ height: 64 }} /> : <div style={{ fontSize: 40, fontWeight: 800, color: '#FFFFFF' }}>ApeAround.de</div>}
          </div>
          {dest ? (
            <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 760 }}>
              <div style={{ display: 'flex', alignSelf: 'flex-start', padding: '8px 18px', borderRadius: 999, background: '#F97316', color: '#FFFFFF', fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>MEINE TRAUMREISE</div>
              <div style={{ display: 'flex', fontSize: dest.destination.length > 18 ? 64 : 84, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.05, marginTop: 18 }}>{dest.destination}</div>
              <div style={{ display: 'flex', fontSize: 30, color: '#38BDF8', fontWeight: 700, marginTop: 8 }}>{dest.country}</div>
              {tagline && <div style={{ display: 'flex', fontSize: 28, color: '#E2E8F0', marginTop: 18, fontStyle: 'italic' }}>„{tagline.slice(0, 80)}“</div>}
            </div>
          ) : (
            <div style={{ display: 'flex', fontSize: 72, fontWeight: 800, color: '#FFFFFF' }}>Finde deine Traumreise</div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#CBD5E1', fontSize: 24 }}>
            <div style={{ display: 'flex' }}>{others.length ? `Außerdem passend: ${others.join(' · ')}` : 'Passende Reiseziele in wenigen Klicks'}</div>
            <div style={{ display: 'flex', padding: '12px 24px', borderRadius: 14, background: '#0EA5E9', color: '#FFFFFF', fontWeight: 700 }}>Finde deine auf apearound.de</div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
