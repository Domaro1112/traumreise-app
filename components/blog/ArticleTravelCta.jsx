import Link from 'next/link';
import { MapPin, Compass, ArrowUpRight, Tent, Car, Bike, Trees, Heart } from 'lucide-react';
import { partnerHref } from '@/components/partner/PartnerOfferCard';
import { check24PackageUrl } from '@/lib/check24-region';
import { campingInfoFor, goLink, CAMPINGINFO_HOME } from '@/lib/camping-config';
import { blogTopic, specificPlace } from '@/lib/blog-topic';

// Abschluss-Box unter Blogartikeln. Erkennt das Thema des Artikels (Titel,
// Kategorie, Schlagwörter): Camping-Artikel führen zum Camping-Ratgeber und zu
// camping.info, Motorrad-Artikel zur Motorrad-Seite usw. Ohne erkanntes Thema:
// eigene Reiseziel-Seite bzw. Reisefinder, CHECK24 als zweite Möglichkeit.

const TOPICS = [
  {
    id: 'camping',
    icon: Tent,
    title: place => (place ? `Lust auf Campingurlaub in ${place}?` : 'Lust auf Campingurlaub bekommen?'),
    text: place => `Camping-Arten, Packliste und die schönsten Regionen findest du in unserem Camping-Ratgeber. Oder du vergleichst direkt Campingplätze${place ? ` in ${place}` : ''} mit Bewertungen und Preisen.`,
    primary: { href: '/campingurlaub', label: 'Zum Camping-Ratgeber' },
    partner: place => {
      const ci = place ? campingInfoFor({ name: place }) : null;
      return { href: goLink('campinginfo', ci?.url || CAMPINGINFO_HOME), label: 'Campingplätze vergleichen', ad: 'Anzeige: Der Vergleich öffnet camping.info.' };
    },
  },
  {
    id: 'ferienpark',
    icon: Trees,
    title: () => 'Den passenden Ferienpark finden?',
    text: () => 'Unser Ferienpark-Finder zeigt dir in wenigen Schritten Parks, die zu deiner Familie passen – mit Fahrzeit, Ausstattung und Vergleich.',
    primary: { href: '/ferienparks', label: 'Ferienpark-Finder starten' },
    partner: () => null,
  },
  {
    id: 'motorrad',
    icon: Bike,
    title: () => 'Lust auf Motorradurlaub bekommen?',
    text: () => 'Traumstrecken, motorradfreundliche Unterkünfte und Tipps für die Planung findest du auf unserer Seite zum Motorradurlaub.',
    primary: { href: '/motorradurlaub', label: 'Zum Motorradurlaub' },
    partner: () => null,
  },
  {
    id: 'alleinerziehend',
    icon: Heart,
    title: () => 'Urlaub als Alleinerziehende planen?',
    text: () => 'Unser Reiseplaner für Alleinerziehende zeigt dir Ziele mit kurzen Wegen, Kinderbetreuung und fairen Preisen.',
    primary: { href: '/urlaub-fuer-alleinerziehende', label: 'Zum Reiseplaner' },
    partner: () => ({ href: partnerHref('package'), label: 'Pauschalreisen vergleichen', ad: 'Anzeige: Der Vergleich öffnet CHECK24. Reiseziel dort eingeben.' }),
  },
  {
    // Ferienhaus-Angebot (FeWo-direkt) steht bereits oben im Artikel bzw. in der Seitenleiste
    id: 'ferienhaus',
    icon: Compass,
    title: () => 'Noch kein Reiseziel für deine Ferienwohnung?',
    text: () => 'Unser Reisefinder schlägt dir in wenigen Schritten Ziele vor, die zu dir passen – mit Reisezeit, Kostenüberblick und Tipps zur Unterkunft.',
    primary: { href: '/#reiseplaner', label: 'Reisefinder starten' },
    partner: () => null,
  },
  {
    id: 'mietwagen',
    icon: Car,
    title: place => (place ? `Roadtrip durch ${place} planen?` : 'Roadtrip planen?'),
    text: place => `Tipps zum Mietwagen – von der Versicherung bis zur Kaution – findest du auf unserer Mietwagen-Seite.${place ? ` Oder du vergleichst gleich Mietwagen für ${place}.` : ''}`,
    primary: { href: '/mietwagen', label: 'Zur Mietwagen-Seite' },
    partner: place => ({ href: partnerHref('car', place || undefined), label: 'Mietwagen vergleichen', ad: 'Anzeige: Der Vergleich öffnet CHECK24.' }),
  },
];

