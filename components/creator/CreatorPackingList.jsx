// „Das packt … ein“: persönliche Packliste eines Creators aus den Produkten von
// /koffer-gepaeck. Links laufen über /go/amazon (Partnerlink von ApeAround).

import { ShoppingBag, Quote, Luggage } from 'lucide-react';

const goAmazon = url => `/go/amazon?url=${encodeURIComponent(url)}`;

export default function CreatorPackingList({ items = [], firstName }) {
  if (!items.length) return null;
  return (
    <div className="cpl">
      <style>{CSS}</style>
      <div className="cpl-adrow">
        <span className="cpl-ad">Anzeige · enthält Partnerlinks</span>
      </div>
      <ul className="cpl-grid">
        {items.map(({ product: p, note }, i) => (
          <li key={p.id} className="cpl-card">
            <div className="cpl-img">
              {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <span className="cpl-ph"><Luggage size={40} aria-hidden="true" /></span>}
              <span className="cpl-num" aria-hidden="true">{i + 1}</span>
              {p.image_url && p.image_is_example !== false && <span className="cpl-example">Beispielbild</span>}
            </div>
            <div className="cpl-body">
              <h3 className="cpl-name">{p.name}</h3>
              {note
                ? <p className="cpl-note"><Quote size={16} aria-hidden="true" /><span>{note}<em> – {firstName}</em></span></p>
                : p.description ? <p className="cpl-desc">{p.description}</p> : null}
              <a href={goAmazon(p.amazon_url)} target="_blank" rel="sponsored nofollow noopener" className="cpl-btn"><ShoppingBag size={16} aria-hidden="true" />Bei Amazon ansehen*</a>
            </div>
          </li>
        ))}
      </ul>
      <p className="cpl-foot">* Partnerlink: Kaufst du darüber, erhält ApeAround eine kleine Provision – für dich ändert sich am Preis nichts. Preise und Verfügbarkeit bitte auf Amazon prüfen.</p>
    </div>
  );
}

const CSS = `
.cpl-adrow{display:flex;justify-content:flex-end;margin:-8px 0 12px}
.cpl-ad{padding:4px 9px;border-radius:6px;background:#FFFBEB;border:1px solid #FCD34D;color:#92400E;font:700 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.cpl-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.cpl-card{display:flex;flex-direction:column;border-radius:20px;background:#fff;border:1px solid #E2E8F0;overflow:hidden;box-shadow:0 8px 26px rgba(15,23,42,.06)}
.cpl-img{position:relative;aspect-ratio:1/1;background:#F8FAFC;display:grid;place-items:center}
.cpl-img img{width:100%;height:100%;object-fit:contain;padding:14px;box-sizing:border-box}
.cpl-ph{color:#94A3B8}
.cpl-num{position:absolute;top:10px;left:10px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#0F172A;color:#fff;font:800 13px/1 var(--font-heading,Poppins),sans-serif}
.cpl-example{position:absolute;right:8px;bottom:8px;padding:3px 7px;border-radius:6px;background:rgba(15,23,42,.6);color:#fff;font-size:10.5px;font-weight:600}
.cpl-body{display:flex;flex-direction:column;gap:10px;padding:16px;flex:1}
.cpl-name{margin:0;color:#0F172A;font:700 15.5px/1.35 var(--font-heading,Poppins),sans-serif}
.cpl-note{display:flex;gap:8px;margin:0;padding:10px 12px;border-radius:12px;background:#FFF7ED;color:#7C2D12;font-size:14px;line-height:1.5}
.cpl-note svg{flex-shrink:0;margin-top:2px;color:#EA580C}
.cpl-note em{font-style:normal;font-weight:700;color:#9A3412}
.cpl-desc{margin:0;color:#475569;font-size:14px;line-height:1.55}
.cpl-btn{margin-top:auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 16px;border-radius:12px;background:#0F172A;color:#fff;font:700 14px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.cpl-btn:hover{background:#0369A1}
.cpl-foot{margin:14px 0 0;color:#94A3B8;font-size:12.5px;line-height:1.55}
@media (max-width:1024px){.cpl-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:760px){
  .cpl-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;gap:12px;margin:0 -20px;padding:4px 20px 12px;scrollbar-width:none}
  .cpl-grid::-webkit-scrollbar{display:none}
  .cpl-card{flex:0 0 72%;max-width:280px;scroll-snap-align:start}
}
`;
