import LegalPage from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal-config';
import { withOg } from '@/lib/seo/og';
import { fillPlaceholders, parseLegalContent } from '@/lib/legal-pages';
import { getLegalPage } from '@/repositories/legal-pages';

// Text wird im Admin unter „Rechtstexte“ gepflegt (Standardtext: lib/legal-defaults.js).
export const revalidate = 60;

export const metadata = withOg({
  title: 'Teilnahmebedingungen Creator-Programm | ApeAround',
  description: 'Bedingungen für Creator auf ApeAround: Empfehlungslinks, eigene Awin-ID, eigene Partnerlinks und Inhalte.',
  alternates: { canonical: '/creator-programm/bedingungen' },
}, 'startseite');

export default async function CreatorProgrammBedingungen() {
  const page = await getLegalPage('creator-bedingungen');
  const { intro, sections } = parseLegalContent(fillPlaceholders(page.content, LEGAL));
  return <LegalPage title={page.title} updated={page.stand || 'Dezember 2026'} intro={intro || undefined} sections={sections} />;
}
