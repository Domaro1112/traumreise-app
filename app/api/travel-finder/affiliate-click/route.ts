import { NextRequest, NextResponse } from 'next/server';
import { trackAffiliateClick } from '@/repositories/travel-funnel';
import { buildProviderUrl, buildDestinationSearchQuery, AFFILIATE_PROVIDERS } from '@/lib/affiliate-config';
import { generateAffiliateUrl } from '@/lib/affiliate';
import { getDestinationCheck24Url } from '@/repositories/destinations-cms';
import { check24PackageUrl } from '@/lib/travel/affiliateUrls';

interface DestinationPayload {
  name:                  string;
  country?:              string;
  region?:               string;
  affiliateSearchIntent?: string;
  slug?:                 string;
}

interface RequestBody {
  provider:    string;
  destination: DestinationPayload;
  sessionId?:  string;
  leadId?:     string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RequestBody;
    const { provider, destination, sessionId, leadId } = body;

    // Validate provider
    const isValidProvider = (id: string): id is keyof typeof AFFILIATE_PROVIDERS =>
      Object.prototype.hasOwnProperty.call(AFFILIATE_PROVIDERS, id);
    if (!provider || !isValidProvider(provider)) {
      return NextResponse.json({ error: 'Ungültiger Anbieter.' }, { status: 400 });
    }
    if (!destination?.name) {
      return NextResponse.json({ error: 'Zielname fehlt.' }, { status: 400 });
    }

    // Build URL and search query server-side — client never constructs these
    const searchQuery = buildDestinationSearchQuery(destination);
    let baseUrl = buildProviderUrl(provider, destination);

    // CHECK24: im Admin hinterlegter Suchlink des Reiseziels (serverseitig per Slug gelesen,
    // nur CHECK24-Adressen – der Browser kann keine eigene Ziel-URL unterschieben).
    // check24.net-Links mit Reiseziel-Nummer füllen das Reiseziel beim Vergleich vor.
    if (provider === 'check24') {
      const stored = destination.slug ? await getDestinationCheck24Url(String(destination.slug)) : null;
      if (stored && /^https:\/\/([a-z0-9-]+\.)*check24\.(de|net)\//i.test(stored.trim())) {
        baseUrl = stored.trim();
      } else {
        // Sonst die passende Pauschalreisen-Seite (Region bzw. Land), nicht die allgemeine Startseite
        baseUrl = check24PackageUrl({ catalogId: destination.slug, country: destination.country });
      }
    }

    if (!baseUrl) {
      return NextResponse.json({ error: 'URL konnte nicht gebaut werden.' }, { status: 500 });
    }

    // Inject affiliate ID from central settings (cached, non-blocking on error)
    const redirectUrl = await generateAffiliateUrl(provider, baseUrl);

    const referrer = request.headers.get('referer') ?? undefined;

    // Fire-and-forget tracking (non-blocking)
    trackAffiliateClick({
      sessionId:          sessionId           ?? null,
      leadId:             leadId              ?? null,
      destinationName:    destination.name,
      destinationCountry: destination.country ?? undefined,
      destinationRegion:  destination.region  ?? undefined,
      provider,
      affiliateUrl:       redirectUrl,
      searchQuery,
      referrer,
    }).catch(e => console.error('[affiliate-click] tracking error:', e));

    return NextResponse.json({ redirectUrl });
  } catch (err) {
    console.error('[travel-finder/affiliate-click]', err);
    // Never block a user redirect due to tracking failures
    return NextResponse.json({ error: 'Fehler beim Verarbeiten des Klicks.' }, { status: 500 });
  }
}
