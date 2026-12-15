'use client';

// Kompakte Newsletter-Anmeldung zum Einbauen zwischen Inhalten.
// Gleiche Anmeldung wie auf der Startseite (Double-Opt-in, gleicher Einwilligungstext).

import { Mail, CheckCircle2 } from 'lucide-react';
import { useNewsletter } from '@/hooks/useNewsletter';

export default function NewsletterInline({ source = 'inspiration', compact = false, title = 'Neue Reiseideen direkt ins Postfach', text = 'Einmal im Monat: frische Inspiration, Spartipps und die besten Angebote. Kostenlos und jederzeit abbestellbar.' }) {
  const { state, formAction, isPending, email, setEmail } = useNewsletter();

  return (
    <aside className={`nli${compact ? ' is-compact' : ''}`} aria-label="Newsletter">
      <style>{CSS}</style>
      <span className="nli-ic" aria-hidden="true"><Mail size={22} strokeWidth={2.2} /></span>
      <div className="nli-main">
        <p className="nli-title">{title}</p>
        <p className="nli-text">{text}</p>
      </div>
      {state.success ? (
        <p className="nli-ok" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          {state.alreadySubscribed ? 'Du bist schon angemeldet – schön, dass du dabei bist!' : 'Fast geschafft! Bitte bestätige den Link in der Mail, die wir dir geschickt haben.'}
        </p>
      ) : (
        <form action={formAction} className="nli-form">
          <input type="hidden" name="source" value={source} />
          <div className="nli-row">
            <label htmlFor={`nli-${source}`} className="nli-sr">E-Mail-Adresse</label>
            <input
              id={`nli-${source}`}
              type="email" name="email" required autoComplete="email" inputMode="email"
              placeholder="Deine E-Mail-Adresse" value={email} onChange={e => setEmail(e.target.value)}
              className="nli-input"
            />
            <button type="submit" disabled={isPending} className="nli-btn">{isPending ? 'Wird angemeldet…' : 'Jetzt anmelden'}</button>
          </div>
          {state.error && <p className="nli-err" role="alert">{state.error}</p>}
          <p className="nli-legal">
            Mit „Jetzt anmelden“ willige ich ein, den ApeAround-Newsletter mit Reiseideen, Tipps und Angeboten per E-Mail zu erhalten.
            Ich kann mich jederzeit wieder abmelden. Die Anmeldung wird erst nach Bestätigung per E-Mail aktiv.
            Mehr in der <a href="/datenschutz">Datenschutzerklärung</a>.
          </p>
        </form>
      )}
    </aside>
  );
}

const CSS = `
.nli{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1.15fr);gap:18px 24px;align-items:center;padding:26px 28px;border-radius:24px;background:linear-gradient(120deg,#0B1730 0%,#0F2B52 55%,#0E4A6E 100%);color:#fff;box-shadow:0 18px 50px rgba(15,23,42,.18);position:relative;overflow:hidden}
.nli::after{content:"";position:absolute;right:-80px;top:-80px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(34,211,238,.35),transparent 70%);pointer-events:none}
.nli-ic{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:rgba(14,165,233,.18);border:1px solid rgba(125,211,252,.35);color:#7DD3FC}
.nli-title{margin:0 0 4px;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:19px;line-height:1.25}
.nli-text{margin:0;color:rgba(226,232,240,.8);font-size:14px;line-height:1.55}
.nli-form{position:relative;z-index:1;display:flex;flex-direction:column;gap:8px}
.nli-row{display:flex;gap:8px}
.nli-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.nli-input{flex:1;min-width:0;min-height:48px;padding:0 14px;border-radius:12px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.96);color:#0F172A;font-size:16px;font-family:inherit}
.nli-input:focus{outline:3px solid rgba(56,189,248,.55);outline-offset:1px}
.nli-btn{min-height:48px;padding:0 20px;border:0;border-radius:12px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 6px 18px rgba(14,165,233,.4)}
.nli-btn:disabled{opacity:.7;cursor:default}
.nli-err{margin:0;color:#FCA5A5;font-size:13px}
.nli-legal{margin:0;color:rgba(203,213,225,.7);font-size:11px;line-height:1.5}
.nli-legal a{color:#BAE6FD}
.nli-ok{grid-column:3;margin:0;display:flex;gap:8px;align-items:flex-start;color:#86EFAC;font-weight:600;font-size:14.5px;line-height:1.5}
/* schmale Variante, z. B. Seitenleiste */
.nli.is-compact{grid-template-columns:1fr;gap:12px;padding:22px}
.nli.is-compact .nli-ic{width:44px;height:44px}
.nli.is-compact .nli-title{font-size:17px}
.nli.is-compact .nli-row{flex-direction:column}
.nli.is-compact .nli-btn{width:100%}
.nli.is-compact .nli-form,.nli.is-compact .nli-ok{grid-column:auto}
@media (max-width:900px){
  .nli{grid-template-columns:auto minmax(0,1fr);padding:22px}
  .nli-form,.nli-ok{grid-column:1/-1}
}
@media (max-width:480px){
  .nli{grid-template-columns:1fr;gap:14px}
  .nli-ic{display:none}
  .nli-row{flex-direction:column}
  .nli-btn{width:100%}
}
`;
