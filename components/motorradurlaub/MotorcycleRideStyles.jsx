import Container from '@/components/layout/Container';
import { ArrowRight } from 'lucide-react';

const STYLES = [
  { title: 'Passjäger', text: 'Großglockner, Stilfser Joch, Dolomiten – Höhenmeter und Kehren satt.', image: '/images/motorradurlaub/seite/typ-paesse.jpg', where: 'Alpen · Dolomiten' },
  { title: 'Küstenentdecker', text: 'Meerblick in jeder Kurve, Salzluft und kleine Häfen für die Pause.', image: '/images/motorradurlaub/seite/typ-kueste.jpg', where: "Côte d'Azur · Amalfi · Normandie" },
  { title: 'Landschaftsgenießer', text: 'Wälder, Täler und Aussichtspunkte – Ankommen ist nicht das Ziel.', image: '/images/motorradurlaub/seite/typ-landschaft.jpg', where: 'Schwarzwald · Harz · Provence' },
  { title: 'Entspannter Cruiser', text: 'Lange Geraden, sanfte Kurven, gute Gasthöfe – Fahren ohne Eile.', image: '/images/motorradurlaub/seite/typ-cruisen.jpg', where: 'Mosel · Ostsee · Schweden' },
];

export default function MotorcycleRideStyles() {
  return (
    <section className="mrs-sec" aria-labelledby="mrs-h">
      <style>{CSS}</style>
      <Container>
        <div className="mrs-head">
          <p className="mrs-eyebrow">Fahrtypen</p>
          <h2 id="mrs-h" className="mrs-h2">Welcher Fahrtyp bist du?</h2>
          <p className="mrs-lead">Jeder fährt anders. Finde die Regionen, die zu deinem Stil passen.</p>
        </div>
        <div className="mrs-grid">
          {STYLES.map(s => (
            <a key={s.title} href="/motorradurlaub/planen" className="mrs-card">
              <img src={s.image} alt={s.title || ''} loading="lazy" />
              <span className="mrs-shade" aria-hidden="true" />
              <span className="mrs-body">
                <span className="mrs-where">{s.where}</span>
                <span className="mrs-title">{s.title}</span>
                <span className="mrs-text">{s.text}</span>
                <span className="mrs-more">Touren finden<ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" /></span>
              </span>
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.mrs-sec{background:#fff;padding:80px 0}
.mrs-head{text-align:center;max-width:640px;margin:0 auto 40px}
.mrs-eyebrow{font-family:var(--font-heading,Poppins),sans-serif;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0369A1;margin:0 0 12px}
.mrs-h2{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(26px,3.6vw,38px);font-weight:800;color:#0F172A;margin:0 0 12px;line-height:1.2;letter-spacing:-.02em}
.mrs-lead{font-size:16.5px;color:#475569;line-height:1.6;margin:0}
.mrs-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.mrs-card{position:relative;display:block;aspect-ratio:3/4;border-radius:20px;overflow:hidden;text-decoration:none;color:#fff;background:#0F172A}
.mrs-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.mrs-card:hover img{transform:scale(1.05)}
.mrs-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,23,42,0) 25%,rgba(15,23,42,.55) 55%,rgba(15,23,42,.92) 100%)}
.mrs-body{position:absolute;left:0;right:0;bottom:0;padding:20px;display:flex;flex-direction:column;gap:6px}
.mrs-where{font-size:12px;font-weight:600;color:#BAE6FD}
.mrs-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:21px;font-weight:800;letter-spacing:-.01em}
.mrs-text{font-size:14px;line-height:1.5;color:#E2E8F0}
.mrs-more{display:inline-flex;align-items:center;gap:5px;font-size:14px;font-weight:700;margin-top:4px;color:#fff}
@media (max-width:1000px){.mrs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){
  .mrs-sec{padding:56px 0}
  .mrs-grid{display:flex;overflow-x:auto;gap:12px;margin:0 -16px;padding:0 16px 6px;scroll-snap-type:x mandatory;scroll-padding-left:16px;scrollbar-width:none}
  .mrs-grid::-webkit-scrollbar{display:none}
  .mrs-card{flex:0 0 78%;scroll-snap-align:start}
}
`;
