import Container from '@/components/layout/Container';
import { MOTORCYCLE_FAQ } from '@/lib/motorradurlaub-config';

export default function MotorcycleFAQ() {
  return (
    <section className="mfq-sec" aria-labelledby="mfq-h">
      <style>{CSS}</style>
      <Container>
        <div className="mfq-head">
          <p className="mfq-eyebrow">Häufige Fragen</p>
          <h2 id="mfq-h" className="mfq-h2">Fragen zum Motorradurlaub</h2>
        </div>
        <div className="mfq-list">
          {MOTORCYCLE_FAQ.map(({ question, answer }, i) => (
            <details key={question} className="mfq-item" open={i === 0}>
              <summary>
                <span>{question}</span>
                <span className="mfq-ic" aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.mfq-sec{background:#F8FAFF;padding:72px 0}
.mfq-head{text-align:center;margin-bottom:36px}
.mfq-eyebrow{font-family:var(--font-heading,Poppins),sans-serif;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0369A1;margin:0 0 12px}
.mfq-h2{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(24px,3.5vw,34px);font-weight:800;color:#0F172A;margin:0;line-height:1.25;letter-spacing:-.02em}
.mfq-list{max-width:780px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.mfq-item{background:#fff;border:1px solid #E2E8F0;border-radius:14px}
.mfq-item[open]{border-color:#BAE6FD;box-shadow:0 6px 18px rgba(15,23,42,.05)}
.mfq-item summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 22px;min-height:56px;font-family:var(--font-heading,Poppins),sans-serif;font-size:15.5px;font-weight:700;color:#0F172A;line-height:1.4;-webkit-tap-highlight-color:transparent}
.mfq-item summary::-webkit-details-marker{display:none}
.mfq-ic{position:relative;width:28px;height:28px;border-radius:50%;background:#F0F9FF;flex-shrink:0}
.mfq-ic::before,.mfq-ic::after{content:'';position:absolute;left:50%;top:50%;width:12px;height:2px;background:#0369A1;border-radius:2px;transform:translate(-50%,-50%)}
.mfq-ic::after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .2s}
.mfq-item[open] .mfq-ic::after{transform:translate(-50%,-50%) rotate(0deg)}
.mfq-item p{margin:0;padding:0 22px 20px;font-size:15px;color:#475569;line-height:1.7}
@media (max-width:640px){.mfq-sec{padding:56px 0}.mfq-item summary{padding:16px 18px;font-size:15px}.mfq-item p{padding:0 18px 18px}}
`;
