import PartnerOfferCard from '@/components/partner/PartnerOfferCard';
import { blogTopic, specificPlace } from '@/lib/blog-topic';
import { campingInfoFor } from '@/lib/camping-config';
import FewoDirektCard from '@/components/partner/FewoDirektCard';
import { getActiveProviderId } from '@/repositories/affiliate-settings';
import { fewoDirektSearchUrl } from '@/lib/traumreise/fewo-direkt';
import BookingCard from '@/components/partner/BookingCard';
import { getEarningProviders } from '@/repositories/affiliate-settings';
import { bookingGoUrl, bookingSearchUrl } from '@/lib/partner/booking';

// Angebot oben in der Seitenleiste eines Blogartikels (am Handy direkt unter den
// wichtigsten Punkten) – gleiche Logik wie die Abschluss-Box: Camping → camping.info,
// Roadtrip/Mietwagen → Mietwagen, sonst Pauschalreise (mit Reiseziel, wenn bekannt).
// Ferienpark- und Motorrad-Artikel haben (noch) keinen passenden Partner.
export default async function ArticleSideOffer({ destinationName, check24RegionId = null, topicText = '', compact = false }) {
  const place = specificPlace(destinationName);
  const topic = blogTopic(topicText);
  if (topic === 'ferienpark' || topic === 'motorrad') return null;

  // Ferienwohnung/Ferienhaus-Artikel → FeWo-direkt (CJ), nur mit aktiver PID im Admin.
  // Mit konkretem Reiseziel direkt die Ortssuche, sonst die FeWo-direkt-Startseite.
  if (topic === 'ferienhaus') {
    const pid = await getActiveProviderId('fewodirekt');
    const url = pid ? fewoDirektSearchUrl(pid, place ?? '') : null;
    if (url) return <FewoDirektCard url={url} place={place ?? undefined} compact={compact} />;
  }

  // Hotel-Artikel → Booking.com (CJ), nur wenn im Admin aktiv.
  if (topic === 'hotel' && (await getEarningProviders()).includes('booking')) {
    return <BookingCard href={bookingGoUrl(bookingSearchUrl(place ?? ''))} place={place ?? undefined} compact={compact} />;
  }

  if (topic === 'camping') {
    const ci = place ? campingInfoFor({ name: place }) : null;
    return <PartnerOfferCard kind="camping" destinationName={place ?? undefined} targetUrl={ci?.url} placeLabel={ci?.label} compact={compact} />;
  }
  if (topic === 'mietwagen') {
    return <PartnerOfferCard kind="car" destinationName={place ?? undefined} compact={compact} />;
  }
  return <PartnerOfferCard kind="package" destinationName={place ?? undefined} check24RegionId={place ? check24RegionId : null} compact={compact} />;
}

// Zweites Angebot für die Seitenleiste: Bei Hotel- und Ferienhaus-Artikeln steht oben
// Booking.com bzw. FeWo-direkt – darunter zusätzlich die CHECK24-Pauschalreise
// (Flug + Hotel). Nur wenn oben wirklich ein anderer Partner steht, sonst doppelt.
export async function ArticleSecondOffer({ destinationName, check24RegionId = null, topicText = '' }) {
  const place = specificPlace(destinationName);
  const topic = blogTopic(topicText);
  let firstIsOther = false;
  if (topic === 'hotel') firstIsOther = (await getEarningProviders()).includes('booking');
  else if (topic === 'ferienhaus') firstIsOther = Boolean(await getActiveProviderId('fewodirekt'));
  if (!firstIsOther) return null;
  return <PartnerOfferCard kind="package" destinationName={place ?? undefined} check24RegionId={place ? check24RegionId : null} />;
}
