import { NextRequest, NextResponse } from 'next/server';
import { CAR_RENTAL_PICKUPS, resolveCarRentalPickup } from '@/lib/car-rental-config';

// Ortsvorschläge für das Mietwagen-Suchformular. Fragt die Ortssuche des
// CHECK24-Mietwagenrechners ab, damit der Abholort eindeutig ist und CHECK24
// direkt Angebote zeigt. Keine Nutzerdaten: nur der eingetippte Ortsname geht raus.
const CHECK24_SUGGEST = 'https://p350s0.mietwagen.check24.net/ajax/suggest';

type Suggestion = { id: number; name: string; type: string; iata: string | null; country: string | null };
type RawResult = {
  destination_id?: number; destination_name?: string; destinationnode_type?: string;
  destinationnode_iata?: string | null; country_name?: string | null; is_searchable?: boolean;
};

const TYPE_ORDER: Record<string, number> = { airport: 0, city_area: 1, railway: 2 };

async function fetchCheck24(q: string): Promise<Suggestion[]> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const res = await fetch(`${CHECK24_SUGGEST}?q=${encodeURIComponent(q)}`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', 'Accept-Language': 'de-DE,de;q=0.9' },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const results: RawResult[] = json?.data?.results ?? [];
    return results
      .filter(r => r.is_searchable && r.destination_id && r.destination_name)
      .map(r => ({
        id: Number(r.destination_id),
        name: String(r.destination_name),
        type: String(r.destinationnode_type || ''),
        iata: r.destinationnode_iata || null,
        country: r.country_name || null,
      }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get('q') || '').trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ results: [] });

  const out: Suggestion[] = [];
  // Inseln/Regionen („Kreta“) kann CHECK24 nicht direkt suchen → geprüften Flughafen vorschlagen
  const known = resolveCarRentalPickup(q);
  if (known) out.push({ id: known.id, name: known.label, type: 'airport', iata: null, country: null });

  const live = await fetchCheck24(q);
  for (const s of live) if (!out.some(o => o.id === s.id)) out.push(s);

  // Ohne Live-Treffer: Präfix-Suche in unserer Liste (z. B. „Kre“)
  if (!live.length && !known) {
    const n = q.toLowerCase();
    for (const [key, v] of Object.entries(CAR_RENTAL_PICKUPS)) {
      if (key.startsWith(n) && !out.some(o => o.id === v.id)) {
        out.push({ id: v.id, name: v.label, type: 'airport', iata: null, country: null });
      }
    }
  }

  const byType = (a: Suggestion, b: Suggestion) => (TYPE_ORDER[a.type] ?? 9) - (TYPE_ORDER[b.type] ?? 9);
  const sorted = known ? [out[0], ...out.slice(1).sort(byType)] : out.sort(byType);
  return NextResponse.json(
    { results: sorted.slice(0, 8) },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
  );
}
