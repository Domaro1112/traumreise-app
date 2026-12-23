import Link from 'next/link';
import { MapPin, PenLine, ArrowRight } from 'lucide-react';

// Autorenbox unter jedem Blogartikel: wer schreibt hier? (Vertrauen für Leser, Google und KI-Suchen)
const DEFAULT_AUTHOR = 'Dominik Markus Rothke';
const DEFAULT_BIO =
  'Gründer von ApeAround und Autor aller Reiseblog-Artikel. Ich recherchiere jedes Ziel gründlich, prüfe Fakten wie Entfernungen, Preise und Einreiseregeln und schreibe so, dass du schneller zu einer Reise findest, die wirklich zu dir passt.';

export default function ArticleAuthorBox({ name, bio }) {
  const author = String(name || '').trim() || DEFAULT_AUTHOR;
  const text = String(bio || '').trim() || (author === DEFAULT_AUTHOR ? DEFAULT_BIO : '');
  const initials = author.split(/\s+/).filter(Boolean).map(w => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();
  const isFounder = author === DEFAULT_AUTHOR;

  return (
    <aside className="aab" aria-label={`Über den Autor: ${author}`}>
      <style>{CSS}</style>
      <span className="aab-mono" aria-hidden="true">{initials}</span>
      <div className="aab-body">
        <span className="aab-kicker">Über den Autor</span>
        <p className="aab-name">{author}</p>
        {isFounder && <p className="aab-role">Gründer von ApeAround · Reiseblogautor</p>}
        {text && <p className="aab-text">{text}</p>}
        <div className="aab-row">
          {isFounder && <span className="aab-fact"><MapPin size={14} strokeWidth={2.2} aria-hidden="true" />Freudenberg im Siegerland</span>}
          <span className="aab-fact"><PenLine size={14} strokeWidth={2.2} aria-hidden="true" />Unabhängig recherchiert</span>
        </div>
        <Link href="/ueber-uns" className="aab-link">Mehr über ApeAround<ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" /></Link>
      </div>
    </aside>
  );
}

const CSS = `
.aab{display:flex;gap:18px;align-items:flex-start;margin:36px 0 8px;padding:22px 24px;border-radius:20px;background:#F8FAFC;border:1px solid #E2E8F0}
.aab-mono{width:64px;height:64px;flex-shrink:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#0EA5E9 0%,#0369A1 100%);color:#fff;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-weight:800;font-size:22px;box-shadow:0 6px 16px rgba(14,165,233,.3)}
.aab-body{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
.aab-kicker{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0EA5E9}
.aab-name{margin:0;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:18px;font-weight:800;color:#0F172A;line-height:1.3}
.aab-role{margin:0;font-size:13px;font-weight:600;color:#64748B}
.aab-text{margin:6px 0 0;font-size:14.5px;line-height:1.65;color:#475569}
.aab-row{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:8px}
.aab-fact{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#64748B}
.aab-fact svg{color:#94A3B8;flex-shrink:0}
.aab-link{margin-top:10px;display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700;color:#0284C7;text-decoration:none}
.aab-link:hover{text-decoration:underline}
@media (max-width:560px){.aab{flex-direction:column;gap:12px;padding:18px}.aab-mono{width:54px;height:54px;font-size:19px}}
`;
