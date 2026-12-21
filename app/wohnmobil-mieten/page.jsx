import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import NewsletterSection from '@/components/landing/NewsletterSection';
import { CampingCardStyles } from '@/components/camping/CampingSections';
import {
  WohnmobilHero, WohnmobilBenefits, WohnmobilCountries, WohnmobilTips, WohnmobilCrossLinks, WohnmobilArticles,
} from '@/components/wohnmobil/WohnmobilSections';
import WohnmobilFAQ from '@/components/wohnmobil/WohnmobilFAQ';
import { WOHNMOBIL_COUNTRIES, WOHNMOBIL_FAQ, WOHNMOBIL_HERO } from '@/lib/wohnmobil-config';
import { getHeroFocus } from '@/repositories/hero-images';
import { getEarningProviders } from '@/repositories/affiliate-settings';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { listPublishedBlogArticles } from '@/repositories/blog-cms';
import { withOg } from '@/lib/seo/og';

export const revalidate = 60;

const TITLE = 'Wohnmobil mieten – die schönsten Länder & Tipps | ApeAround';
const DESCRIPTION = 'Wohnmobil mieten für Kanada, USA, Neuseeland, Island oder Norwegen: die schönsten Camper-Länder mit Reisezeit, Tipps für die erste Wohnmobil-Reise und häufige Fragen.';

const norm = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();

// Bild und Seite passender veröffentlichter Reiseziele (über Slug oder Name)
async function countryMedia() {
  const out = {};
  try {
    const list = await listPublishedDestinations();
    for (const c of WOHNMOBIL_COUNTRIES) {
      const d = list.find(x => x.slug === c.slug || norm(x.name) === norm(c.name));
      if (d) out[c.id] = { image: d.heroImage && !/unsplash\.com/i.test(d.heroImage) ? d.heroImage : null, slug: d.slug };
    }
  } catch { /* ohne Datenbank: ohne Bilder */ }
  return out;
}

async function camperArticles() {
  try {
    const all = await listPublishedBlogArticles();
    // Nur Artikel, die wirklich ums Wohnmobil gehen (Titel oder Schlagwort) –
    // nicht die ganze Kategorie „Roadtrips“, sonst landen z. B. Inselhopping oder Weintouren hier.
    const hit = a => /wohnmobil|camper|stellplatz|vanlife|van life|campingbus|wohnwagen/i.test([a.title, ...(a.tags ?? [])].join(' '));
    return all.filter(hit).slice(0, 3);
  } catch {
    return [];
  }
}

export const metadata = withOg({
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/wohnmobil-mieten' },
  openGraph: {
    title: TITLE,
    description: 'Mit dem Camper die Welt entdecken: die schönsten Länder für deine Wohnmobil-Reise und ehrliche Tipps vor der Buchung.',
    type: 'website',
    images: ['/og/wohnmobil-mieten.jpg'],
  },
}, 'wohnmobil', [{ url: '/og/wohnmobil-mieten.jpg', width: 1200, height: 630, alt: 'Wohnmobil mieten mit ApeAround' }]);

export default async function WohnmobilMietenPage() {
  const [focus, media, articles, earning] = await Promise.all([getHeroFocus('wohnmobil'), countryMedia(), camperArticles(), getEarningProviders()]);
  // TUI CAMPER nur verlinken, wenn im Admin aktiv (ohne Liste, z. B. ohne Datenbank: keine Links)
  const tui = Array.isArray(earning) && earning.includes('tuicamper');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: WOHNMOBIL_FAQ.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Wohnmobil mieten – die schönsten Länder & Tipps',
      url: 'https://apearound.de/wohnmobil-mieten',
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://apearound.de' },
          { '@type': 'ListItem', position: 2, name: 'Wohnmobil mieten', item: 'https://apearound.de/wohnmobil-mieten' },
        ],
      },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main style={{ minHeight: '100vh', paddingTop: '80px', background: '#FFFFFF' }}>
        <CampingCardStyles />
        <WohnmobilHero focus={focus} tui={tui} />
        <WohnmobilBenefits />
        <WohnmobilCountries media={media} tui={tui} />
        <WohnmobilTips />
        <WohnmobilCrossLinks />
        <WohnmobilArticles articles={articles} />
        <WohnmobilFAQ />
        <NewsletterSection />
      </main>
      <Footer />
    </>
  );
}
