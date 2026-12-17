import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import NewsletterSection from '@/components/landing/NewsletterSection';
import {
  CampingHero, CampingCardStyles, CampingTypes, CampingRegions, CampingProsCons,
  CampingHints, CampingCamper, CampingArticles,
} from '@/components/camping/CampingSections';
import { CampingPacklist, CampingFAQ } from '@/components/camping/CampingInteractive';
import { CAMPING_FAQ, CAMPING_REGIONS } from '@/lib/camping-config';
import { getHeroFocus } from '@/repositories/hero-images';
import { getEarningProviders } from '@/repositories/affiliate-settings';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { listPublishedBlogArticles } from '@/repositories/blog-cms';
import { withOg } from '@/lib/seo/og';

export const revalidate = 60;

const norm = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();

// Titelbild und Seite passender veröffentlichter Reiseziele (über Slug oder Name)
async function regionMedia() {
  const out = {};
  try {
    const list = await listPublishedDestinations();
    for (const r of CAMPING_REGIONS) {
      const d = list.find(x => x.slug === r.id || norm(x.name) === norm(r.name));
      if (d) out[r.id] = { image: d.heroImage && !/unsplash\.com/i.test(d.heroImage) ? d.heroImage : null, slug: d.slug };
    }
  } catch { /* ohne Datenbank: Ersatzbilder */ }
  return out;
}

// Blogartikel mit Bezug zu Camping (Schlagwort, Kategorie oder Titel)
async function campingArticles() {
  try {
    const all = await listPublishedBlogArticles();
    const hit = a => /camping|zelt|wohnmobil|camper|glamping/i.test([a.title, a.category, ...(a.tags ?? [])].join(' '));
    return all.filter(hit).slice(0, 3);
  } catch {
    return [];
  }
}

export const metadata = withOg({
  title: 'Campingurlaub – Campingplätze, Tipps & Packliste | ApeAround',
  description: 'Campingurlaub planen: die passende Camping-Art finden, beliebte Regionen von Ostsee bis Gardasee entdecken, Packliste zum Abhaken und Tipps vor der Buchung.',
  alternates: { canonical: '/campingurlaub' },
  openGraph: {
    title: 'Campingurlaub – Campingplätze, Tipps & Packliste | ApeAround',
    description: 'Zelt, Wohnmobil oder Mobilheim: Finde deinen Campingplatz und plane deinen Campingurlaub entspannt.',
    type: 'website',
    images: ['/images/camping/camping-hero.jpg'],
  },
}, 'campingurlaub');

export default async function CampingurlaubPage() {
  const [focus, media, articles, earning] = await Promise.all([getHeroFocus('camping'), regionMedia(), campingArticles(), getEarningProviders()]);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: CAMPING_FAQ.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Campingurlaub – Campingplätze, Tipps & Packliste',
      url: 'https://apearound.de/campingurlaub',
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://apearound.de' },
          { '@type': 'ListItem', position: 2, name: 'Campingurlaub', item: 'https://apearound.de/campingurlaub' },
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
        <CampingHero focus={focus} earning={earning} />
        <CampingTypes />
        <CampingRegions media={media} />
        <CampingProsCons />
        <CampingHints />
        <CampingPacklist />
        <CampingCamper earning={earning} />
        <CampingArticles articles={articles} />
        <CampingFAQ />
        <NewsletterSection />
      </main>
      <Footer />
    </>
  );
}
