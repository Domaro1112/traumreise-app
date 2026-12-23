import Link from 'next/link';
import { ArrowUpRight, ArrowRight, MapPin } from 'lucide-react';
import Container from '@/components/layout/Container';
import SectionTitle from '@/components/ui/SectionTitle';
import { CAMPING_REGIONS, CAMPING_HOME_TILES, goLink } from '@/lib/camping-config';

// Startseite: beliebte Camping-Regionen als Bildkacheln. Ein Klick führt über
// /go/campinginfo direkt zur passenden Seite bei camping.info (Klick wird
// gezählt, Awin-Kennung und ggf. Creator-Code werden dort ergänzt).

const TILES = CAMPING_HOME_TILES
  .map(id => CAMPING_REGIONS.find(r => r.id === id))
  .filter(r => r && r.campinginfoUrl);

export default function CampingTeaser() {
  if (!TILES.length) return null;
  return (
    <section style={{ background: '#F8FAFC', padding: 'clamp(64px, 8vw, 96px) 0' }}>
      <style>{CSS}</style>
      <Container>
        <SectionTitle
          label="Campingurlaub"
          title="Campingplätze in Europa"
          titleHighlight="entdecken"
          subtitle="Von der Ostsee bis an die Adria: Wähle eine Region und vergleiche Campingplätze mit Bewertungen, Fotos und Preisen."
          style={{ marginBottom: '40px' }}
        />
        <ul className="ct-grid">
          {TILES.map(r => (
            <li key={r.id}>
              <a
                href={goLink('campinginfo', r.campinginfoUrl)}
                target="_blank"
                rel="sponsored noopener"
                className="ct-tile"
                aria-label={`Campingplätze: ${r.name} – bei camping.info ansehen (Anzeige, öffnet in neuem Tab)`}
              >
                <img src={r.image || r.fallback} alt={`Campingplatz-Region ${r.name}`} loading="lazy" decoding="async" className="ct-img" />
                <span className="ct-shade" aria-hidden="true" />
                <span className="ct-ad">Anzeige</span>
                <span className="ct-body">
                  {r.country !== r.name && <span className="ct-country"><MapPin size={11} strokeWidth={2.4} aria-hidden="true" />{r.country}</span>}
                  <span className="ct-name">{r.name}</span>
                  <span className="ct-cta"><span className="ct-cta-long">Campingplätze ansehen</span><span className="ct-cta-short">Plätze ansehen</span><ArrowUpRight size={14} strokeWidth={2.6} aria-hidden="true" /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="ct-foot">
          <p className="ct-note">Die Kacheln führen zu camping.info, unserem Partner für Campingplätze.</p>
          <div className="ct-links">
            <Link href="/wohnmobil-mieten" className="ct-more ct-more-light">Wohnmobil mieten<ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" /></Link>
            <Link href="/campingurlaub" className="ct-more">Tipps, Packliste & Camping-Arten<ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" /></Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.ct-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.ct-tile{position:relative;display:block;aspect-ratio:4/3;border-radius:20px;overflow:hidden;background:#CBD5E1;color:#fff;text-decoration:none;box-shadow:0 4px 14px rgba(15,23,42,.08);transition:transform .2s ease,box-shadow .2s ease;-webkit-tap-highlight-color:transparent}
.ct-tile:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(15,23,42,.16)}
.ct-tile:focus-visible{outline:3px solid #0EA5E9;outline-offset:3px}
.ct-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
.ct-tile:hover .ct-img{transform:scale(1.05)}
.ct-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(15,23,42,.78) 0%,rgba(15,23,42,.3) 42%,rgba(15,23,42,0) 70%)}
.ct-ad{position:absolute;top:12px;right:12px;background:rgba(255,255,255,.94);color:#475569;font-size:11px;font-weight:600;border-radius:6px;padding:2px 7px}
.ct-body{position:absolute;left:18px;right:18px;bottom:16px;display:flex;flex-direction:column;gap:4px}
.ct-country{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:rgba(255,255,255,.88)}
.ct-name{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(20px,2.2vw,24px);font-weight:800;letter-spacing:-.01em;line-height:1.15}
.ct-cta{display:inline-flex;align-items:center;gap:5px;margin-top:4px;font-size:13.5px;font-weight:700;color:#7DD3FC}
.ct-cta-short{display:none}
.ct-foot{margin-top:28px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.ct-note{margin:0;font-size:13px;color:#64748B}
.ct-more{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 20px;border-radius:12px;background:#0F172A;color:#fff;font-weight:700;font-size:14.5px;text-decoration:none}
.ct-more:hover{background:#1E293B}
.ct-links{display:flex;flex-wrap:wrap;gap:10px}
.ct-more-light{background:#fff;color:#0F172A;border:1.5px solid #CBD5E1}
.ct-more-light:hover{background:#F1F5F9}
@media (max-width:900px){.ct-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}
@media (max-width:560px){
  .ct-grid{gap:12px}
  .ct-tile{aspect-ratio:3/4;border-radius:16px}
  .ct-body{left:12px;right:12px;bottom:12px}
  .ct-country{font-size:11px}
  .ct-name{font-size:18px}
  .ct-cta{font-size:12.5px}
  .ct-cta-long{display:none}
  .ct-cta-short{display:inline}
  .ct-ad{top:8px;right:8px;font-size:10px}
  .ct-foot{flex-direction:column;align-items:stretch;text-align:center}
  .ct-links{flex-direction:column}
  .ct-more{justify-content:center}
}
@media (prefers-reduced-motion:reduce){.ct-tile,.ct-img{transition:none}}
`;
