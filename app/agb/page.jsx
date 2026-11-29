import LegalPage from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal-config';
import { withOg } from '@/lib/seo/og';
import { fillPlaceholders, parseLegalContent } from '@/lib/legal-pages';
import { getLegalPage } from '@/repositories/legal-pages';

// Text wird im Admin unter „Rechtstexte“ gepflegt (Standardtext: lib/legal-defaults.js).
export const revalidate = 60;

export const metadata = withOg({
  title: 'Nutzungsbedingungen (AGB) | ApeAround',
  description: 'Allgemeine Nutzungsbedingungen für die Website ApeAround.de, den Reisefinder und das Creator-Programm.',
}, 'startseite');

export default async function Nutzungsbedingungen() {
  const page = await getLegalPage('agb');
  const { intro, sections } = parseLegalContent(fillPlaceholders(page.content, LEGAL));
  return <LegalPage title={page.title} updated={page.stand || LEGAL.updated} intro={intro || undefined} sections={sections} />;
}
