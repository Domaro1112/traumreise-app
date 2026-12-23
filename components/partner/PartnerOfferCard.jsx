import { Luggage, Car, Tent, Caravan, ArrowUpRight } from 'lucide-react';
import { buildCheck24CarRentalUrl } from '@/lib/car-rental-config';
import { check24PackageUrl } from '@/lib/check24-region';

// ── Dezente CHECK24-Hinweise im ApeAround-Stil ───────────────────────────────
// Kein Banner und nichts, was von Awin geladen wird: Die Karte ist ein normaler
// Link über /go/check24 (Klick wird gezählt, Awin-Kennung wird dort ergänzt).
// Pauschalreisen: Ist im Admin ein CHECK24-Link hinterlegt (Reiseziel-Nummer),
// landet der Besucher direkt in den Ergebnissen für das Reiseziel. Mietwagen:
// Abholort und Zeitraum werden mitgegeben und sind bei CHECK24 vorausgefüllt.

export const PARTNER_OFFERS = {
  package: {
    icon: Luggage,
    images: ['/images/partner/pauschalreise-1.jpg', '/images/partner/pauschalreise.jpg', '/images/partner/pauschalreise-3.jpg'],
    title: 'Pauschalreise finden',
    text: name => `Flug und Hotel${name ? ` für ${name}` : ''} bei vielen Reiseveranstaltern auf einen Blick vergleichen. Reiseziel dort einfach eingeben.`,
    textPrefilled: name => `Flug und Hotel für ${name} bei vielen Reiseveranstaltern auf einen Blick vergleichen – ${name} ist bei CHECK24 schon eingetragen.`,
    target: 'https://www.check24.net/pauschalreisen-vergleich/',
  },
  car: {
    icon: Car,
    images: ['/images/partner/mietwagen.jpg'],
    title: 'Vor Ort mobil sein?',
    text: name => name
      ? `Mietwagen-Preise für ${name} vergleichen. Abholort und Zeitraum sind bei CHECK24 schon eingetragen.`
      : 'Mietwagen-Preise vergleichen und flexibel die Gegend erkunden.',
    target: 'https://www.check24.net/mietwagen-preisvergleich/',
    targetFor: name => (name ? buildCheck24CarRentalUrl({ pickupLocation: name }) : null),
  },
  // camping.info: Ziel-URL (Land/Region) kommt als targetUrl, Ortsname als placeLabel
  camping: {
    icon: Tent,
    provider: 'campinginfo',
    partner: 'camping.info',
    images: ['/images/camping/art-meer.jpg', '/images/camping/art-glamping.jpg', '/images/camping/art-kinder.jpg'],
    title: 'Lieber campen?',
    text: name => `Campingplätze${name ? ` in ${name}` : ''} mit Bewertungen, Fotos und Preisen vergleichen – vom Stellplatz bis zum Mobilheim.`,
    target: 'https://www.camping.info/de',
  },
  // TUI CAMPER: Wohnmobil-Vermietung weltweit (Startseite, Ort wird dort gewählt)
  camper: {
    icon: Caravan,
    provider: 'tuicamper',
    partner: 'TUI CAMPER',
    images: ['/images/camping/art-wohnmobil.jpg'],
    title: 'Mit dem Wohnmobil unterwegs?',
    text: name => `Wohnmobile und Camper Vans${name ? ` für deine Reise nach ${name}` : ''} vergleichen – Abholort und Zeitraum wählst du dort selbst.`,
    target: 'https://www.tuicamper.com/',
  },
};

// Bild je Reiseziel fest gewählt (gleiche Seite = gleiches Bild, verschiedene Ziele = Abwechslung)
function pickImage(list, key) {
  if (list.length === 1) return list[0];
  const str = String(key || '');
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return list[(str ? h : Math.floor(Math.random() * 1000)) % list.length];
}

// refCode: Code eines Creators (z. B. auf seinen eigenen Beiträgen) – der Klick wird ihm zugeordnet
export const partnerHref = (kind, destinationName, targetUrl, refCode) => {
  const o = PARTNER_OFFERS[kind] ?? PARTNER_OFFERS.package;
  const target = targetUrl || (o.targetFor && o.targetFor(destinationName)) || o.target;
  const ref = refCode && /^[a-z0-9-]{2,30}$/.test(refCode) ? `&ref=${refCode}` : '';
  return `/go/${o.provider ?? 'check24'}?url=${encodeURIComponent(target)}${ref}`;
};

// check24RegionId: Reiseziel-Nummer bei CHECK24 (nur Pauschalreisen) – füllt das Reiseziel vor
export default function PartnerOfferCard({ kind = 'package', destinationName, targetUrl, placeLabel, compact = false, refCode, check24RegionId }) {
  const o = PARTNER_OFFERS[kind] ?? PARTNER_OFFERS.package;
  const Icon = o.icon;
  const partner = o.partner ?? 'CHECK24';
  const prefilled = kind === 'package' && !targetUrl && check24RegionId && destinationName;
  if (prefilled) targetUrl = check24PackageUrl(check24RegionId);
  const text = prefilled && o.textPrefilled ? o.textPrefilled(placeLabel ?? destinationName) : o.text(placeLabel ?? destinationName);
  return (
    <a
      href={partnerHref(kind, destinationName, targetUrl, refCode)}
      target="_blank"
      rel="sponsored noopener"
      className={`partner-card${compact ? ' partner-card-compact' : ''}`}
      aria-label={`${o.title} – bei ${partner} vergleichen (Anzeige, öffnet in neuem Tab)`}
    >
      <style>{CSS}</style>
      <span className="partner-card-img">
        <img src={pickImage(o.images, destinationName)} alt={o.title || ''} loading="lazy" />
        <span className="partner-card-ad">Anzeige</span>
      </span>
      <span className="partner-card-body">
        <span className="partner-card-title"><Icon size={17} strokeWidth={2} aria-hidden="true" />{o.title}</span>
        <span className="partner-card-text">{text}</span>
        <span className="partner-card-btn">Bei {partner} vergleichen<ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

const CSS = `
.partner-card{display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden;text-decoration:none;color:#0F172A;margin-bottom:16px;transition:border-color .15s,box-shadow .15s}
.partner-card:hover{border-color:#BAE6FD;box-shadow:0 10px 24px rgba(15,23,42,.07)}
.partner-card-img{position:relative;display:block;aspect-ratio:16/9;background:#E2E8F0}
.partner-card-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.partner-card-ad{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.94);color:#475569;font-size:11px;font-weight:600;border-radius:6px;padding:2px 7px}
.partner-card-body{display:flex;flex-direction:column;gap:8px;padding:16px 18px 18px}
.partner-card-title{display:flex;align-items:center;gap:8px;font-family:var(--font-heading,Poppins),sans-serif;font-size:16px;font-weight:700}
.partner-card-title svg{color:#0369A1;flex-shrink:0}
.partner-card-text{font-size:13.5px;line-height:1.55;color:#475569}
.partner-card-btn{margin-top:6px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;background:#0F172A;color:#fff;font-size:14px;font-weight:700;padding:0 14px;text-align:center}
.partner-card:hover .partner-card-btn{background:#1E293B}
@media (max-width:959px){
  .partner-card-compact{flex-direction:row;align-items:stretch}
  .partner-card-compact .partner-card-img{aspect-ratio:auto;width:34%;min-width:110px;flex-shrink:0}
  .partner-card-compact .partner-card-body{padding:14px 16px 16px}
}
@media (max-width:420px){
  .partner-card-compact{flex-direction:column}
  .partner-card-compact .partner-card-img{width:100%;aspect-ratio:16/9}
}
`;
