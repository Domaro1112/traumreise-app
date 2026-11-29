import LegalPage from '@/components/legal/LegalPage';
import { LEGAL } from '@/lib/legal-config';
import { withOg } from '@/lib/seo/og';
import { fillPlaceholders, parseLegalContent } from '@/lib/legal-pages';
import { getLegalPage } from '@/repositories/legal-pages';

// Text wird im Admin unter „Rechtstexte“ gepflegt (Standardtext: lib/legal-defaults.js).
export const revalidate = 60;

export const metadata = withOg({
  title: 'Datenschutzerklärung | ApeAround',
  description: 'Informationen zur Verarbeitung personenbezogener Daten auf ApeAround.de nach Art. 13 DSGVO.',
}, 'startseite');

export default async function Datenschutz() {
  const page = await getLegalPage('datenschutz');
  const { intro, sections } = parseLegalContent(fillPlaceholders(page.content, LEGAL));
  return <LegalPage title={page.title} updated={page.stand || LEGAL.updated} intro={intro || undefined} sections={sections} />;
}
