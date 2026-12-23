import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import NewsletterSection from '@/components/landing/NewsletterSection';
import ArticleJsonLd from '@/components/blog/ArticleJsonLd';
import ArticleHero from '@/components/blog/ArticleHero';
import ArticleContent from '@/components/blog/ArticleContent';
import ArticleKeyTakeaways from '@/components/blog/ArticleKeyTakeaways';
import ArticleFAQ from '@/components/blog/ArticleFAQ';
import ArticleDisclaimer from '@/components/blog/ArticleDisclaimer';
import ArticleAuthorBox from '@/components/blog/ArticleAuthorBox';
import AASafetyBox from '@/components/travel/AASafetyBox';
import { safetyNoteForBlogPage } from '@/lib/travel/safety-pages';
import ArticleTravelCta from '@/components/blog/ArticleTravelCta';
import ArticleSidebar from '@/components/blog/ArticleSidebar';
import ArticleSideOffer, { ArticleSecondOffer } from '@/components/blog/ArticleSideOffer';
import DestinationGallery from '@/components/destinations/DestinationGallery';
import RelatedArticles from '@/components/blog/RelatedArticles';
import ArticleFeedback from '@/components/blog/ArticleFeedback';
import ShareButton from '@/components/share/ShareButton';
import {
  getBlogArticleBySlugPublic,
  listPublishedBlogSlugs,
  listPublishedBlogArticles,
} from '@/repositories/blog-cms';
import { SITE_URL } from '@/lib/site-config';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { check24RegionIdsForText } from '@/lib/check24-region';
import BlogArticleViewTracker from '@/components/blog/BlogArticleViewTracker';
import { ogImagesFrom, metaDescription } from '@/lib/seo/og';
import CreatorContentPreview from '@/components/creator/CreatorContentPreview';
import { loadCreatorContent } from '@/lib/creator-content-server';
import { getEarningProviders } from '@/repositories/affiliate-settings';
import { activeHotelProviders } from '@/lib/hotel-links';

import Link from 'next/link';
import { ArrowLeft, Plane, ArrowRight } from 'lucide-react';

// Always render server-side so deleted/unpublished articles return 404 immediately.
export const dynamic = 'force-dynamic';

/* ── Static params ─────────────────────────────────────────────────────────── */
export async function generateStaticParams() {
  const slugs = await listPublishedBlogSlugs();
  return slugs.map(slug => ({ slug }));
}

/* ── Metadata per article ──────────────────────────────────────────────────── */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getBlogArticleBySlugPublic(slug);
  if (!article) return {};

  return {
    title: article.seoTitle,
    description: metaDescription(article.seoDescription),
    keywords: [...article.tags, article.destination, article.country, 'Reiseguide', 'ApeAround'],
    authors: [{ name: article.author }],
    openGraph: {
      title: article.seoTitle,
      description: article.seoDescription,
      type: 'article',
      url: `${SITE_URL}/reiseblog/${slug}`,
      publishedTime: article.date,
      modifiedTime: article.lastUpdated,
      authors: [article.author],
      siteName: 'ApeAround',
      locale: 'de_DE',
      images: ogImagesFrom(article.heroImageUrl || article.imageUrl, article.title, 'reiseblog'),
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seoTitle,
      description: article.seoDescription,
      images: ogImagesFrom(article.heroImageUrl || article.imageUrl, article.title, 'reiseblog').map(i => i.url),
    },
    alternates: {
      canonical: `${SITE_URL}/reiseblog/${slug}`,
    },
  };
}

