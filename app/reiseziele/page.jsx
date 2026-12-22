import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ReisezielePageClient from '@/components/destinations/ReisezielePageClient';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { listPublishedBlogArticles } from '@/repositories/blog-cms';
import { getHeroFocus } from '@/repositories/hero-images';
import { withIdealSeasons } from '@/lib/destination-seasons';
import { withOg } from '@/lib/seo/og';

// ISR: re-render from DB every 60 seconds
export const revalidate = 60;

export const metadata = withOg({
  title: 'Reiseziele entdecken – Urlaubsideen & Inspirationen | ApeAround',
  description:
    'Entdecke traumhafte Reiseziele weltweit – von Mallorca bis Bali. Mit Highlights, bester Reisezeit, Insider-Tipps und direkten Buchungslinks. Kostenlos & unverbindlich.',
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Reiseziele entdecken | ApeAround',
    description:
      'Traumhafte Reiseziele weltweit: Mallorca, Bali, Kreta und weitere Destinationen mit Tipps, Highlights und Angeboten.',
    url: 'https://apearound.de/reiseziele',
    type: 'website',
  },
  alternates: {
    canonical: 'https://apearound.de/reiseziele',
  },
}, 'reiseziele');

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Reiseziele entdecken –ApeAround',
  description: 'Übersicht über Reiseziele weltweit mit Highlights, Reisetipps und Buchungsangeboten.',
  url: 'https://apearound.de/reiseziele',
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Startseite', item: 'https://apearound.de' },
      { '@type': 'ListItem', position: 2, name: 'Reiseziele', item: 'https://apearound.de/reiseziele' },
    ],
  },
};

export default async function ReisezielePage() {
  let destinations = [];
  try {
    destinations = withIdealSeasons(await listPublishedDestinations());
  } catch { /* Supabase not available — show empty state */ }
  const heroFocus = await getHeroFocus('reiseziele');
  // „Neu dabei“: in den letzten 90 Tagen veröffentlichte Reiseziele, die neuesten zuerst (max. 6)
  const NEW_DAYS = 90;
  const since = Date.now() - NEW_DAYS * 24 * 60 * 60 * 1000;
  const newDestinations = destinations
    .filter(d => d.publishedAt && new Date(d.publishedAt).getTime() >= since)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 6)
    .map(d => ({ slug: d.slug, name: d.name, country: d.country, heroImage: d.heroImage, publishedAt: d.publishedAt }));
  // Neueste Blogartikel für den Teaser (aus dem Admin, mit eigenen Bildern)
  const blogPicks = (await listPublishedBlogArticles({ limit: 3 })).map(a => ({
    slug: a.slug, title: a.title, excerpt: a.excerpt ?? '', category: a.category ?? '',
    imageUrl: /unsplash\.com/i.test(a.imageUrl ?? '') ? '' : (a.imageUrl ?? ''),
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main style={{ paddingTop: '80px', background: '#FFFFFF', minHeight: '100vh' }}>
        <ReisezielePageClient destinations={destinations} heroFocus={heroFocus} blogPicks={blogPicks} newDestinations={newDestinations} />
      </main>
      <Footer />
    </>
  );
}
