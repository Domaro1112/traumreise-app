import Container from '@/components/layout/Container';
import { Route, Clock3, SquareParking, BadgeEuro } from 'lucide-react';

const ITEMS = [
  { icon: Route, title: 'Traumstrecken', text: 'Pässe, Küsten & Kurven' },
  { icon: Clock3, title: 'Planer in 2 Minuten', text: '6 Fragen, passende Region' },
  { icon: SquareParking, title: 'Bikerfreundlich', text: 'Unterkünfte mit Stellplatz' },
  { icon: BadgeEuro, title: 'Kostenlos', text: 'Ohne Anmeldung' },
];

export default function MotorcycleTrustBar() {
  return (
    <section className="mtb" aria-label="Das bietet ApeAround für Motorradreisende">
      <style>{CSS}</style>
      <Container>
        <ul className="mtb-list">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className="mtb-ic"><Icon size={20} strokeWidth={2} aria-hidden="true" /></span>
              <span><strong>{title}</strong><span>{text}</span></span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

const CSS = `
.mtb{background:#0F172A;color:#fff}
.mtb-list{list-style:none;margin:0;padding:22px 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.mtb-list li{display:flex;align-items:center;gap:12px}
.mtb-list strong{display:block;font-family:var(--font-heading,Poppins),sans-serif;font-size:14.5px;font-weight:700}
.mtb-list li span span{display:block;font-size:13px;color:#CBD5E1}
.mtb-ic{width:42px;height:42px;border-radius:12px;background:rgba(56,189,248,.14);color:#7DD3FC;display:grid;place-items:center;flex-shrink:0}
@media (max-width:860px){.mtb-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px;padding:20px 0}}
@media (max-width:380px){.mtb-list{grid-template-columns:1fr}}
`;
