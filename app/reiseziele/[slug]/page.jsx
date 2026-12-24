import { notFound, permanentRedirect } from 'next/navigation';
import ArticleDisclaimer from '@/components/blog/ArticleDisclaimer';
import AASafetyBox from '@/components/travel/AASafetyBox';
import { safetyNoteForDestinationPage } from '@/lib/travel/safety-pages';
import PartnerOfferCard from '@/components/partner/PartnerOfferCard';
import Link from 'next/link';
import { ChevronRight, MapPin, Clock, Calendar, Globe, Lightbulb, Star, Plane, ArrowRight, Info } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import DestinationAffiliateSection from '@/components/destinations/DestinationAffiliateSection';
import DestinationFAQ from '@/components/destinations/DestinationFAQ';
import DestinationGallery from '@/components/destinations/DestinationGallery';
import { getDestinationBySlugPublic, listPublishedSlugs, listPublishedDestinations } from '@/repositories/destinations-cms';
import { getBlogArticleBySlugPublic, listPublishedBlogSlugs } from '@/repositories/blog-cms';
import { ogImagesFrom, metaDescription } from '@/lib/seo/og';
import { parseInlineLinks, stripInlineLinks } from '@/lib/inline-links';
import CreatorVideos from '@/components/creator/CreatorVideos';
import ShareButton from '@/components/share/ShareButton';
import { campingInfoFor, camperFitsDestination } from '@/lib/camping-config';
import { loadPublishedVideos, videoJsonLd } from '@/lib/creator-videos-server';
import CreatorContentPreview from '@/components/creator/CreatorContentPreview';
import { loadCreatorContent } from '@/lib/creator-content-server';
import { getEarningProviders, getActiveProviderId } from '@/repositories/affiliate-settings';
import FewoDirektCard from '@/components/partner/FewoDirektCard';
import { fewoDirektUrlForPage } from '@/lib/traumreise/fewo-direkt';
import BookingCard from '@/components/partner/BookingCard';
import { bookingGoUrl, bookingSearchUrl, bookingTermFor } from '@/lib/partner/booking';

const BASE_URL = 'https://apearound.de';

// Allow on-demand rendering for slugs not yet in generateStaticParams()
// (destinations published after the last build). Without this, Next.js 16.x
// returns 404 for any slug that wasn't pre-built.
export const dynamicParams = true;

// ISR: re-generate pre-built pages from fresh DB data every 60 seconds so
// content updates appear without a full redeployment.
export const revalidate = 60;

// ── Resolve: Supabase-only (no static fallback) ──────────────────────────────
async function resolveDestination(slug) {
  const dest = await getDestinationBySlugPublic(slug);
  if (dest) {
    console.info(`[page] resolveDestination: DB hit for "${slug}" (${dest.name})`);
    return dest;
  }
  console.warn(`[page] resolveDestination: "${slug}" not found or not published → notFound()`);
  return null;
}

