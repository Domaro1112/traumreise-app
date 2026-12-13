import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MotorcycleHero           from '@/components/motorradurlaub/MotorcycleHero';
import MotorcycleIntro          from '@/components/motorradurlaub/MotorcycleIntro';
import MotorcycleTrustBar       from '@/components/motorradurlaub/MotorcycleTrustBar';
import MotorcycleRoutes         from '@/components/motorradurlaub/MotorcycleRoutes';
import MotorcycleRideStyles     from '@/components/motorradurlaub/MotorcycleRideStyles';
import MotorcyclePlannerCta     from '@/components/motorradurlaub/MotorcyclePlannerCta';
import MotorcycleStays          from '@/components/motorradurlaub/MotorcycleStays';
import MotorcyclePlanningGuide  from '@/components/motorradurlaub/MotorcyclePlanningGuide';
import MotorcycleInternalLinks  from '@/components/motorradurlaub/MotorcycleInternalLinks';
import MotorcycleFAQ            from '@/components/motorradurlaub/MotorcycleFAQ';
import { MOTORCYCLE_FAQ }       from '@/lib/motorradurlaub-config';
import { getHeroFocus }         from '@/repositories/hero-images';
import { withOg } from '@/lib/seo/og';

export const revalidate = 60;

export const metadata = withOg({
  title: 'Motorradurlaub planen | Routen, Tipps & Reiseideen',
  description:
    'Plane deinen Motorradurlaub mit ApeAround: schöne Routen, passende Reiseziele, Etappen, Unterkünfte und Tipps für Reisen auf zwei Rädern.',
  openGraph: {
    title: 'Motorradurlaub planen | Routen, Tipps & Reiseideen',
    description:
      'Plane deinen Motorradurlaub mit ApeAround: schöne Routen, passende Reiseziele, Etappen, Unterkünfte und Tipps für Reisen auf zwei Rädern.',
    type: 'website',
  },
}, 'motorradurlaub');

export default async function MotorradUrlaubPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: MOTORCYCLE_FAQ.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Motorradurlaub planen | Routen, Tipps & Reiseideen',
    description:
      'Plane deinen Motorradurlaub mit ApeAround: schöne Routen, passende Reiseziele, Etappen, Unterkünfte und Tipps für Reisen auf zwei Rädern.',
    url: 'https://apearound.de/motorradurlaub',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home',           item: 'https://apearound.de' },
        { '@type': 'ListItem', position: 2, name: 'Motorradurlaub', item: 'https://apearound.de/motorradurlaub' },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([faqJsonLd, webPageJsonLd]) }}
      />
      <Header />
      <main style={{ minHeight: '100vh', background: '#FFFFFF' }}>
        <MotorcycleHero focus={await getHeroFocus('motorradurlaub')} />
        <MotorcycleTrustBar />
        <MotorcycleRoutes />
        <MotorcycleRideStyles />
        <MotorcyclePlannerCta />
        <MotorcycleIntro />
        <MotorcycleStays />
        <MotorcyclePlanningGuide />
        <MotorcycleInternalLinks />
        <MotorcycleFAQ />
      </main>
      <Footer />
    </>
  );
}
