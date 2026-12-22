import Container from '@/components/layout/Container';
import { MapPin, Scale, PiggyBank, ClipboardCheck, HelpCircle } from 'lucide-react';

// Sprungnavigation unter dem Hero: führt direkt zu den Bereichen der Mietwagen-Seite
export const CAR_RENTAL_SECTIONS = [
  { id: 'reiseziele',      icon: MapPin,         label: 'Beliebte Reiseziele', sub: 'Wo sich ein Mietwagen lohnt' },
  { id: 'vor-nachteile',   icon: Scale,          label: 'Vor- & Nachteile',    sub: 'Ehrliche Abwägung' },
  { id: 'spartipps',       icon: PiggyBank,      label: 'Spartipps',           sub: '6 Tipps gegen Kostenfallen' },
  { id: 'vor-der-buchung', icon: ClipboardCheck, label: 'Vor der Buchung',     sub: 'Versicherung, Maut, Kaution' },
  { id: 'faq',             icon: HelpCircle,     label: 'Häufige Fragen',      sub: 'Kurz beantwortet' },
];

export default function CarRentalJumpNav() {
  return (
    <nav className="crj" aria-label="Auf dieser Seite">
      <style>{CSS}</style>
      <Container>
        <div className="crj-box">
          <span className="crj-label">Auf dieser Seite</span>
          <ul className="crj-list">
            {CAR_RENTAL_SECTIONS.map(({ id, icon: Icon, label, sub }) => (
              <li key={id}>
                <a href={`#${id}`} className="crj-item">
                  <span className="crj-ico"><Icon size={18} strokeWidth={2.2} aria-hidden="true" /></span>
                  <span className="crj-txt"><b>{label}</b><span>{sub}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </nav>
  );
}

const CSS = `
html{scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
.cr-anchor{scroll-margin-top:96px}
.crj{position:relative;z-index:3;background:#F8FAFC;padding:clamp(8px,2vw,16px) 0 0}
.crj-box{background:#fff;border:1px solid #E2E8F0;border-radius:20px;padding:clamp(14px,2vw,18px);box-shadow:0 12px 32px rgba(15,23,42,.06)}
.crj-label{display:block;margin:0 0 10px 4px;color:#0284C7;font:800 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.crj-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.crj-item{display:flex;align-items:center;gap:10px;height:100%;padding:10px 12px;border-radius:14px;border:1px solid #EEF2F7;background:#F8FAFF;text-decoration:none;color:inherit;transition:border-color .2s,background .2s,transform .2s}
.crj-item:hover{border-color:#BAE6FD;background:#F0F9FF;transform:translateY(-1px)}
.crj-ico{flex-shrink:0;display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#E0F2FE,#CFFAFE);color:#0369A1}
.crj-txt{min-width:0;display:flex;flex-direction:column;gap:2px}
.crj-txt b{font:700 14px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.crj-txt span{font-size:12.5px;line-height:1.35;color:#64748B}
@media (max-width:1100px){.crj-list{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:700px){
  .crj-list{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px;margin:0 -14px;padding:0 14px 4px;scrollbar-width:none}
  .crj-list::-webkit-scrollbar{display:none}
  .crj-list li{flex:0 0 auto;scroll-snap-align:start}
  .crj-item{padding:9px 14px 9px 9px}
  .crj-ico{width:34px;height:34px}
  .crj-txt span{display:none}
  .crj-txt b{white-space:nowrap}
}
@media (hover:none){.crj-item:hover{transform:none}}
`;