// ── Alte oder falsche Adressen weiterleiten statt Fehlerseite ────────────────
// 1) Blogartikel unter /reiseziele/… (z. B. alte Links) → /reiseblog/…
// 2) Reiseziel mit leicht anderem Slug (z. B. /reiseziele/ostsee → /reiseziele/ostsee-deutschland)
const toSlug = s => String(s ?? '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

async function redirectOrNotFound(slug) {
  const s = toSlug(slug);
  if (s) {
    const article = await getBlogArticleBySlugPublic(s).catch(() => null);
    if (article) permanentRedirect(`/reiseblog/${s}`);
    const all = await listPublishedDestinations().catch(() => []);
    const hits = all.filter(d => d?.slug && d.slug !== s && (
      toSlug(d.name) === s || d.slug.startsWith(`${s}-`) || toSlug(d.name).startsWith(`${s}-`)
    ));
    // nur eindeutige Treffer weiterleiten, sonst lieber die Fehlerseite
    if (hits.length === 1) permanentRedirect(`/reiseziele/${hits[0].slug}`);
    // 3) Kein Reiseziel, aber genau ein passender Blogartikel (z. B. /reiseziele/sansibar → /reiseblog/sansibar-reisefuehrer)
    const blogSlugs = await listPublishedBlogSlugs().catch(() => []);
    const blogHits = blogSlugs.filter(b => typeof b === 'string' && b.startsWith(`${s}-`));
    if (blogHits.length === 1) permanentRedirect(`/reiseblog/${blogHits[0]}`);
  }
  notFound();
}

// ── Static params ─────────────────────────────────────────────────────────────
export async function generateStaticParams() {
  try {
    const slugs = await listPublishedSlugs();
    return slugs.map(slug => ({ slug }));
  } catch {
    return [];
  }
}

// ── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const dest = await resolveDestination(slug);
  if (!dest) return {};

  const title = dest.seoTitle ?? `${dest.name} Urlaub – Tipps, beste Reisezeit & Angebote | ApeAround`;
  const description = metaDescription(dest.seoDescription ?? `Entdecke ${dest.name}: beste Reisezeit, Highlights, Hotels, Flüge, Mietwagen und Aktivitäten für deinen Urlaub in ${dest.country}.`);
  const canonical = dest.canonicalUrl ?? `${BASE_URL}/reiseziele/${dest.slug}`;
  const ogImage   = dest.openGraphImage ?? dest.heroImage;
  const ogTitle   = dest.openGraphTitle ?? title;
  const ogDesc    = dest.openGraphDescription ?? description;
  const twImage   = dest.twitterImage ?? ogImage;
  const twTitle   = dest.twitterTitle ?? ogTitle;
  const twDesc    = dest.twitterDescription ?? ogDesc;

  return {
    title,
    description,
    keywords: [dest.name, dest.country, dest.region, 'Urlaub', 'Reiseziel', 'Tipps', 'Hotels', 'Flüge', 'ApeAround'].filter(Boolean),
    robots: { index: true, follow: true },
    openGraph: {
      title:       ogTitle,
      description: ogDesc,
      url:         canonical,
      type:        'website',
      siteName: 'ApeAround',
      locale: 'de_DE',
      images: ogImagesFrom(ogImage, `${dest.name} Urlaub`, 'reiseziele'),
    },
    twitter: {
      card:        'summary_large_image',
      title:       twTitle,
      description: twDesc,
      images:      ogImagesFrom(twImage, `${dest.name} Urlaub`, 'reiseziele').map(i => i.url),
    },
    alternates: {
      canonical,
    },
  };
}

// ── JSON-LD builder ───────────────────────────────────────────────────────────
function buildJsonLd(dest) {
  const url = `${BASE_URL}/reiseziele/${dest.slug}`;
  // Bilder für Google: vollständige URL, ohne Ausschnitt-Angabe (#fd=…), Hero zuerst
  const images = [...new Set([dest.heroImage, dest.openGraphImage, ...(dest.galleryImages ?? []).slice(0, 3)]
    .map(u => String(u || '').split('#')[0].trim())
    .filter(u => u && !/unsplash\.com/i.test(u))
    .map(u => (u.startsWith('/') ? `${BASE_URL}${u}` : u)))];

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': url + '#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Startseite', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Reiseziele', item: `${BASE_URL}/reiseziele` },
      { '@type': 'ListItem', position: 3, name: dest.name, item: url },
    ],
  };

  const webpage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url,
    url,
    name: `${dest.name} Urlaub – Tipps, beste Reisezeit & Angebote`,
    description: dest.shortDescription,
    inLanguage: 'de-DE',
    isPartOf: { '@type': 'WebSite', '@id': `${BASE_URL}/#website`, name: 'ApeAround', url: BASE_URL },
    breadcrumb: { '@id': url + '#breadcrumb' },
    ...(images.length ? { primaryImageOfPage: { '@type': 'ImageObject', url: images[0] } } : {}),
    ...(dest.updatedAt ? { dateModified: dest.updatedAt } : {}),
    publisher: { '@type': 'Organization', '@id': `${BASE_URL}/#organization`, name: 'ApeAround', url: BASE_URL },
  };

  const touristDestination = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    '@id': url + '#destination',
    name: dest.name,
    description: stripInlineLinks(dest.shortDescription || dest.aiSummary),
    url,
    image: images.length ? images : undefined,
    touristType: dest.travelType?.length
      ? dest.travelType.map(t => ({ '@type': 'Audience', audienceType: t }))
      : undefined,
    includesAttraction: dest.highlights?.length
      ? dest.highlights.map(h => ({ '@type': 'TouristAttraction', name: h }))
      : undefined,
  };

  const schemas = [breadcrumb, webpage, touristDestination];

  if (dest.faq?.length > 0) {
    const faqPage = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: dest.faq.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: stripInlineLinks(item.answer) },
      })),
    };
    schemas.push(faqPage);
  }

  return schemas;
}

