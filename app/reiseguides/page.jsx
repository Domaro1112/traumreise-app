import CreatorTypeIndex, { typeIndexMetadata } from '@/components/creator/CreatorTypeIndex';
import { withOg } from '@/lib/seo/og';

// Übersicht aller veröffentlichten Creator-Beiträge dieser Art
export const revalidate = 300;
export const metadata = withOg(typeIndexMetadata('guide'), 'creator');

export default function Page() {
  return <CreatorTypeIndex type="guide" />;
}
