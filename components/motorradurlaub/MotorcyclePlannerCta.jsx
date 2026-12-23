import Container from '@/components/layout/Container';
import { ArrowRight, CalendarRange, Gauge, Mountain, Map as MapIcon, BedDouble, SquareParking } from 'lucide-react';

const STEPS = [
  { icon: CalendarRange, label: 'Reisedauer' },
  { icon: Gauge, label: 'Kilometer pro Tag' },
  { icon: Mountain, label: 'Fahrstil' },
  { icon: MapIcon, label: 'Wunschregion' },
  { icon: BedDouble, label: 'Unterkunft' },
  { icon: SquareParking, label: 'Stellplatz' },
];

export default function MotorcyclePlannerCta() {
  return (
    <section className="mpc-sec">
      <style>{CSS}</style>
      <Container>
        <div className="mpc">
          <div className="mpc-img"><img src="/images/motorradurlaub/seite/planer.jpg" alt="Motorrad-Planer von ApeAround" loading="lazy" /></div>
          <div className="mpc-body">
            <p className="mpc-eyebrow">Motorrad-Planer</p>
            <h2 className="mpc-h2">In 2 Minuten zu deiner Tour</h2>
            <p className="mpc-text">Beantworte sechs kurze Fragen – du bekommst passende Regionen, Strecken-Tipps, eine Packliste und Unterkünfte für Motorradfahrer.</p>
            <ol className="mpc-steps">
              {STEPS.map(({ icon: Icon, label }, i) => (
                <li key={label}><span className="mpc-num">{i + 1}</span><Icon size={16} strokeWidth={2} aria-hidden="true" />{label}</li>
              ))}
            </ol>
            <a href="/motorradurlaub/planen" className="mpc-btn">Jetzt Tour planen<ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" /></a>
            <p className="mpc-small">Kostenlos · ohne Anmeldung</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.mpc-sec{background:#F8FAFF;padding:72px 0}
.mpc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);background:#0F172A;border-radius:28px;overflow:hidden;color:#fff}
.mpc-img{position:relative;min-height:100%}
.mpc-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mpc-body{padding:48px 48px 44px;display:flex;flex-direction:column;gap:16px}
.mpc-eyebrow{font-family:var(--font-heading,Poppins),sans-serif;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#7DD3FC;margin:0}
.mpc-h2{color:#fff;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(26px,3.4vw,36px);font-weight:800;margin:0;line-height:1.15;letter-spacing:-.02em}
.mpc-text{font-size:16px;line-height:1.6;color:#CBD5E1!important;margin:0}
.mpc-steps{list-style:none;margin:6px 0 4px;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mpc-steps li{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:#E2E8F0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:10px 12px}
.mpc-steps svg{color:#7DD3FC;flex-shrink:0}
.mpc-num{width:22px;height:22px;border-radius:50%;background:#7DD3FC;color:#0F172A;font-size:12px;font-weight:800;display:grid;place-items:center;flex-shrink:0}
.mpc-btn{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;min-height:54px;padding:0 28px;border-radius:14px;background:#7DD3FC;color:#0F172A;font-family:var(--font-heading,Poppins),sans-serif;font-size:16px;font-weight:800;text-decoration:none;margin-top:6px}
.mpc-btn:hover{background:#BAE6FD;color:#0F172A}
.mpc-small{font-size:13px;color:#94A3B8;margin:0}
@media (max-width:900px){
  .mpc{grid-template-columns:1fr}
  .mpc-img{aspect-ratio:16/9;min-height:0}
  .mpc-body{padding:28px 22px}
  .mpc-btn{align-self:stretch;justify-content:center}
}
@media (max-width:420px){.mpc-steps{grid-template-columns:1fr}}
`;
