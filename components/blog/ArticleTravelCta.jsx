import Link from 'next/link';
import { MapPin, Compass, ArrowUpRight } from 'lucide-react';
import { partnerHref } from '@/components/partner/PartnerOfferCard';

// Abschluss-Box unter Blogartikeln mit Reiseziel: zuerst die eigene Reiseziel-Seite
// (bzw. der Reisefinder), CHECK24 nur als zweite Möglichkeit und als Anzeige gekennzeichnet.
export default function ArticleTravelCta({ destinationName, destinationHref, image }) {
  if (!destinationName) return null;
  return (
    <section className="atc" aria-label={`Reise nach ${destinationName} planen`}>
      <style>{CSS}</style>
      {image && <div className="atc-img"><img src={image} alt="" loading="lazy" /></div>}
      <div className="atc-body">
        <h2 className="atc-title">Lust auf {destinationName} bekommen?</h2>
        <p className="atc-text">
          {destinationHref
            ? `Reisezeit, Highlights und Tipps findest du auf unserer Seite zu ${destinationName}. Oder du vergleichst gleich passende Pauschalreisen.`
            : 'Finde mit unserem Reisefinder heraus, welche Reise zu dir passt. Oder du vergleichst gleich passende Pauschalreisen.'}
        </p>
        <div className="atc-actions">
          {destinationHref ? (
            <Link href={destinationHref} className="atc-btn atc-btn-primary"><MapPin size={16} strokeWidth={2.2} aria-hidden="true" />{destinationName} ansehen</Link>
          ) : (
            <Link href="/finder" className="atc-btn atc-btn-primary"><Compass size={16} strokeWidth={2.2} aria-hidden="true" />Reisefinder starten</Link>
          )}
          <a href={partnerHref('package')} target="_blank" rel="sponsored noopener" className="atc-btn atc-btn-ghost">
            Pauschalreisen vergleichen<ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
          </a>
        </div>
        <p className="atc-ad">Anzeige: Der Vergleich öffnet CHECK24. Reiseziel dort eingeben.</p>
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
