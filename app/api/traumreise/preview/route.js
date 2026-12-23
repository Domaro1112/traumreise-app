import { NextResponse } from 'next/server';
import { matchTraumreise } from '@/lib/traumreise/match';
import { getResultImages } from '@/lib/traumreise/result-image';

// Live-Vorschau im Reisefinder: dieselbe Regel-Logik wie das Ergebnis,
// aber nur die drei Ziele mit Bild. Es wird nichts gespeichert.

const clean = (v, max = 40) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);
const list = (v, max = 6) => (typeof v === 'string' && v ? v.split(',').map(x => x.trim().slice(0, 40)).filter(Boolean).slice(0, max) : []);

export async function GET(request) {
  const p = request.nextUrl.searchParams;
  const moodIds = list(p.get('m'));
  if (!moodIds.length) return NextResponse.json({ items: [] });

  const input = {
    moodIds,
    interests: list(p.get('l')),
    season:   clean(p.get('s')),
    budget:   clean(p.get('b')),
    duration: clean(p.get('d')),
    freeText: '',
  };

  try {
    const analysis = matchTraumreise(input);
    const dests = (analysis?.destinations ?? []).slice(0, 3);
    const images = await getResultImages(dests, moodIds, input.season ?? null);
    const items = dests.map((d, i) => ({
      destination: d.destination,
      country: d.country,
      image: images[i] ?? null,
    }));
    return NextResponse.json({ items }, {
      // gleiche Auswahl → gleiche Antwort: darf kurz zwischengespeichert werden
      headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' },
    });
  } catch (err) {
    console.error('[traumreise/preview]', err);
    return NextResponse.json({ items: [] });
  }
}
