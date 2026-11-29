import LegalPage from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal-config';
import { withOg } from '@/lib/seo/og';
import { fillPlaceholders, parseLegalContent } from '@/lib/legal-pages';
import { getLegalPage } from '@/repositories/legal-pages';

// Text wird im Admin unter „Rechtstexte“ gepflegt (Standardtext: lib/legal-defaults.js).
export const revalidate = 60;

export const metadata = withOg({
  title: 'Affiliate-Hinweis | ApeAround',
  description: 'Transparenz zu Affiliate-Links, Provisionen und Kooperationen bei ApeAround.',
  robots: { index: true, follow: true },
}, 'startseite');

export default async function AffiliateHinweis() {
  const page = await getLegalPage('affiliate-hinweis');
  const { intro, sections } = parseLegalContent(fillPlaceholders(page.content, LEGAL));
  return <LegalPage title={page.title} updated={page.stand || LEGAL.updated} intro={intro || undefined} sections={sections} />;
}
