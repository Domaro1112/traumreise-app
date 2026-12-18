import PartnerOfferCard from '@/components/partner/PartnerOfferCard';
import { blogTopic, specificPlace } from '@/lib/blog-topic';
import { campingInfoFor } from '@/lib/camping-config';

// Angebot oben in der Seitenleiste eines Blogartikels (am Handy direkt unter den
// wichtigsten Punkten) – gleiche Logik wie die Abschluss-Box: Camping → camping.info,
// Roadtrip/Mietwagen → Mietwagen, sonst Pauschalreise (mit Reiseziel, wenn bekannt).
// Ferienpark- und Motorrad-Artikel haben (noch) keinen passenden Partner.
export default function ArticleSideOffer({ destinationName, check24RegionId = null, topicText = '', compact = false }) {
  const place = specificPlace(destinationName);
  const topic = blogTopic(topicText);
  if (topic === 'ferienpark' || topic === 'motorrad') return null;

  if (topic === 'camping') {
    const ci = place ? campingInfoFor({ name: place }) : null;
    return <PartnerOfferCard kind="camping" destinationName={place ?? undefined} targetUrl={ci?.url} placeLabel={ci?.label} compact={compact} />;
  }
  if (topic === 'mietwagen') {
    return <PartnerOfferCard kind="car" destinationName={place ?? undefined} compact={compact} />;
  }
  return <PartnerOfferCard kind="package" destinationName={place ?? undefined} check24RegionId={place ? check24RegionId : null} compact={compact} />;
}
