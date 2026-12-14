import { SITE_URL } from '@/lib/site-config';
import { stripInlineLinks } from '@/lib/inline-links';

/** Artikelbilder für Google: das sichtbare Hero-Bild zuerst, ohne Ausschnitt-Angabe (#fd=…). */
export function articleImageUrls(article, baseUrl = SITE_URL) {
  const list = [article.heroImageUrl, article.coverImageUrl, article.imageUrl]
    .map(u => String(u || '').split('#')[0].trim())
    .filter(u => u && !/unsplash\.com/i.test(u))
    .map(u => (u.startsWith('/') ? `${baseUrl}${u}` : u));
  return [...new Set(list)];
}

/** Google erwartet Datum mit Uhrzeit und Zeitzone (ISO 8601), z. B. 2026-12-13T00:00:00+01:00 */
function isoDateTime(value) {
  if (!value) return undefined;
  const v = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    let offset = '+01:00';
    try {
      const tz = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'longOffset' })
        .formatToParts(new Date(`${v}T12:00:00Z`)).find(p => p.type === 'timeZoneName')?.value;
      const m = tz && tz.match(/GMT([+-]\d{2}:\d{2})/);
      if (m) offset = m[1];
    } catch {}
    return `${v}T00:00:00${offset}`;
  }
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export default function ArticleJsonLd({ article }) {
  const baseUrl = SITE_URL;
  const articleUrl = `${baseUrl}/reiseblog/${article.slug}`;
  const images = articleImageUrls(article, baseUrl);
  const published = isoDateTime(article.date || article.publishedAt);
  const modified = isoDateTime(article.lastUpdated) || published;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      /* ── BlogPosting ───────────────────────────────────────────────────────── */
      {
        '@type': 'BlogPosting',
        '@id': `${articleUrl}#article`,
        headline: article.title,
        description: article.excerpt,
        url: articleUrl,
        mainEntityOfPage: { '@id': `${articleUrl}#webpage` },
        datePublished: published,
        dateModified: modified,
        author: article.author
          ? {
              '@type': 'Person',
              name: article.author,
              url: `${baseUrl}/ueber-uns`,
              ...(article.authorBio ? { description: article.authorBio } : {}),
            }
          : { '@id': `${baseUrl}/#organization` },
        publisher: {
          '@type': 'Organization',
          '@id': `${baseUrl}/#organization`,
          name: 'ApeAround',
          url: baseUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${baseUrl}/images/logo/apearound-logo.png`,
          },
        },
        // Alle Artikelbilder, das sichtbare Hero-Bild zuerst. Keine festen Maße:
        // falsche width/height-Angaben schaden mehr, als fehlende.
        ...(images.length ? { image: images } : {}),
        keywords: article.tags.join(', '),
        articleSection: article.category,
        inLanguage: 'de-DE',
        isPartOf: {
          '@type': 'Blog',
          '@id': `${baseUrl}/reiseblog#blog`,
          name: 'ApeAround Reiseblog',
          url: `${baseUrl}/reiseblog`,
        },
        about: {
          '@type': 'TouristDestination',
          name: article.destination,
          containedInPlace: {
            '@type': 'Country',
            name: article.country,
          },
          ...(article.destinationFacts?.coordinates && {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: article.destinationFacts.coordinates.lat,
              longitude: article.destinationFacts.coordinates.lng,
            },
          }),
        },
      },

      /* ── FAQPage ───────────────────────────────────────────────────────────── */
      ...(article.faq?.length
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${articleUrl}#faq`,
              mainEntity: article.faq.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: stripInlineLinks(item.answer),
                },
              })),
            },
          ]
        : []),

      /* ── BreadcrumbList ────────────────────────────────────────────────────── */
      {
        '@type': 'BreadcrumbList',
        '@id': `${articleUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Reiseblog', item: `${baseUrl}/reiseblog` },
          { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
        ],
      },

      /* ── WebPage ───────────────────────────────────────────────────────────── */
      {
        '@type': 'WebPage',
        '@id': `${articleUrl}#webpage`,
        url: articleUrl,
        name: article.seoTitle,
        description: article.seoDescription,
        inLanguage: 'de-DE',
        isPartOf: { '@type': 'WebSite', '@id': `${baseUrl}/#website`, url: baseUrl, name: 'ApeAround' },
        breadcrumb: { '@id': `${articleUrl}#breadcrumb` },
        ...(images.length ? { primaryImageOfPage: { '@type': 'ImageObject', url: images[0] } } : {}),
        datePublished: published,
        dateModified: modified,
      },

      /* ── Place / TouristDestination ────────────────────────────────────────── */
      {
        '@type': 'TouristDestination',
        '@id': `${articleUrl}#destination`,
        name: article.destination,
        description: `Reiseguide für ${article.destination}, ${article.country}: ${article.excerpt}`,
        url: articleUrl,
        ...(article.destinationFacts?.coordinates && {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: article.destinationFacts.coordinates.lat,
            longitude: article.destinationFacts.coordinates.lng,
          },
        }),
        containedInPlace: {
          '@type': 'Country',
          name: article.country,
        },
        ...(article.destinationFacts?.typicalActivities?.length && {
          touristType: article.destinationFacts.typicalActivities.join(', '),
        }),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
