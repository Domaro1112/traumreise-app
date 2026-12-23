import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ResultPageClient from './ResultPageClient';
import { getSession } from '@/repositories/travel-funnel';
import { buildAffiliateUrls, DURATION_MAP } from '@/lib/travel/affiliateUrls';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { check24PackageUrl as check24PackageFromRegion, check24RegionIdsForText } from '@/lib/check24-region';
import { getEarningProviders, getCachedAffiliateSettings } from '@/repositories/affiliate-settings';
import { CATALOG } from '@/lib/traumreise/catalog';
import { CATALOG_CHECK24_REGION } from '@/lib/traumreise/check24-catalog';
import { safetyNoteFor } from '@/lib/traumreise/safety-notes';
import { wantsCamping, campingOffersFor } from '@/lib/traumreise/camping-offers';
import { fewoDirektUrlFor } from '@/lib/traumreise/fewo-direkt';
import CreatorStyleResult from '@/components/creator/CreatorStyleResult';
import { loadCreatorContent } from '@/lib/creator-content-server';
import { contentHref } from '@/lib/creator-content';

const normName = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// Titelbilder der veröffentlichten Reiseziele – Treffer über Slug oder Namen
async function ownImageLookup() {
  const map = new Map();
  try {
    for (const d of await listPublishedDestinations()) {
      // CHECK24-Reiseziel-Nummer aus dem Admin (für vorausgefüllte Pauschalreise-Suche)
      if (d.check24RegionId) {
        if (d.slug) map.set(`c24:${normName(d.slug.replace(/-/g, ' '))}`, d.check24RegionId);
        if (d.name) map.set(`c24:${normName(d.name)}`, d.check24RegionId);
        (map.c24List ??= []).push({ name: d.name, check24RegionId: d.check24RegionId });
      }
      const img = d.heroImage;
      if (!img || /unsplash\.com/i.test(img)) continue;
      if (d.slug) map.set(normName(d.slug.replace(/-/g, ' ')), img);
      if (d.name) map.set(normName(d.name), img);
    }
  } catch { /* ohne Datenbank: Bilder je Region */ }
  return map;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const session = await getSession(id);
    const analysis = session?.generated_destinations;
    const first = analysis?.destinations?.[0];
    const title = first
      ? `Deine Traumreise: ${first.destination} & mehr | ApeAround`
      : 'Deine Traumreise | ApeAround';
    const description = first
      ? `Deine passenden Reiseziele: ${analysis.destinations.map(d => d.destination).join(', ')} – mit Reiseprofil, Aktivitäten und Kostenüberblick.`
      : 'Deine persönlichen Reiseideen von ApeAround.';
    return {
      title,
      description,
      robots:    { index: false, follow: false },
      alternates: { canonical: `/traumreise/${id}` },
      openGraph: {
        title,
        description,
        type: 'website',
        url:  `/traumreise/${id}`,
        siteName: 'ApeAround',
        locale: 'de_DE',
        // Vorschaubild kommt aus opengraph-image.jsx (Foto + Name des Reiseziels)
      },
      twitter: { card: 'summary_large_image', title, description },
    };
  } catch {
    return {
      title:  'Traumreise | ApeAround',
      robots: { index: false, follow: false },
    };
  }
}

