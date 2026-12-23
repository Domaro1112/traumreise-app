import { notFound } from 'next/navigation';
import CreatorContentPage from '@/components/creator/CreatorContentPage';
import { buildArticleJsonLd, buildBreadcrumbJsonLd } from '@/lib/seo/jsonLd';
import { SITE_URL } from '@/lib/site-config';
import { ogImagesFrom, metaDescription } from '@/lib/seo/og';
import { getPublishedContent, buildContentPageExtras } from '@/lib/creator-content-server';

// Reisetipp eines Creators – Darstellung in components/creator/CreatorContentPage.jsx
export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getPublishedContent('tip', slug);
  if (!data) return { title: 'Reisetipp | ApeAround' };
  const creator = data.creator_profiles?.display_name ?? 'ApeAround';
  const description = metaDescription(data.excerpt || `Reisetipp von ${creator} auf ApeAround.`);
  const images = ogImagesFrom(Array.isArray(data.images) ? data.images[0] : null, data.title, 'reiseguide');
  return {
    title: `${data.title} – Reisetipp von ${creator} | ApeAround`,
    description,
    alternates: { canonical: `/reisetipps/${slug}` },
    openGraph: { title: data.title, description, type: 'article', siteName: 'ApeAround', locale: 'de_DE', images },
    twitter: { card: 'summary_large_image', title: data.title, description, images: images.map(i => i.url) },
  };
}

export default async function ReisetippDetailPage({ params }) {
  const { slug } = await params;
  const item = await getPublishedContent('tip', slug);
  if (!item) notFound();

  const creator = item.creator_profiles ?? {};
  const images = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
  const pageUrl = `${SITE_URL}/reisetipps/${item.slug}`;
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'Startseite', url: SITE_URL },
      ...(creator.slug ? [{ name: creator.display_name, url: `${SITE_URL}/creator/${creator.slug}` }] : []),
      { name: item.title, url: pageUrl },
    ]),
    buildArticleJsonLd({
      title: item.title,
      description: item.excerpt,
      url: pageUrl,
      image: images[0],
      authorName: creator.display_name,
      authorUrl: creator.slug ? `${SITE_URL}/creator/${creator.slug}` : undefined,
      datePublished: item.published_at,
      dateModified: item.updated_at,
      keywords: Array.isArray(item.tags) ? item.tags : [],
    }),
  ];
  const extras = await buildContentPageExtras(item);
  return <CreatorContentPage item={item} jsonLd={jsonLd} {...extras} />;
}
