import { AlertTriangle, ShieldAlert } from 'lucide-react';

// Hinweiskasten mit Link zu den Reise- und Sicherheitshinweisen des Auswärtigen Amts.
// Daten aus lib/travel/safety-pages.js.
export default function AASafetyBox({ note, style }) {
  if (!note) return null;
  const warn = note.level === 'warnung';
  const c = warn
    ? { bg: '#FEF2F2', border: '#FCA5A5', text: '#7F1D1D', icon: '#DC2626', link: '#B91C1C' }
    : { bg: '#FFFBEB', border: '#FDE68A', text: '#78350F', icon: '#D97706', link: '#92400E' };
  const Icon = warn ? ShieldAlert : AlertTriangle;
  return (
    <div role="note" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '14px 16px', borderRadius: '14px', background: c.bg, border: `1.5px solid ${c.border}`, marginBottom: '24px', ...style }}>
      <Icon size={20} strokeWidth={2} color={c.icon} style={{ flexShrink: 0, marginTop: '1px' }} />
      <div style={{ minWidth: 0, fontSize: '14px', lineHeight: 1.6, color: c.text, overflowWrap: 'anywhere' }}>
        <strong>{warn ? 'Reisewarnung: ' : 'Reisehinweis: '}</strong>{note.text}{' '}
        <a href={note.url} target="_blank" rel="noopener noreferrer" style={{ color: c.link, fontWeight: 700, textDecoration: 'underline' }}>
          Aktuelle Hinweise des Auswärtigen Amts
        </a>{' '}
        <span style={{ opacity: 0.8 }}>(Stand: {note.asOf})</span>
      </div>
    </div>
  );
}
