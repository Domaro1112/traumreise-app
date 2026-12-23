import Container from '@/components/layout/Container';
import { Check } from 'lucide-react';

const STAYS = [
  {
    title: 'Motorradhotel',
    image: '/images/motorradurlaub/seite/stay-hotel.jpg',
    points: ['Gesicherte Garage oder Tiefgarage', 'Trockenraum für nasse Kleidung', 'Frühes Frühstück vor der Tour'],
  },
  {
    title: 'Pension & Gasthof',
    image: '/images/motorradurlaub/seite/stay-pension.jpg',
    points: ['Persönlich und oft günstiger', 'Regionale Küche nach der Tour', 'Ideal als Etappenstopp'],
  },
  {
    title: 'Camping',
    image: '/images/motorradurlaub/seite/stay-camping.jpg',
    points: ['Maximale Flexibilität', 'Nah an Natur und Strecke', 'Gepäck clever packen'],
  },
];

export default function MotorcycleStays() {
  return (
    <section className="mst-sec" aria-labelledby="mst-h">
      <style>{CSS}</style>
      <Container>
        <div className="mst-head">
          <p className="mst-eyebrow">Unterkunft</p>
          <h2 id="mst-h" className="mst-h2">Gut übernachten auf Tour</h2>
          <p className="mst-lead">Ein sicherer Stellplatz und ein trockener Raum für die Ausrüstung machen den nächsten Tag deutlich entspannter.</p>
        </div>
        <div className="mst-grid">
          {STAYS.map(s => (
            <article key={s.title} className="mst-card">
              <div className="mst-img"><img src={s.image} alt={s.title || ''} loading="lazy" /></div>
              <div className="mst-body">
                <h3 className="mst-title">{s.title}</h3>
                <ul>
                  {s.points.map(p => (
                    <li key={p}><Check size={16} strokeWidth={2.6} aria-hidden="true" />{p}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.mst-sec{background:#fff;padding:80px 0}
.mst-head{text-align:center;max-width:640px;margin:0 auto 40px}
.mst-eyebrow{font-family:var(--font-heading,Poppins),sans-serif;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0369A1;margin:0 0 12px}
.mst-h2{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(26px,3.6vw,38px);font-weight:800;color:#0F172A;margin:0 0 12px;line-height:1.2;letter-spacing:-.02em}
.mst-lead{font-size:16.5px;color:#475569;line-height:1.6;margin:0}
.mst-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.mst-card{border:1px solid #E2E8F0;border-radius:20px;overflow:hidden;background:#fff}
.mst-img{position:relative;aspect-ratio:4/3;background:#E2E8F0}
.mst-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mst-body{padding:20px 22px 22px}
.mst-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:19px;font-weight:800;color:#0F172A;margin:0 0 12px}
.mst-body ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.mst-body li{display:flex;gap:8px;align-items:flex-start;font-size:14.5px;color:#334155;line-height:1.45}
.mst-body li svg{color:#0369A1;flex-shrink:0;margin-top:2px}
@media (max-width:900px){.mst-grid{grid-template-columns:1fr;max-width:520px;margin:0 auto}.mst-sec{padding:56px 0}
  .mst-card{display:grid;grid-template-columns:120px 1fr}
  .mst-img{aspect-ratio:auto;min-height:100%}
  .mst-body{padding:16px}
  .mst-title{font-size:17px;margin-bottom:8px}
  .mst-body li{font-size:14px}
}
`;