export default async function TravelResultPage({ params }) {
  const { id } = await params;

  let session;
  try {
    session = await getSession(id);
  } catch {
    notFound();
  }

  const analysis = session?.generated_destinations;
  if (!analysis?.destinations?.length) {
    notFound();
  }

  // Rebuild affiliate URLs using stored budget/season/duration
  const { budget, season, duration } = session;

  // Detect alleinerziehende context via funnel_type (reliable for new sessions).
  // Legacy fallback: parse personal_note for sessions before funnel_type was introduced.
  const isSingleParent =
    session.funnel_type === 'single_parent' ||
    (session.funnel_type == null && (session.personal_note ?? '').includes('alleinerziehend'));

  // Maps age-group label from personal_note → representative integer age for providers.
  function mapNoteChildAge(n) {
    if (!n) return null;
    if (n.includes('0–3 Jahre'))   return 2;
    if (n.includes('4–6 Jahre'))   return 5;
    if (n.includes('7–10 Jahre'))  return 8;
    if (n.includes('11–14 Jahre')) return 12;
    if (n.includes('15+ Jahre'))   return 15;
    return null; // mehrere Kinder → omit age param
  }
  const resultsAdults   = isSingleParent ? 1 : 2;
  const resultsChildren = isSingleParent ? 1 : 0;
  const resultsChildAge = isSingleParent ? mapNoteChildAge(session.personal_note ?? '') : null;

  const ownImages = await ownImageLookup();
  // CHECK24 vorausfüllen: Reiseziel-Nummer aus dem Admin, sonst Nummern passender Ziele im Namen
  // (z. B. „Nordsee“). Ohne Nummer bleibt der bisherige Link.
  const check24RegionFor = dest =>
    ownImages.get(`c24:${normName(String(dest.catalogId ?? '').replace(/-/g, ' '))}`)
    ?? ownImages.get(`c24:${normName(dest.destination)}`)
    ?? check24RegionIdsForText(dest.destination, ownImages.c24List ?? [])
    ?? CATALOG_CHECK24_REGION[String(dest.catalogId ?? '')]
    ?? null;

  // Camping-Wunsch: neue Ergebnisse speichern ihn, ältere über den Freitext erkennen
  const campingWish = analysis.campingWish ?? wantsCamping({ freeText: session.personal_note ?? '' });

  // FeWo-direkt (CJ): nur mit eingetragener Website-ID (PID) im Admin
  let fewoPid = null;
  try {
    const s = (await getCachedAffiliateSettings())?.fewodirekt;
    if (s?.enabled) fewoPid = String(s.affiliate_id ?? '').trim() || null;
  } catch { /* ohne FeWo-Hinweis */ }

  const results = analysis.destinations.map(dest => {
    const urls = buildAffiliateUrls(dest, {
      budget, season, duration,
      adults:         resultsAdults,
      children:       resultsChildren,
      childAge:       resultsChildAge,
      isSingleParent,
    });
    const regionId = check24RegionFor(dest);
    return {
      ...dest,
      ownImage: ownImages.get(normName(String(dest.catalogId ?? '').replace(/-/g, ' '))) || ownImages.get(normName(dest.destination)) || null,
      ...urls,
      check24Url: regionId ? check24PackageFromRegion(regionId) : urls.check24Url,
      safetyNote: safetyNoteFor(dest.catalogId),
      campingOffers: campingWish ? campingOffersFor(dest) : [],
      fewoUrl: fewoPid ? fewoDirektUrlFor(dest, fewoPid) : null,
    };
  });

  // Creator-Tipp je Ziel: nur ein freigegebener Beitrag genau zu diesem Ziel (kein Länder-Treffer)
  const creatorTips = await Promise.all(results.map(async r => {
    const full = String(r.destination ?? '').trim();
    const short = full.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    for (const name of [...new Set([full, short])].filter(Boolean)) {
      const { items, matched } = await loadCreatorContent({ destination: name, limit: 1, fallbackLatest: false });
      const it = matched ? items[0] : null;
      if (it?.creator?.slug) {
        return {
          type: it.type, title: it.title, excerpt: it.excerpt ?? '',
          href: contentHref(it.type, it.slug), cover: it.images?.[0] ?? null,
          creatorName: it.creator.name ?? '', creatorImage: it.creator.image ?? null, creatorHref: `/creator/${it.creator.slug}`,
        };
      }
    }
    return null;
  }));
  const resultsWithTips = results.map((r, i) => (creatorTips[i] ? { ...r, creatorTip: creatorTips[i] } : r));

  // Überraschungsziel: ebenfalls mit CHECK24-Link (ältere Ergebnisse haben noch keine catalogId → über den Namen)
  const surpriseRaw = analysis.surprise ?? null;
  const surprise = surpriseRaw ? (() => {
    const catalogId = surpriseRaw.catalogId ?? CATALOG.find(c => c.destination === surpriseRaw.destination)?.id ?? null;
    const regionId = check24RegionFor({ ...surpriseRaw, catalogId });
    // Ohne eigene CHECK24-Regionsnummer (z. B. freier KI-Tipp wie „Insel Krk“): Suche über alle
    // geprüften CHECK24-Regionen unserer Katalog-Ziele im selben Land (Awin leitet nur
    // Regionsnummern sauber weiter, keine Länderseiten von urlaub.check24.de).
    const countryIds = !regionId ? [...new Set(CATALOG
      .filter(c => c.country === surpriseRaw.country)
      .flatMap(c => String(check24RegionFor({ catalogId: c.id, destination: c.destination }) ?? '').split('@')[0].split(','))
      .filter(Boolean))].slice(0, 8).join(',') : '';
    return {
      ...surpriseRaw, catalogId,
      check24Url: regionId ? check24PackageFromRegion(regionId) : (countryIds ? check24PackageFromRegion(countryIds) : null),
      check24Scope: regionId ? 'region' : (countryIds ? 'country' : null),
      safetyNote: safetyNoteFor(catalogId),
    };
  })() : null;

  // Map stored duration value → TravelResultView format
  // Handles both raw funnel values (e.g. 'one_week') and already-mapped API values (e.g. 'week')
  const displayDuration = DURATION_MAP[duration] ?? duration ?? 'week';

  return (
    <>
      <Header />
      <main style={{ paddingTop: '88px', minHeight: '100vh', background: 'linear-gradient(90deg, #EAF3FF 0%, #FFFFFF 16%, #FFFFFF 84%, #EAF3FF 100%)' }}>
        {analysis.creatorSlug && <CreatorStyleResult slug={analysis.creatorSlug} destinations={results} />}
        <ResultPageClient
          earning={await getEarningProviders()}
          sessionId={id}
          results={resultsWithTips}
          personality={analysis.personality}
          interests={session.mood_selection ?? []}
          packingList={analysis.packingList}
          surprise={surprise}
          duration={displayDuration}
          budget={budget ?? null}
          needsEmailGate={!session.email_submitted_at}
          funnelType={session.funnel_type ?? null}
          season={season ?? null}
          kiInfo={analysis.matching?.ki?.used ? { wishReply: analysis.wishReply ?? null } : null}
        />
        {analysis.creatorSlug && <CreatorStyleResult slug={analysis.creatorSlug} destinations={results} part="posts" />}
      </main>
      <Footer />
    </>
  );
}
