import { NextRequest, NextResponse } from 'next/server';
import { matchTraumreiseDetailed } from '@/lib/traumreise/match';
import { kiActiveFor, refineWithKi } from '@/lib/traumreise/ki-finder';
import { isAdminRequest } from '@/lib/admin-auth';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { createSession, saveAnalysis } from '@/repositories/travel-funnel';
import { createServerClient } from '@/lib/supabase/server';
import { CATALOG } from '@/lib/traumreise/catalog';
import { placeKey } from '@/lib/place-coords';

type CatalogEntry = { id: string; destination: string; country: string; tagline?: string; whySurprising?: string; highlights?: string[] };

// „Reise wie …“: Überraschungsziel aus den Orten des Creators (Lieblingsziele, Beiträge, Videos)
// statt eines zufälligen Geheimtipps. Ohne passenden Ort gibt es kein Überraschungsziel.
async function creatorSurprise(slug: string, taken: Set<string>) {
  try {
    const supabase = createServerClient();
    const { data: profile } = await supabase.from('creator_profiles')
      .select('id, display_name, destinations').eq('slug', slug).eq('status', 'published').maybeSingle();
    if (!profile) return null;
    const [{ data: posts }, { data: videos }] = await Promise.all([
      supabase.from('creator_submissions').select('destination, country').eq('creator_profile_id', profile.id).eq('status', 'published').limit(100),
      supabase.from('creator_videos').select('destination_slug').eq('creator_profile_id', profile.id).eq('status', 'published').limit(50),
    ]);
    const names: string[] = [
      ...(profile.destinations ?? []),
      ...(posts ?? []).flatMap(p => [p.destination, p.country]),
      ...(videos ?? []).map(v => v.destination_slug),
    ].filter(Boolean).map(String);
    const keys = new Set(names.flatMap(n => [placeKey(n), ...placeKey(n).split('-')]).filter(k => k.length > 2));
    const catalog = CATALOG as unknown as CatalogEntry[];
    const hit = catalog.find(c => !taken.has(c.id) && !taken.has(placeKey(c.destination))
      && (keys.has(placeKey(c.id)) || keys.has(placeKey(c.destination)) || keys.has(placeKey(c.destination.split(/[ (&]/)[0]))));
    if (!hit) return null;
    const first = String(profile.display_name ?? '').split(' ')[0];
    return {
      destination: hit.destination,
      country: hit.country,
      catalogId: hit.id,
      tagline: hit.tagline,
      whySurprising: `Ein Lieblingsziel von ${first}: ${hit.whySurprising || (hit.highlights ?? []).join(' · ')}`,
      fromCreator: true,
    };
  } catch {
    return null;
  }
}

// Regelbasierter Reisefinder.
// Wählt passende Ziele aus dem Traumreise-Katalog, speichert das Ergebnis in
// travel_funnel_sessions und gibt die Session-ID für /traumreise/[id] zurück.

const ALLOWED_SP_KEYS = ['childAge', 'travelMode', 'holidayType', 'childcareNeed', 'stressLevel', 'budgetLevel', 'priorities'] as const;

function cleanString(v: unknown, max = 60): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;
}

function cleanStringArray(v: unknown, maxItems = 12): string[] {
  return Array.isArray(v) ? v.filter(x => typeof x === 'string').map(x => x.slice(0, 60)).slice(0, maxItems) : [];
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const moodIds   = cleanStringArray(body.moodIds);
  const interests = cleanStringArray(body.interests);
  const freeText  = typeof body.freeText === 'string' ? body.freeText.trim().slice(0, 500) : '';
  const budget    = cleanString(body.budget);
  const duration  = cleanString(body.duration);
  const season    = cleanString(body.season);
  const funnelType = cleanString(body.funnel_type);
  const source     = cleanString(body.source, 120);

  let singleParent: Record<string, unknown> | undefined;
  if (body.singleParent && typeof body.singleParent === 'object') {
    const sp = body.singleParent as Record<string, unknown>;
    singleParent = {};
    for (const key of ALLOWED_SP_KEYS) {
      singleParent[key] = key === 'priorities' ? cleanStringArray(sp[key]) : cleanString(sp[key]);
    }
  }

  const input = { moodIds, interests, freeText, budget, duration, season, singleParent };
  const detailed = matchTraumreiseDetailed(input);
  let analysis = detailed.analysis;
  // „Reise wie …“ aus einem Creator-Profil: Ergebnis zeigt dazu die Tipps dieses Creators
  const creatorSlug = typeof body.creator === 'string' && /^[a-z0-9-]{2,80}$/.test(body.creator) ? body.creator : null;
  if (creatorSlug) {
    const a = analysis as Record<string, unknown> & { destinations: { catalogId?: string; destination: string }[] };
    a.creatorSlug = creatorSlug;
    const taken = new Set<string>(a.destinations.flatMap(d => [d.catalogId ?? '', placeKey(d.destination)]).filter(Boolean));
    a.surprise = await creatorSurprise(creatorSlug, taken);
  }

  // KI-Reisefinder (Admin-Schalter). Nicht für „Reise wie …“, dort zählt der Creator.
  // Bei jedem Problem bleibt das regelbasierte Ergebnis stehen.
  if (!creatorSlug && analysis.destinations.length) {
    try {
      const isAdmin = await isAdminRequest(request).catch(() => false);
      const ki = await kiActiveFor({ isAdmin });
      if (ki.active) {
        const known = (await listPublishedDestinations({ cdn: false }).catch(() => []))
          .map((d: { name?: string; slug?: string }) => ({ name: String(d.name ?? ''), slug: String(d.slug ?? '') }))
          .filter((d: { name: string }) => d.name);
        const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.headers.get('x-real-ip') || '';
        analysis = await refineWithKi({
          analysis, input: detailed.normalized, ranked: detailed.ranked, build: detailed.build, packing: detailed.packing,
          ip, mode: ki.mode, settings: ki.settings, knownDestinations: known,
        });
      }
    } catch (err) {
      console.error('[traumreise] KI-Finder übersprungen:', err);
    }
  }

  if (!analysis.destinations.length) {
    return NextResponse.json({ error: 'Es konnten keine passenden Reiseziele gefunden werden.' }, { status: 500 });
  }

  try {
    const session = await createSession({
      moodSelection: moodIds,
      season,
      budget,
      duration,
      personalNote: freeText || undefined,
      userAgent:    request.headers.get('user-agent') ?? undefined,
      referrer:     request.headers.get('referer') ?? undefined,
      funnelType,
      source,
    });
    await saveAnalysis(session.id, analysis);
    return NextResponse.json({ id: session.id });
  } catch (err) {
    console.error('[traumreise] Supabase error:', err);
    return NextResponse.json(
      { error: 'Dein Ergebnis konnte nicht gespeichert werden. Bitte versuche es noch einmal.' },
      { status: 500 },
    );
  }
}