export default function ArticleTravelCta({ destinationName, destinationHref, image, topicText = '', check24RegionId = null }) {
  const place = specificPlace(destinationName);
  const topicId = blogTopic(topicText);
  const topic = TOPICS.find(t => t.id === topicId);

  // Ohne Thema und ohne Reiseziel keine Box (wie bisher)
  if (!topic && !destinationName) return null;

  let title, text, primary, partner, Icon;
  if (topic) {
    Icon = topic.icon;
    title = topic.title(place);
    text = topic.text(place);
    primary = topic.primary;
    partner = topic.partner(place);
  } else {
    const name = place;
    Icon = destinationHref ? MapPin : Compass;
    title = name ? `Lust auf ${name} bekommen?` : 'Lust auf Urlaub bekommen?';
    text = destinationHref
      ? `Reisezeit, Highlights und Tipps findest du auf unserer Seite zu ${name}. Oder du vergleichst gleich passende Pauschalreisen.`
      : 'Finde mit unserem Reisefinder heraus, welche Reise zu dir passt. Oder du vergleichst gleich passende Pauschalreisen.';
    primary = destinationHref ? { href: destinationHref, label: `${name} ansehen` } : { href: '/finder', label: 'Reisefinder starten' };
    // Mit hinterlegter CHECK24-Reiseziel-Nummer ist das Reiseziel beim Vergleich schon eingetragen
    partner = check24RegionId && name
      ? { href: partnerHref('package', name, check24PackageUrl(check24RegionId)), label: 'Pauschalreisen vergleichen', ad: `Anzeige: Der Vergleich öffnet CHECK24 mit ${name} als Reiseziel.` }
      : { href: partnerHref('package'), label: 'Pauschalreisen vergleichen', ad: 'Anzeige: Der Vergleich öffnet CHECK24. Reiseziel dort eingeben.' };
  }

  return (
    <section className="atc" aria-label={title}>
      <style>{CSS}</style>
      {image && <div className="atc-img"><img src={image} alt={title || ''} loading="lazy" /></div>}
      <div className="atc-body">
        <h2 className="atc-title">{title}</h2>
        <p className="atc-text">{text}</p>
        <div className="atc-actions">
          <Link href={primary.href} className="atc-btn atc-btn-primary"><Icon size={16} strokeWidth={2.2} aria-hidden="true" />{primary.label}</Link>
          {partner && (
            <a href={partner.href} target="_blank" rel="sponsored noopener" className="atc-btn atc-btn-ghost">
              {partner.label}<ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
            </a>
          )}
        </div>
        {partner?.ad && <p className="atc-ad">{partner.ad}</p>}
      </div>
    </section>
  );
}

const CSS = `
.atc{display:grid;grid-template-columns:220px minmax(0,1fr);background:#F0F9FF;border:1px solid #BAE6FD;border-radius:20px;overflow:hidden;margin:8px 0 28px}
.atc-img{position:relative;min-height:100%;background:#E0F2FE}
.atc-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.atc-body{padding:22px 24px;display:flex;flex-direction:column;gap:10px}
.atc-title{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(19px,2.2vw,22px);font-weight:800;color:#0F172A;letter-spacing:-.01em}
.atc-text{margin:0;font-size:15px;line-height:1.6;color:#334155}
.atc-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:4px}
.atc-btn{min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 18px;border-radius:12px;font-size:14.5px;font-weight:700;text-decoration:none}
.atc-btn-primary{background:#0F172A;color:#fff}
.atc-btn-primary:hover{background:#1E293B;color:#fff}
.atc-btn-ghost{background:#fff;color:#0F172A;border:1px solid #CBD5E1}
.atc-btn-ghost:hover{border-color:#0EA5E9;color:#0F172A}
.atc-ad{margin:2px 0 0;font-size:12px;color:#64748B}
@media (max-width:640px){
  .atc{grid-template-columns:1fr}
  .atc-img{aspect-ratio:16/9;min-height:0}
  .atc-body{padding:18px}
  .atc-btn{flex:1 1 100%}
}
`;
