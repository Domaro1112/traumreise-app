import Container from '@/components/layout/Container';
import { MapPin, Ruler, Mountain, CornerDownRight, CalendarDays, ArrowRight } from 'lucide-react';

// Legendäre Motorradstrecken. Zahlen geprüft am 13.12.2026
// (u. a. austria.info, Nationalpark Stilfser Joch, ADAC). Öffnungszeiten sind wetterabhängig.
const ROUTES = [
  {
    name: 'Großglockner Hochalpenstraße',
    region: 'Österreich · Salzburg & Kärnten',
    image: '/images/motorradurlaub/seite/grossglockner.jpg',
    text: 'Österreichs berühmteste Panoramastraße führt mitten durch den Nationalpark Hohe Tauern – mit Blick auf den Großglockner und die Pasterze.',
    facts: [
      { icon: Ruler, label: '48 km' },
      { icon: CornerDownRight, label: '36 Kehren' },
      { icon: Mountain, label: '2.504 m' },
      { icon: CalendarDays, label: 'Mai–Anfang Nov.' },
    ],
    tip: 'Mautpflichtig. Früh morgens ist am wenigsten los.',
  },
  {
    name: 'Stilfser Joch',
    region: 'Italien · Südtirol & Lombardei',
    image: '/images/motorradurlaub/seite/stilfser-joch.jpg',
    text: 'Die „Königin der Pässe“: Allein die Südtiroler Rampe von Prad hinauf windet sich in 48 Kehren bis auf über 2.700 Meter.',
    facts: [
      { icon: CornerDownRight, label: '48 Kehren' },
      { icon: Mountain, label: '2.757 m' },
      { icon: CalendarDays, label: 'meist Juni–Okt.' },
    ],
    tip: 'Für Kurven-Erfahrene. Am Wochenende viel Verkehr.',
  },
  {
    name: 'Route des Grandes Alpes',
    region: 'Frankreich · Genfer See bis Mittelmeer',
    image: '/images/motorradurlaub/seite/grandes-alpes.jpg',
    text: 'Vom Genfer See ans Mittelmeer über die höchsten Pässe Frankreichs – darunter der Col de l’Iseran mit 2.764 Metern.',
    facts: [
      { icon: Ruler, label: 'ca. 700 km' },
      { icon: Mountain, label: 'bis 2.764 m' },
      { icon: CalendarDays, label: 'Juni–Mitte Okt.' },
    ],
    tip: 'Mindestens 4–5 Tage einplanen.',
  },
  {
    name: 'Trollstigen & Geiranger',
    region: 'Norwegen · Fjordland',
    image: '/images/motorradurlaub/seite/trollstigen.jpg',
    text: 'Elf Haarnadelkurven an der Felswand, Wasserfälle und tief unten der Fjord – das Highlight jeder Norwegen-Tour.',
    facts: [
      { icon: CornerDownRight, label: '11 Haarnadeln' },
      { icon: CalendarDays, label: 'nur im Sommer' },
    ],
    tip: 'Mit der Atlantikstraße zu einer Fjord-Runde verbinden.',
  },
  {
    name: 'Amalfiküste',
    region: 'Italien · Kampanien',
    image: '/images/motorradurlaub/seite/amalfikueste.jpg',
    text: 'Die Küstenstraße SS163 klebt an den Felsen über dem Meer, vorbei an Positano, Amalfi und Ravello.',
    facts: [
      { icon: MapPin, label: 'SS163' },
      { icon: CalendarDays, label: 'April–Oktober' },
    ],
    tip: 'Eng und im Hochsommer voll – Frühjahr und Herbst sind entspannter.',
  },
  {
    name: 'Moselschleifen',
    region: 'Deutschland · Rheinland-Pfalz',
    image: '/images/motorradurlaub/seite/mosel.jpg',
    text: 'Sanfte Kurven am Fluss, Weinberge und Burgen – ideal für Genießer und als Wochenendtour.',
    facts: [
      { icon: MapPin, label: 'Bremm · Cochem' },
      { icon: CalendarDays, label: 'April–Oktober' },
    ],
    tip: 'Perfekt für Einsteiger und Herbsttouren.',
  },
];