// ── Subcomponents (server) ────────────────────────────────────────────────────

function QuickFactRow({ icon: Icon, label, value }) {
  return (
    <div className="dest-qf-row" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 0' }}>
      <span style={{ width: '30px', height: '30px', borderRadius: '9px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={14} strokeWidth={2} color="#0EA5E9" />
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</div>
        <div style={{ fontSize: '14px', color: '#0F172A', fontWeight: 600, lineHeight: 1.5 }}>{value}</div>
      </div>
    </div>
  );
}

function QuickFacts({ facts, variant = 'sidebar' }) {
  if (!facts || !Object.keys(facts).length) return null;
  const rows = [
    facts.currency      && <QuickFactRow key="cur"  icon={Globe}    label="Währung"        value={facts.currency} />,
    facts.language      && <QuickFactRow key="lang" icon={Globe}    label="Sprache"        value={facts.language} />,
    facts.bestMonths    && <QuickFactRow key="best" icon={Calendar} label="Beste Monate"   value={facts.bestMonths} />,
    facts.timezone      && <QuickFactRow key="tz"   icon={Clock}    label="Zeitzone"       value={facts.timezone} />,
    facts.visaRequired  && <QuickFactRow key="visa" icon={Globe}    label="Visum"          value={facts.visaRequired} />,
    facts.avgTempSummer && <QuickFactRow key="temp" icon={Globe}    label="Ø Temp. Sommer" value={facts.avgTempSummer} />,
    facts.flightTime    && <QuickFactRow key="fly"  icon={Plane}    label="Anreise & Flug" value={facts.flightTime} />,
  ].filter(Boolean);
  if (!rows.length) return null;
  return (
    <div
      className={variant === 'inline' ? 'dest-qf dest-qf-inline' : 'dest-qf'}
      style={{ background: '#F8FAFF', border: '1.5px solid #E2E8F0', borderRadius: '20px', padding: '20px 22px', marginBottom: variant === 'inline' ? '40px' : '20px' }}
    >
      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.01em' }}>
        Quick Facts
      </h3>
      <div className="dest-qf-grid">{rows}</div>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <p style={{ fontSize: '11px', fontWeight: 700, color: '#0EA5E9', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '10px' }}>
      {children}
    </p>
  );
}

function SectionHeading({ children }) {
  return (
    <h2
      style={{
        fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
        fontSize: 'clamp(20px, 2.5vw, 28px)',
        fontWeight: 800,
        color: '#0F172A',
        margin: '0 0 16px',
        letterSpacing: '-0.02em',
      }}
    >
      {children}
    </h2>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default async function DestinationPage({ params }) {
  const { slug } = await params;
  const dest = await resolveDestination(slug);
  if (!dest) await redirectOrNotFound(slug);

  const camping = campingInfoFor(dest);
  // Buchungs-Buttons nur für Partner, die im Admin aktiviert sind und eine ID haben
  const earningProviders = await getEarningProviders();
  // Wohnmobil-Hinweis (TUI CAMPER) nur bei Campingzielen und klassischen Camper-Ländern
  const camper = earningProviders.includes('tuicamper') && camperFitsDestination(dest);
  // Link zu unserem Ratgeber /wohnmobil-mieten (eigene Seite, keine Anzeige)
  const camperGuide = camperFitsDestination(dest);
  // FeWo-direkt (CJ): nur mit aktiver PID im Admin; direkter, unveränderter CJ-Link
  const fewoPid = await getActiveProviderId('fewodirekt');
  const fewoUrl = fewoPid ? fewoDirektUrlForPage(dest, fewoPid) : null;
  // Booking.com (CJ): Hotelsuche für das Reiseziel, nur wenn im Admin aktiv
  const bookingHref = earningProviders.includes('booking') ? bookingGoUrl(bookingSearchUrl(bookingTermFor(dest))) : null;
  const videos = await loadPublishedVideos({ destinationSlug: dest.slug || slug, limit: 12 });
  // Creator-Beiträge: passende als eigene Rubrik, die übrigen rechts als Vorschau
  // Sind es mehr als 3 passende, führt ein Link zu allen im Reiseblog (nichts verschwindet).
  const cc = await loadCreatorContent({ destination: dest.name, country: dest.country, limit: 12 });
  const creatorMatched = cc.items.slice(0, Math.min(cc.matched, 3));
  const creatorOthers = cc.items.slice(cc.matched).slice(0, 3);
  const schemas = [...buildJsonLd(dest), ...videoJsonLd(videos)];

  // Ähnliche Ziele: nur veröffentlichte Reiseziele verlinken (sonst entstehen 404-Links,
  // die Suchmaschinen als Fehler melden). Name aus dem echten Datensatz.
  const publishedForSimilar = (dest.similarDestinations ?? []).length
    ? await listPublishedDestinations().catch(() => [])
    : [];
  const publishedBySlug = new Map(publishedForSimilar.filter(d => d?.slug).map(d => [d.slug, d]));
  const similarDests = (dest.similarDestinations ?? [])
    .filter(Boolean)
    .map(s => publishedBySlug.get(s))
    .filter(d => d && d.slug !== dest.slug)
    .map(d => ({ slug: d.slug, name: d.name }));

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <Header />
      <main style={{ paddingTop: '80px', background: '#FFFFFF', minHeight: '100vh' }}>

        {/* ── HERO ── */}
        <section
          className="dest-hero hero-full hero-fade"
          style={{
            '--hero-fade-h': 'clamp(56px, 7vw, 110px)',
            '--hero-fade-rgb': '255 255 255',
            '--focus-d': dest.imageAltTexts?.hero_focus || '50% 50%',
            '--focus-m': dest.imageAltTexts?.hero_focus_mobile || dest.imageAltTexts?.hero_focus || '50% 50%',
            backgroundImage: dest.heroGradient,
            backgroundSize: 'cover',
            overflow: 'hidden',
            paddingTop: 'clamp(48px, 7vw, 88px)',
            paddingBottom: 'clamp(64px, 8vw, 112px)',
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          {/* Hero-Bild als echtes <img>: nur so kann Google es als Vorschaubild in der Suche nutzen */}
          {dest.heroImage && (
            <img
              src={dest.heroImage}
              alt={dest.imageAltTexts?.hero || `${dest.name} Urlaub`}
              className="hero-focus-img"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,20,40,0.48) 0%, rgba(10,20,40,0.16) 55%, rgba(10,20,40,0) 80%), linear-gradient(to top, rgba(10,20,40,0.55) 0%, rgba(10,20,40,0) 55%)', pointerEvents: 'none' }} />
          <Container style={{ position: 'relative', zIndex: 2, width: '100%' }}>

            {/* Breadcrumb */}
            <nav aria-label="Brotkrumennavigation" style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', flexWrap: 'wrap' }}>
              {[
                { label: 'Startseite', href: '/' },
                { label: 'Reiseziele', href: '/reiseziele' },
                { label: dest.name, href: null },
              ].map((crumb, i, arr) => (
                <span key={crumb.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {crumb.href
                    ? <Link href={crumb.href} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', textDecoration: 'none', fontWeight: 500 }}>{crumb.label}</Link>
                    : <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.90)', fontWeight: 600 }}>{crumb.label}</span>
                  }
                  {i < arr.length - 1 && <ChevronRight size={12} strokeWidth={2} color="rgba(255,255,255,0.40)" />}
                </span>
              ))}
            </nav>

            <h1
              style={{
                fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                fontSize: 'clamp(32px, 5.5vw, 68px)',
                fontWeight: 900,
                color: '#FFFFFF',
                margin: '0 0 10px',
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
                textShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              {dest.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
              <MapPin size={14} strokeWidth={2} color="rgba(255,255,255,0.80)" />
              <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>
                {dest.country}{dest.region ? ` · ${dest.region}` : ''}
              </span>
            </div>

            <p style={{ fontSize: 'clamp(15px, 1.5vw, 18px)', color: 'rgba(255,255,255,0.78)', maxWidth: '580px', lineHeight: 1.65, marginBottom: '28px' }}>
              {dest.shortDescription}
            </p>

            {/* Hero CTAs */}
            {!dest.isPlaceholder && (
              <div className="dest-hero-ctas">
                {[
                  { label: 'Hotels ansehen', href: '#angebote' },
                  { label: 'Flüge suchen', href: '#angebote' },
                  { label: 'Reise planen', href: '/#reiseplaner' },
                ].map(cta => (
                  <a
                    key={cta.label}
                    href={cta.href}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '10px 20px',
                      borderRadius: '12px',
                      background: cta.label === 'Reise planen'
                        ? 'linear-gradient(135deg, #F97316 0%, #FBBF24 100%)'
                        : 'rgba(255,255,255,0.15)',
                      border: cta.label === 'Reise planen' ? 'none' : '1.5px solid rgba(255,255,255,0.35)',
                      backdropFilter: 'blur(6px)',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      textDecoration: 'none',
                      fontFamily: 'inherit',
                    }}
                  >
                    {cta.label}
                    <ArrowRight size={13} strokeWidth={2.5} />
                  </a>
                ))}
                <ShareButton
                  variant="pill"
                  placement="up"
                  heading={`${dest.name} teilen`}
                  url={`/reiseziele/${dest.slug}`}
                  title={`${dest.name} – Reisetipps auf ApeAround`}
                  text={dest.shortDescription ? String(dest.shortDescription).slice(0, 140) : ''}
                  image={dest.heroImage || ''}
                />
              </div>
            )}
          </Container>
        </section>

        {/* ── CONTENT ── */}
        <section className="dest-content-section">
          <Container>
            <style>{`
              .destination-layout { }
              @media (min-width: 960px) { .destination-layout { grid-template-columns: minmax(0, 1fr) 340px !important; } }
              .dest-qf-grid > .dest-qf-row + .dest-qf-row { border-top: 1px solid #EEF2F7; }
              /* Unter 960 px gibt es keine Seitenleiste – dann stehen die Quick Facts im Inhalt, zweispaltig */
              .dest-qf-inline { display: none; }
              .dest-partner-inline { display: none; }
              @media (max-width: 959px) { .dest-partner-inline { display: block; margin-bottom: 40px; } }
              @media (max-width: 959px) {
                .dest-qf-inline { display: block; }
                .dest-qf-inline .dest-qf-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); column-gap: 20px; }
                .dest-qf-inline .dest-qf-grid > .dest-qf-row + .dest-qf-row { border-top: none; }
                .dest-qf-inline .dest-qf-row { border-bottom: 1px solid #EEF2F7; }
              }
              .dest-gallery-thumb:hover img { transform: scale(1.04); }
              /* Genau ein passender Creator-Beitrag: am Computer rechts unter den Angebots-Kacheln,
                 auf Handy und Tablet (keine Seitenleiste) wie bisher im Inhalt */
              .dest-creator-side { display: none; }
              @media (min-width: 960px) {
                .dest-creator-main.is-single { display: none; }
                .dest-creator-side { display: block; margin-bottom: 16px; padding: 18px; border-radius: 20px; background: linear-gradient(160deg,#FAF5FF 0%,#F0F9FF 100%); border: 1px solid #E9D5FF; }
                .dest-creator-side .ccp-section { margin-bottom: 0; }
                .dest-creator-side .ccp-sec-head { margin-bottom: 14px; }
                .dest-creator-side .ccp-sec-h { font-size: 17px; line-height: 1.25; }
                .dest-creator-side .ccp-grid { grid-template-columns: 1fr; }
              }
            `}</style>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: '48px', alignItems: 'start' }}
              className="destination-layout">

              {/* ── Main column ── */}
              <div>
                <AASafetyBox note={safetyNoteForDestinationPage(dest.slug)} />

                {/* Placeholder notice */}
                {dest.isPlaceholder && (
                  <div style={{
                    background: '#FFF7ED',
                    border: '1.5px solid #FED7AA',
                    borderRadius: '16px',
                    padding: '20px 24px',
                    marginBottom: '40px',
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'flex-start',
                  }}>
                    <Info size={18} strokeWidth={2} color="#F97316" style={{ flexShrink: 0, marginTop: '1px' }} />
                    <div>
                      <p style={{ fontWeight: 700, color: '#9A3412', margin: '0 0 5px', fontSize: '15px' }}>
                        Seite in Vorbereitung
                      </p>
                      <p style={{ color: '#C2410C', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
                        Wir arbeiten gerade am vollständigen Reiseführer für {dest.name}. Buchungsangebote findest du bereits jetzt über die Links unten.
                      </p>
                    </div>
                  </div>
                )}

                {/* Zusammenfassung (LLMO) */}
                {dest.aiSummary && (
                  <div
                    itemScope
                    itemType="https://schema.org/Article"
                    style={{
                      background: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
                      border: '1.5px solid #BAE6FD',
                      borderRadius: '20px',
                      padding: '24px 28px',
                      marginBottom: '40px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Star size={13} strokeWidth={2.5} color="#FFFFFF" />
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#0284C7', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                       ApeAround Zusammenfassung
                      </span>
                    </div>
                    <p itemProp="description" style={{ fontSize: '15px', color: '#0F172A', lineHeight: 1.8, margin: '0 0 16px' }}>
                      {parseInlineLinks(dest.aiSummary)}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                      {dest.bestTravelTime && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Calendar size={12} strokeWidth={2} color="#0EA5E9" />
                          <span style={{ fontSize: '12px', color: '#0284C7', fontWeight: 600 }}>
                            <strong>Beste Zeit:</strong> {dest.bestTravelTime}
                          </span>
                        </div>
                      )}
                      {dest.idealDuration && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={12} strokeWidth={2} color="#0EA5E9" />
                          <span style={{ fontSize: '12px', color: '#0284C7', fontWeight: 600 }}>
                            <strong>Dauer:</strong> {dest.idealDuration}
                          </span>
                        </div>
                      )}
                      {dest.travelType?.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Globe size={12} strokeWidth={2} color="#0EA5E9" />
                          <span style={{ fontSize: '12px', color: '#0284C7', fontWeight: 600 }}>
                            {dest.travelType.join(' · ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Facts für Handy/Tablet (dort gibt es keine Seitenleiste) */}
                <QuickFacts facts={dest.quickFacts} variant="inline" />

                {/* Long description */}
                {dest.longDescription && (
                  <div style={{ marginBottom: '40px' }}>
                    <SectionLabel>Über das Reiseziel</SectionLabel>
                    <SectionHeading>Warum {dest.name}?</SectionHeading>
                    <p style={{ fontSize: '16px', color: '#374151', lineHeight: 1.85, margin: 0 }}>
                      {parseInlineLinks(dest.longDescription)}
                    </p>
                  </div>
                )}

                {/* Highlights */}
                {dest.highlights?.length > 0 && (
                  <div style={{ marginBottom: '40px' }}>
                    <SectionLabel>Must-See</SectionLabel>
                    <SectionHeading>Highlights</SectionHeading>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                      {dest.highlights.map((h, i) => (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                            background: '#F8FAFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '14px',
                            padding: '14px 16px',
                          }}
                        >
                          <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                            <span style={{ color: '#fff', fontSize: '11px', fontWeight: 800 }}>{i + 1}</span>
                          </div>
                          <span style={{ fontSize: '14px', color: '#1E293B', fontWeight: 500, lineHeight: 1.4 }}>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Best travel time */}
                {dest.bestTravelTime && dest.longDescription && (
                  <div style={{ marginBottom: '40px' }}>
                    <SectionLabel>Planung</SectionLabel>
                    <SectionHeading>Beste Reisezeit</SectionHeading>
                    <div style={{ background: '#F0FDF4', border: '1.5px solid #A7F3D0', borderRadius: '16px', padding: '18px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <Calendar size={15} strokeWidth={2} color="#059669" />
                        <span style={{ fontSize: '15px', fontWeight: 700, color: '#065F46' }}>{dest.bestTravelTime}</span>
                      </div>
                      <p style={{ fontSize: '14px', color: '#064E3B', lineHeight: 1.7, margin: 0 }}>
                        {dest.name === 'Mallorca' && 'Mai bis Oktober bieten die besten Bedingungen. Schulterzeit April/Oktober ist ideal für Wanderer und Radfahrer, Juli/August am touristischsten.'}
                        {dest.name === 'Bali' && 'Die Trockenzeit April bis Oktober ist optimal. Die Regenzeit November–März bringt tropische Regengüsse, macht die Insel aber deutlich günstiger.'}
                        {dest.name === 'Kreta' && 'Mai, Juni und September sind optimal: angenehme Temperaturen, wenige Touristen. Juli und August sind heiß und voll, aber ideal für Strandurlaub.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* CHECK24-Hinweise – nur unter 960 px (darüber stehen sie in der Seitenleiste) */}
                <div className="dest-partner-inline">
                  <PartnerOfferCard kind="package" destinationName={dest.name} check24RegionId={dest.check24RegionId} compact />
                  {dest.carRentalRecommended && <PartnerOfferCard kind="car" destinationName={dest.name} compact />}
                  {camping && <PartnerOfferCard kind="camping" destinationName={dest.name} targetUrl={camping.url} placeLabel={camping.label} compact />}
                  {camper && <PartnerOfferCard kind="camper" destinationName={dest.name} compact />}
                  <BookingCard href={bookingHref} place={dest.name} compact />
                  <FewoDirektCard url={fewoUrl} place={dest.name} compact />
                  {camperGuide && (
                    <Link href="/wohnmobil-mieten" style={{ display: 'flex', alignItems: 'center', gap: '6px', minHeight: '44px', margin: '-8px 0 12px', padding: '0 4px', fontSize: '13.5px', fontWeight: 700, color: '#0284C7', textDecoration: 'none' }}>
                      <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /> Tipps zum Wohnmobil mieten
                    </Link>
                  )}
                </div>

                {/* Insider tips */}
                {dest.insiderTips?.length > 0 && (
                  <div style={{ marginBottom: '40px' }}>
                    <SectionLabel>Insider-Wissen</SectionLabel>
                    <SectionHeading>Tipps & Tricks</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {dest.insiderTips.map((tip, i) => (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            gap: '12px',
                            alignItems: 'flex-start',
                            padding: '14px 16px',
                            background: '#FFFBEB',
                            border: '1px solid #FDE68A',
                            borderRadius: '14px',
                          }}
                        >
                          <Lightbulb size={15} strokeWidth={2} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                          <p style={{ fontSize: '14px', color: '#374151', lineHeight: 1.65, margin: 0 }}>{parseInlineLinks(tip)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gallery */}
                {dest.galleryImages?.length > 0 && (
                  <div style={{ marginBottom: '40px' }}>
                    <SectionLabel>Bilder</SectionLabel>
                    <SectionHeading>Bilder aus {dest.name}</SectionHeading>
                    <DestinationGallery
                      images={dest.galleryImages.map((url, i) => ({
                        url,
                        alt: dest.imageAltTexts?.[`gallery_${i}`] || `${dest.name} ${i + 1}`,
                      }))}
                    />
                  </div>
                )}

                {/* Videos von Creatorn (Player lädt erst nach Klick) */}
                {videos.length > 0 && (
                  <div style={{ marginBottom: '40px' }} id="videos">
                    <SectionLabel>Videos</SectionLabel>
                    <SectionHeading>{dest.name} im Video – von unseren Creatorn</SectionHeading>
                    <CreatorVideos videos={videos} showCreator />
                  </div>
                )}

                {/* Beiträge von Creatorn zu diesem Ziel */}
                {creatorMatched.length > 0 && (
                  <div id="creator" className={`dest-creator-main${creatorMatched.length === 1 ? ' is-single' : ''}`}>
                    <CreatorContentPreview
                      variant="section"
                      items={creatorMatched}
                      title={`${dest.name} – Tipps von unseren Creatorn`}
                      subtitle="Echte Erfahrungen, Routen und Geheimtipps von Reisenden, die selbst dort waren."
                      moreHref={cc.matched > 3 ? `/reiseblog?kategorie=Creator&q=${encodeURIComponent(dest.name)}` : undefined}
                      moreLabel={`Alle ${cc.matched} Creator-Beiträge zu ${dest.name}`}
                    />
                  </div>
                )}

                {/* Similar destinations */}
                {similarDests.length > 0 && (
                  <div style={{ marginBottom: '40px' }}>
                    <SectionLabel>Ähnliche Ziele</SectionLabel>
                    <SectionHeading>Das könnte dir auch gefallen</SectionHeading>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {similarDests.map(s => (
                        <Link
                          key={s.slug}
                          href={`/reiseziele/${s.slug}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '10px 18px',
                            borderRadius: '12px',
                            background: '#F8FAFF',
                            border: '1.5px solid #E2E8F0',
                            color: '#334155',
                            textDecoration: 'none',
                            fontSize: '14px',
                            fontWeight: 600,
                          }}
                        >
                          <MapPin size={12} strokeWidth={2} color="#94A3B8" />
                          {s.name}
                          <ArrowRight size={12} strokeWidth={2.5} color="#94A3B8" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Affiliate section (client) – nur wenn mindestens ein Partner aktiv ist */}
                {earningProviders.some(p => ['check24', 'booking', 'getyourguide'].includes(p)) && (
                  <div id="angebote">
                    <SectionLabel>Buchung</SectionLabel>
                    <DestinationAffiliateSection destination={dest} earningProviders={earningProviders} />
                  </div>
                )}

                {/* FAQ (client accordion) */}
                <DestinationFAQ faq={dest.faq} destinationName={dest.name} />

                {!dest.isPlaceholder && (
                  <ShareButton
                    variant="block"
                    heading={`Lust auf ${dest.name}? Teile die Seite`}
                    note="Mit Reisebegleitung, Familie oder Freunden – zum gemeinsamen Planen."
                    url={`/reiseziele/${dest.slug}`}
                    title={`${dest.name} – Reisetipps auf ApeAround`}
                    text={dest.shortDescription ? String(dest.shortDescription).slice(0, 140) : ''}
                    image={dest.heroImage || ''}
                  />
                )}

                <ArticleDisclaimer lastUpdated={dest.updatedAt} />

              </div>

              {/* ── Sidebar ── */}
              <aside>

                {/* Quick Facts */}
                <QuickFacts facts={dest.quickFacts} />

                {/* CHECK24-Hinweise */}
                <PartnerOfferCard kind="package" destinationName={dest.name} check24RegionId={dest.check24RegionId} />
                {dest.carRentalRecommended && <PartnerOfferCard kind="car" destinationName={dest.name} />}
                {camping && <PartnerOfferCard kind="camping" destinationName={dest.name} targetUrl={camping.url} placeLabel={camping.label} />}
                {camper && <PartnerOfferCard kind="camper" destinationName={dest.name} />}
                <BookingCard href={bookingHref} place={dest.name} />
                <FewoDirektCard url={fewoUrl} place={dest.name} />
                {camperGuide && (
                  <Link href="/wohnmobil-mieten" style={{ display: 'flex', alignItems: 'center', gap: '6px', minHeight: '44px', margin: '-8px 0 12px', padding: '0 4px', fontSize: '13.5px', fontWeight: 700, color: '#0284C7', textDecoration: 'none' }}>
                    <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /> Tipps zum Wohnmobil mieten
                  </Link>
                )}

                {/* Genau ein passender Creator-Beitrag: hier statt im Inhalt (nur am Computer) */}
                {creatorMatched.length === 1 && (
                  <div className="dest-creator-side">
                    <CreatorContentPreview
                      variant="section"
                      headingLevel={3}
                      items={creatorMatched}
                      title={`${dest.name} – Tipp von unseren Creatorn`}
                    />
                  </div>
                )}

                {/* Weitere Creator-Beiträge als kleine Vorschau */}
                {creatorOthers.length > 0 && (
                  <div style={{ marginBottom: '16px' }}>
                    <CreatorContentPreview items={creatorOthers} title="Von unseren Creatorn" />
                  </div>
                )}

                {/* Finder CTA */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #0C1A3A 0%, #0B3D6B 40%, #0EA5E9 100%)',
                    borderRadius: '20px',
                    padding: '22px 22px',
                    textAlign: 'center',
                  }}
                >
                  <Plane size={24} strokeWidth={1.5} color="#BAE6FD" style={{ marginBottom: '12px' }} />
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 800, color: '#FFFFFF', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                    {dest.name} personalisiert planen
                  </h3>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.70)', lineHeight: 1.6, marginBottom: '16px' }}>
                    Finde in wenigen Klicks heraus, ob es zu dir passt – kostenlos.
                  </p>
                  <Link
                    href="/#reiseplaner"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '11px 20px',
                      borderRadius: '12px',
                      background: '#FFFFFF',
                      color: '#0284C7',
                      fontSize: '13px',
                      fontWeight: 800,
                      textDecoration: 'none',
                      fontFamily: 'inherit',
                    }}
                  >
                    <Plane size={13} strokeWidth={2.5} />
                    Jetzt planen
                    <ArrowRight size={12} strokeWidth={2.5} />
                  </Link>
                </div>
              </aside>
            </div>
          </Container>
        </section>

      </main>
      <Footer />
    </>
  );
}