/* ── Page ──────────────────────────────────────────────────────────────────── */
export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getBlogArticleBySlugPublic(slug);

  if (!article) notFound();

  // Galeriebilder: Einträge können Objekte ({ url, alt, title, caption }) oder reine URLs sein
  const galleryImages = (article.galleryImages ?? [])
    .map(g => (typeof g === 'string' ? { url: g } : g))
    .filter(g => g && typeof g.url === 'string' && g.url.trim())
    .map((g, i) => ({ url: g.url, alt: g.alt || g.title || g.caption || `${article.title} – Bild ${i + 1}` }));

  // Verwandte Artikel aus der Datenbank (eigene Bilder statt der alten Beispieldaten)
  const relatedArticleData = article.relatedArticles?.length
    ? (await listPublishedBlogArticles())
        .filter(a => article.relatedArticles.includes(a.slug))
        .map(a => ({ slug: a.slug, title: a.title, category: a.category, readingTime: a.readingTime, imageUrl: /unsplash\.com/i.test(a.imageUrl ?? '') ? '' : a.imageUrl }))
    : [];

  // Abschluss-Box: passende Reiseziel-Seite zum Ziel des Artikels (per Name oder Slug)
  let destinationHref = null;
  let check24RegionId = null;
  const allDestinations = await listPublishedDestinations().catch(() => []);
  let match = null;
  if (article.destination) {
    const wanted = article.destination.trim().toLowerCase();
    match = allDestinations.find(d => d.name?.trim().toLowerCase() === wanted || d.slug === wanted) ?? null;
    if (match) {
      destinationHref = `/reiseziele/${match.slug}`;
      check24RegionId = match.check24RegionId ?? null;
    } else {
      // Kein eigenes Reiseziel (z. B. „Nordsee & Ostsee“): bekannte Ziele im Text suchen
      check24RegionId = check24RegionIdsForText(article.destination, allDestinations);
    }
  }

  // Hotel-Links im Text: nur Anbieter, die im Admin aktiv und freigegeben sind
  const hotelContext = {
    providers: activeHotelProviders(await getEarningProviders().catch(() => [])),
    articleImage: article.heroImageUrl || article.coverImageUrl || null,
  };

  // „Passende Reiseziele“ in der Seitenleiste: nur echte, veröffentlichte Reiseziel-Seiten.
  // (Früher wurden hier die Slugs verwandter Blogartikel als Reiseziele verlinkt → 404.)
  // Reihenfolge: Ziel des Artikels, im Titel/Ziel genannte Reiseziele, Ziele im selben Land.
  const relatedDestinations = (() => {
    const text = `${article.destination ?? ''} ${article.title ?? ''} ${article.country ?? ''}`.toLowerCase();
    const named = allDestinations.filter(d => {
      const n = d.name?.trim().toLowerCase();
      return n && n.length > 2 && new RegExp(`(^|[^a-zäöüß])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-zäöüß]|$)`).test(text);
    });
    const country = (match ?? named[0])?.country || article.country || '';
    const sameCountry = country ? allDestinations.filter(d => d.country === country) : [];
    const seen = new Set();
    return [match, ...named, ...sameCountry]
      .filter(d => d?.slug && !seen.has(d.slug) && seen.add(d.slug))
      .slice(0, 3)
      .map(d => ({ slug: d.slug, name: d.name }));
  })();

  const topicText = [article.title, article.category, ...(article.tags ?? [])].join(' ');

  // Creator-Beiträge zum Ziel des Artikels (sonst die neuesten) – rechts als Vorschau
  const creatorContent = await loadCreatorContent({ destination: article.destination, country: article.country, limit: 3 });
  const creatorTitle = creatorContent.matched > 0 && (article.destination || article.country)
    ? `Creator-Tipps zu ${article.destination || article.country}`
    : 'Von unseren Creatorn';

  return (
    <>
      <BlogArticleViewTracker articleId={article.id} slug={article.slug} />
      <ArticleJsonLd article={article} />
      <Header />

      <main style={{ paddingTop: '80px', background: '#FFFFFF', minHeight: '100vh' }}>
        <style>{`.article-offer-inline{margin:0 0 32px}.article-offer-inline:empty{display:none}@media (min-width:1024px){.article-offer-inline{display:none}}`}</style>
        {/* Hero (breadcrumb + image + excerpt) */}
        <ArticleHero article={article} />

        {/* ── Main article body ─────────────────────────────────────────────────── */}
        <section style={{ paddingTop: '56px', paddingBottom: '80px' }}>
          <Container>
            {/* 2-column: content + sidebar */}
            <div className="article-layout">
              {/* ── Content column ─────────────────────────────────────────────── */}
              <div>
                <AASafetyBox note={safetyNoteForBlogPage(slug)} />
                <ArticleKeyTakeaways takeaways={article.keyTakeaways} />
                {/* Handy/Tablet: Angebot früh im Artikel (am Computer steht es oben rechts) */}
                <div className="article-offer-inline">
                  <ArticleSideOffer destinationName={article.destination} check24RegionId={check24RegionId} topicText={topicText} compact />
                </div>
                <ArticleContent
                  sections={article.contentSections}
                  internalLinks={article.internalLinks}
                  hotelContext={hotelContext}
                />
                {galleryImages.length > 0 && (
                  <section aria-label="Bildergalerie" className="article-gallery-inline" style={{ margin: '8px 0 40px' }}>
                    <h2 style={{ fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)', fontSize: 'clamp(20px, 2.4vw, 26px)', fontWeight: 800, color: '#0F172A', margin: '0 0 16px' }}>
                      Bildergalerie
                    </h2>
                    <DestinationGallery images={galleryImages} />
                  </section>
                )}
                <ArticleFAQ faq={article.faq} destination={article.destination} topicText={[article.title, article.category, ...(article.tags ?? [])].join(' ')} />
                <ArticleTravelCta
                  destinationName={article.destination}
                  destinationHref={destinationHref}
                  check24RegionId={check24RegionId}
                  topicText={[article.title, article.category, ...(article.tags ?? [])].join(' ')}
                  image={article.heroImageUrl || article.coverImageUrl || null}
                />
                {creatorContent.items.length > 0 && (
                  <div className="article-creator-inline">
                    <CreatorContentPreview items={creatorContent.items} title={creatorTitle} />
                  </div>
                )}
                <ShareButton
                  variant="block"
                  heading="Hat dir der Artikel geholfen? Teile ihn"
                  note="Mit Reisebegleitung, Familie oder Freunden – zum gemeinsamen Planen."
                  url={`/reiseblog/${article.slug}`}
                  title={article.title}
                  text="Gefunden im ApeAround Reiseblog"
                  image={article.heroImageUrl || article.coverImageUrl || ''}
                />
                <ArticleAuthorBox name={article.author} bio={article.authorBio} />
                <ArticleDisclaimer lastUpdated={article.lastUpdated} date={article.date} />
                <RelatedArticles
                  articles={relatedArticleData}
                  relatedSlugs={article.relatedArticles}
                  currentSlug={article.slug}
                />
                <ArticleFeedback
                  slug={article.slug}
                  initialHelpfulCount={article.helpfulCount}
                  initialNotHelpfulCount={article.notHelpfulCount}
                />
              </div>

              {/* ── Sidebar ────────────────────────────────────────────────────── */}
              <ArticleSidebar
                tableOfContents={article.tableOfContents}
                destination={article.destination}
                relatedDestinations={relatedDestinations}
                galleryImages={galleryImages}
                creatorBox={creatorContent.items.length > 0 ? <CreatorContentPreview items={creatorContent.items} title={creatorTitle} /> : null}
                shareBox={
                  <ShareButton
                    variant="light"
                    label="Artikel teilen"
                    heading="Artikel teilen"
                    url={`/reiseblog/${article.slug}`}
                    title={article.title}
                    text="Gefunden im ApeAround Reiseblog"
                    image={article.heroImageUrl || article.coverImageUrl || ''}
                  />
                }
                offerBox={<ArticleSideOffer destinationName={article.destination} check24RegionId={check24RegionId} topicText={topicText} />}
                secondOfferBox={<ArticleSecondOffer destinationName={article.destination} check24RegionId={check24RegionId} topicText={topicText} />}
              />
            </div>

            {/* ── Back to blog ───────────────────────────────────────────────────── */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
                marginTop: '64px',
                paddingTop: '32px',
                borderTop: '1px solid #F1F5F9',
              }}
            >
              <Link
                href="/reiseblog"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#64748B',
                  textDecoration: 'none',
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1.5px solid #E2E8F0',
                  background: '#FFFFFF',
                }}
              >
                <ArrowLeft size={15} strokeWidth={2.5} />
                Zurück zum Blog
              </Link>

              <Link
                href="/#reiseplaner"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  padding: '12px 22px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
                  boxShadow: '0 4px 16px rgba(14,165,233,0.30)',
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                }}
              >
                <Plane size={15} strokeWidth={2.5} />
                Deine Traumreise planen
                <ArrowRight size={14} strokeWidth={2.5} />
              </Link>
            </div>
          </Container>
        </section>

        {/* ── Full-width Reisefinder CTA banner ──────────────────────────────────────────── */}
        <section
          style={{
            background: 'linear-gradient(135deg, #0C1A3A 0%, #0B3D6B 40%, #0EA5E9 100%)',
            padding: 'clamp(48px, 6vw, 72px) 0',
          }}
        >
          <Container>
            <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 18px',
                  borderRadius: '20px',
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  color: '#BAE6FD',
                  marginBottom: '20px',
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                }}
              >
                Dein Reisefinder
              </div>

              <h2
                style={{
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                  fontSize: 'clamp(24px, 3.5vw, 38px)',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  lineHeight: 1.15,
                  marginBottom: '16px',
                  letterSpacing: '-0.02em',
                }}
              >
                Jetzt deine{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #67E8F9 0%, #A5F3FC 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Traumreise
                </span>{' '}
                finden
              </h2>

              <p
                style={{
                  fontSize: 'clamp(14px, 1.8vw, 17px)',
                  color: 'rgba(255,255,255,0.75)',
                  lineHeight: 1.65,
                  marginBottom: '32px',
                }}
              >
                Beantworte ein paar Fragen und erhalte in 2 Minuten passende Reiseideen – mit
                Reiseguides, Kostenüberblick und passenden Angeboten. 100 % kostenlos.
              </p>

              <Link
                href="/#reiseplaner"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '16px 32px',
                  borderRadius: '14px',
                  background: '#FFFFFF',
                  color: '#0284C7',
                  fontSize: '16px',
                  fontWeight: 800,
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                  textDecoration: 'none',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.20)',
                }}
              >
                <Plane size={18} strokeWidth={2.5} />
                Reisefinder starten
                <ArrowRight size={16} strokeWidth={2.5} />
              </Link>

              <p
                style={{
                  marginTop: '14px',
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.50)',
                }}
              >
                Kostenlos · Keine Anmeldung · Personalisiert
              </p>
            </div>
          </Container>
        </section>

        {/* Newsletter */}
        <NewsletterSection />
      </main>

      <Footer />
    </>
  );
}