export default function MotorcycleRoutes() {
  return (
    <section className="mr-sec" aria-labelledby="mr-routes-h">
      <style>{CSS}</style>
      <Container>
        <div className="mr-head">
          <p className="mr-eyebrow">Highlights</p>
          <h2 id="mr-routes-h" className="mr-h2">Legendäre Motorradstrecken in Europa</h2>
          <p className="mr-lead">Sechs Strecken, die auf jede Wunschliste gehören – mit den wichtigsten Fakten auf einen Blick.</p>
        </div>
        <div className="mr-grid">
          {ROUTES.map((r, i) => (
            <article key={r.name} className="mr-card">
              <div className="mr-img">
                <img src={r.image} alt={`${r.name} – Motorradfahrer auf der Strecke`} loading={i < 2 ? 'eager' : 'lazy'} />
                <span className="mr-region"><MapPin size={13} strokeWidth={2.2} aria-hidden="true" />{r.region}</span>
              </div>
              <div className="mr-body">
                <h3 className="mr-name">{r.name}</h3>
                <p className="mr-text">{r.text}</p>
                <ul className="mr-facts" aria-label="Fakten">
                  {r.facts.map(({ icon: Icon, label }) => (
                    <li key={label}><Icon size={14} strokeWidth={2.2} aria-hidden="true" />{label}</li>
                  ))}
                </ul>
                <p className="mr-tip">{r.tip}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="mr-swipe" aria-hidden="true">Wischen für weitere Strecken →</p>
        <p className="mr-note">Öffnungszeiten von Passstraßen hängen vom Wetter ab. Prüfe vor der Fahrt die aktuellen Angaben der Betreiber.</p>
        <div className="mr-cta-row">
          <a href="/motorradurlaub/planen" className="mr-btn">Passende Tour finden<ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" /></a>
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.mr-sec{background:#fff;padding:80px 0}
.mr-head{text-align:center;max-width:680px;margin:0 auto 44px}
.mr-eyebrow{font-family:var(--font-heading,Poppins),sans-serif;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0369A1;margin:0 0 12px}
.mr-h2{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(26px,3.6vw,38px);font-weight:800;color:#0F172A;margin:0 0 12px;line-height:1.2;letter-spacing:-.02em}
.mr-lead{font-size:16.5px;color:#475569;line-height:1.6;margin:0}
.mr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.mr-card{display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:20px;overflow:hidden;transition:transform .18s,box-shadow .18s}
.mr-card:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(15,23,42,.09)}
.mr-img{position:relative;aspect-ratio:3/2;background:#0F172A}
.mr-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mr-region{position:absolute;left:12px;bottom:12px;display:inline-flex;align-items:center;gap:5px;background:rgba(15,23,42,.78);color:#fff;font-size:12px;font-weight:600;border-radius:999px;padding:6px 11px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.mr-body{display:flex;flex-direction:column;gap:12px;padding:20px 22px 22px;flex:1}
.mr-name{font-family:var(--font-heading,Poppins),sans-serif;font-size:19px;font-weight:800;color:#0F172A;margin:0;letter-spacing:-.01em}
.mr-text{font-size:14.5px;color:#475569;line-height:1.6;margin:0}
.mr-facts{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.mr-facts li{display:inline-flex;align-items:center;gap:5px;background:#F0F9FF;color:#075985;border:1px solid #BAE6FD;border-radius:8px;padding:5px 9px;font-size:12.5px;font-weight:600}
.mr-tip{margin:auto 0 0;font-size:13px;color:#64748B;border-top:1px solid #F1F5F9;padding-top:12px;line-height:1.5}
.mr-swipe{display:none;text-align:center;font-size:12.5px;color:#64748B;margin:10px 0 0}
.mr-note{text-align:center;font-size:12.5px;color:#64748B;margin:24px 0 0}
.mr-cta-row{display:flex;justify-content:center;margin-top:22px}
.mr-btn{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 26px;border-radius:14px;background:#0F172A;color:#fff;font-family:var(--font-heading,Poppins),sans-serif;font-size:15px;font-weight:700;text-decoration:none}
.mr-btn:hover{background:#1E293B;color:#fff}
@media (max-width:1000px){.mr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:720px){
  .mr-sec{padding:56px 0}
  .mr-grid{display:flex;overflow-x:auto;gap:12px;margin:0 -16px;padding:0 16px 8px;scroll-snap-type:x mandatory;scroll-padding-left:16px;scrollbar-width:none}
  .mr-grid::-webkit-scrollbar{display:none}
  .mr-card{flex:0 0 86%;scroll-snap-align:start}
  .mr-card:hover{transform:none;box-shadow:none}
  .mr-swipe{display:block}
  .mr-btn{width:100%;justify-content:center}
}
`;
