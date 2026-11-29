import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PlanenFunnel from '@/components/urlaub-alleinerziehende/PlanenFunnel';
import { withOg } from '@/lib/seo/og';

export const metadata = withOg({
  title: 'Urlaub für Alleinerziehende planen | ApeAround',
  description:
    'Plane stressarme Reiseideen für Alleinerziehende mit Kind: kurze Wege, passende Unterkünfte, faire Budgets und familienfreundliche Ziele mit ApeAround.',
  robots: { index: false },
}, 'alleinerziehende');

export default function PlanenPage() {
  return (
    <>
      <Header />
      <main>
        <PlanenFunnel />
      </main>
      <Footer />
    </>
  );
}
