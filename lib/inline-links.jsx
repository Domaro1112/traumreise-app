import Link from 'next/link';

// Interne Links im Fließtext: [Linktext](/interner/pfad)
// Nur interne Pfade (beginnen mit /) werden zu Links, alles andere bleibt Text.
const LINK_RE = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

const linkStyle = {
  color: '#0369A1',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  fontWeight: 600,
};

export function parseInlineLinks(text) {
  if (typeof text !== 'string' || !text.includes('](/')) return text;
  const nodes = [];
  let last = 0;
  let m;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    nodes.push(<Link key={m.index} href={m[2]} style={linkStyle}>{m[1]}</Link>);
    last = LINK_RE.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.length ? nodes : text;
}

// Für Meta-Beschreibungen und strukturierte Daten: nur der Linktext bleibt stehen
export function stripInlineLinks(text) {
  if (typeof text !== 'string') return text;
  return text.replace(LINK_RE, '$1');
}
