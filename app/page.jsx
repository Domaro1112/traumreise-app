import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import HomeTravelWizard from '@/components/landing/HomeTravelWizard';
import FeatureStrip from '@/components/landing/FeatureStrip';
import DestinationCards from '@/components/landing/DestinationCards';
import PartnerTrustSection from '@/components/landing/PartnerTrustSection';
import { getEarningProviders } from '@/repositories/affiliate-settings';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import NewsletterSection from '@/components/landing/NewsletterSection';
import LatestBlogArticles from '@/components/landing/LatestBlogArticles';
import LatestCreatorContent from '@/components/landing/LatestCreatorContent';
import SpecialTeaserGrid from '@/components/landing/SpecialTeaserGrid';
import CampingTeaser from '@/components/landing/CampingTeaser';
import { listActiveSuggestions } from '@/repositories/homepage-suggestions';
import { FALLBACK_SUGGESTIONS } from '@/lib/homepage-suggestions';
import { getHeroFocus } from '@/repositories/hero-images';
import { withOg } from '@/lib/seo/og';

export const revalidate = 60;

export const metadata = withOg({
  title: 'ApeAround – Finde deine Traumreise',
  description:
    'Beantworte ein paar Fragen und entdecke Reiseziele, die zu dir passen – mit Reiseguides, Ferienhäusern, Ferienparks, Camping, Wohnmobil-Tipps und Ideen für Alleinerziehende. Kostenlos und unverbindlich.',
}, 'startseite');

export default async function LandingPage() {
  let suggestions = FALLBACK_SUGGESTIONS;
  try {
    const fromDb = await listActiveSuggestions();
    if (fromDb.length > 0) suggestions = fromDb;
  } catch {
    // Table not yet migrated or Supabase unavailable — fall back to static data
  }
  const heroFocus = await getHeroFocus('home');

  return (
    <>
      <Header />
      <main>
        <HeroSection focus={heroFocus} />
        <HomeTravelWizard />
        <FeatureStrip />
        <DestinationCards suggestions={suggestions} />
        <CampingTeaser />
        <PartnerTrustSection active={await getEarningProviders()} />
        <LatestBlogArticles />
        <LatestCreatorContent />
        <SpecialTeaserGrid />
        <HowItWorksSection />
        <NewsletterSection />
      </main>
      <Footer />
    </>
  );
}
