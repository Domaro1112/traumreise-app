import Container from '@/components/layout/Container';
import { MapPin, Scale, PiggyBank, ClipboardCheck, HelpCircle, ArrowDown, Compass } from 'lucide-react';

// Sprungnavigation unter dem Hero: Bildkacheln, die direkt zu den Bereichen der Mietwagen-Seite führen
export const CAR_RENTAL_SECTIONS = [
  { id: 'reiseziele',      icon: MapPin,         label: 'Beliebte Reiseziele', sub: 'Wo sich ein Mietwagen wirklich lohnt',   tag: 'Inspiration', image: '/images/mietwagen/mietwagen-vorteile.jpg' },
  { id: 'vor-nachteile',   icon: Scale,          label: 'Vor- & Nachteile',    sub: 'Freiheit gegen Parkplatzsuche – ehrlich abgewogen', tag: 'Abwägung', image: '/images/mietwagen/mietwagen-nachteile.jpg' },
  { id: 'spartipps',       icon: PiggyBank,      label: 'Spartipps',           sub: '6 Tipps gegen teure Überraschungen',     tag: '6 Tipps',     image: '/images/mietwagen/mietwagen-frueh.jpg' },
  { id: 'vor-der-buchung', icon: ClipboardCheck, label: 'Vor der Buchung',     sub: 'Versicherung, Maut, Kaution & Co.',       tag: '6 Themen',    image: '/images/mietwagen/hinweis-maut.jpg' },
  { id: 'faq',             icon: HelpCircle,     label: 'Häufige Fragen',      sub: 'Die wichtigsten Antworten auf einen Blick', tag: 'FAQ',       image: '/images/mietwagen/hinweis-grenze.jpg' },
];

export default function CarRentalJumpNav() {
  return (
    <nav className="crj" aria-labelledby="crj-title">
      <style>{CSS}</style>
      <Container>
        <div className="crj-head">
          <span className="crj-kicker"><Compass size={13} strokeWidth={2.4} aria-hidden="true" />Dein Mietwagen-Ratgeber</span>
          <h2 id="crj-title" className="crj-title">Alles Wichtige, bevor du losfährst</h2>
        </div>
        <ol className="crj-list">
          {CAR_RENTAL_SECTIONS.map(({ id, icon: Icon, label, sub, tag, image }, i) => (
            <li key={id}>
              <a href={`#${id}`} className="crj-card">
                <span className="crj-img">
                  <img src={image} alt={label || ''} loading="lazy" decoding="async" />
                  <span className="crj-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="crj-tag">{tag}</span>
                </span>
                <span className="crj-body">
                  <span className="crj-ico"><Icon size={18} strokeWidth={2.2} aria-hidden="true" /></span>
                  <span className="crj-label">{label}</span>
                  <span className="crj-sub">{sub}</span>
                  <span className="crj-go">Zum Bereich<ArrowDown size={14} strokeWidth={2.6} aria-hidden="true" /></span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </Container>
    </nav>
  );
}

const CSS = `
html{scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
.cr-anchor{scroll-margin-top:96px}
.crj{position:relative;z-index:3;background:#F8FAFC;padding:clamp(8px,2vw,20px) 0 clamp(8px,2vw,16px)}
.crj-head{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px 18px;margin-bottom:16px}
.crj-kicker{display:inline-flex;align-items:center;gap:6px;color:#0284C7;font:800 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.crj-title{margin:0;flex-basis:100%;font:800 clamp(20px,2.4vw,26px)/1.2 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.01em}
.crj-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.crj-card{position:relative;display:flex;flex-direction:column;height:100%;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;box-shadow:0 10px 28px rgba(15,23,42,.06);text-decoration:none;color:inherit;transition:transform .25s,box-shadow .25s,border-color .25s}
.crj-card:hover{transform:translateY(-4px);box-shadow:0 20px 40px rgba(15,23,42,.13);border-color:#BAE6FD}
.crj-img{position:relative;display:block;aspect-ratio:16/10;overflow:hidden;background:#E2E8F0}
.crj-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.crj-card:hover .crj-img img{transform:scale(1.06)}
.crj-img::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,23,42,0) 45%,rgba(15,23,42,.45) 100%)}
.crj-num{position:absolute;left:12px;bottom:8px;z-index:1;color:#fff;font:800 26px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:-.02em;text-shadow:0 2px 10px rgba(0,0,0,.35)}
.crj-tag{position:absolute;top:10px;right:10px;z-index:1;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.94);color:#0369A1;font:800 10.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 12px rgba(15,23,42,.15)}
.crj-body{position:relative;flex:1;display:flex;flex-direction:column;gap:4px;padding:26px 16px 16px}
.crj-ico{position:absolute;top:-20px;right:14px;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;box-shadow:0 8px 18px rgba(14,165,233,.35)}
.crj-label{font:800 16px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.crj-sub{font-size:13.5px;line-height:1.45;color:#64748B}
.crj-go{margin-top:auto;padding-top:10px;display:inline-flex;align-items:center;gap:5px;color:#0284C7;font:700 13px/1 var(--font-heading,Poppins),sans-serif}
.crj-card:hover .crj-go svg{transform:translateY(2px)}
.crj-go svg{transition:transform .2s}
@media (max-width:1100px){.crj-list{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:760px){
  .crj-list{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 -16px;padding:4px 16px 10px;scrollbar-width:none}
  .crj-list::-webkit-scrollbar{display:none}
  .crj-list li{flex:0 0 72%;max-width:280px;scroll-snap-align:start}
}
@media (hover:none){.crj-card:hover{transform:none}.crj-card:hover .crj-img img{transform:none}}
`;
