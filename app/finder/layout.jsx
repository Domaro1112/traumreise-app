import { withOg } from '@/lib/seo/og';
// /finder leitet nur noch auf den Reisefinder der Startseite weiter.
export const metadata = withOg({
  title: 'Reisefinder | ApeAround',
  robots: { index: false, follow: false },
}, 'reisefinder');

export default function FinderLayout({ children }) {
  return children;
}
