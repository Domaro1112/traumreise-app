// ─────────────────────────────────────────────────────────────────────────────
// Einfache Formatierung für Creator-Texte (kein HTML, nur diese Zeichen):
//   ## Überschrift      ### Unterüberschrift
//   - Aufzählung        1. Nummerierte Liste
//   > Zitat / Tipp      **fett**     [Linktext](https://…)
// Leerzeile = neuer Absatz. Alles andere bleibt normaler Text.
// Fremde Links bekommen rel="ugc nofollow" (nutzergenerierte Inhalte).
// ─────────────────────────────────────────────────────────────────────────────

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

function inline(text, keyBase) {
  return String(text).split(INLINE).filter(Boolean).map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (m) return <a key={key} href={m[2]} target="_blank" rel="ugc nofollow noopener noreferrer">{m[1]}</a>;
    return part;
  });
}

export const slugifyHeading = (s, i) => `${String(s).toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'abschnitt'}-${i}`;

/** Zerlegt den Text in Blöcke (auch für das Inhaltsverzeichnis nutzbar). */
export function parseBlocks(raw) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let para = [];
  const flush = () => { if (para.length) { blocks.push({ t: 'p', lines: para }); para = []; } };
  for (const line of lines) {
    const l = line.trimEnd();
    let m;
    if (!l.trim()) { flush(); continue; }
    if ((m = l.match(/^###\s+(.+)/))) { flush(); blocks.push({ t: 'h3', text: m[1] }); continue; }
    if ((m = l.match(/^##\s+(.+)/))) { flush(); blocks.push({ t: 'h2', text: m[1] }); continue; }
    if ((m = l.match(/^\s*[-*•]\s+(.+)/))) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.t === 'ul') last.items.push(m[1]); else blocks.push({ t: 'ul', items: [m[1]] });
      continue;
    }
    if ((m = l.match(/^\s*\d+[.)]\s+(.+)/))) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.t === 'ol') last.items.push(m[1]); else blocks.push({ t: 'ol', items: [m[1]] });
      continue;
    }
    if ((m = l.match(/^>\s?(.*)/))) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.t === 'quote') last.lines.push(m[1]); else blocks.push({ t: 'quote', lines: [m[1]] });
      continue;
    }
    para.push(l);
  }
  flush();
  let h = 0;
  return blocks.map(b => (b.t === 'h2' ? { ...b, id: slugifyHeading(b.text, ++h) } : b));
}

export default function CreatorRichText({ text, blocks: given }) {
  const blocks = given ?? parseBlocks(text);
  if (!blocks.length) return null;
  return (
    <div className="crt">
      <style>{CSS}</style>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        if (b.t === 'h2') return <h2 key={k} id={b.id}>{inline(b.text, k)}</h2>;
        if (b.t === 'h3') return <h3 key={k}>{inline(b.text, k)}</h3>;
        if (b.t === 'ul') return <ul key={k}>{b.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}</ul>;
        if (b.t === 'ol') return <ol key={k}>{b.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}</ol>;
        if (b.t === 'quote') return <blockquote key={k}>{b.lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l, `${k}-${j}`)}</span>)}</blockquote>;
        return <p key={k}>{b.lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l, `${k}-${j}`)}</span>)}</p>;
      })}
    </div>
  );
}

const CSS = `
.crt{color:#1E293B;font-size:17px;line-height:1.85}
.crt p{margin:0 0 20px}
.crt h2{margin:40px 0 14px;font:800 clamp(22px,2.6vw,27px)/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.02em;scroll-margin-top:96px}
.crt h3{margin:28px 0 10px;font:700 19px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.crt ul,.crt ol{margin:0 0 22px;padding-left:22px}
.crt ul{list-style:disc}
.crt ol{list-style:decimal}
.crt li{margin:0 0 8px;padding-left:4px}
.crt ul li::marker{color:#7C3AED}
.crt ol li::marker{color:#7C3AED;font-weight:700}
.crt blockquote{margin:6px 0 24px;padding:16px 20px;border-left:4px solid #7C3AED;border-radius:0 14px 14px 0;background:#FAF5FF;color:#3B0764;font-weight:500}
.crt strong{color:#0F172A}
.crt a{color:#0284C7;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.crt > :first-child{margin-top:0}
@media (max-width:640px){.crt{font-size:16px;line-height:1.8}}
`;
