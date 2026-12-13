import { Info } from 'lucide-react';

// Hinweis unter Blogartikeln und Reisezielen: Angaben ohne Gewähr, Leser prüft selbst.
function formatStand(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' });
}

export default function ArticleDisclaimer({ lastUpdated, date }) {
  const stand = formatStand(lastUpdated || date);
  return (
    <aside
      aria-label="Hinweis zu den Angaben"
      style={{
        display: 'flex', gap: '12px', alignItems: 'flex-start',
        margin: '8px 0 40px', padding: '16px 18px',
        background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '14px',
        fontSize: '14px', lineHeight: 1.6, color: '#475569',
      }}
    >
      <Info size={18} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
      <p style={{ margin: 0 }}>
        <strong style={{ color: '#0F172A' }}>Hinweis:</strong>{' '}
        Wir recherchieren unsere Inhalte sorgfältig. Preise, Öffnungszeiten, Einreise- und Sicherheitsbestimmungen
        können sich aber ändern. Alle Angaben ohne Gewähr{stand ? `, Stand: ${stand}` : ''}. Prüfe vor deiner Reise die
        aktuellen{' '}
        <a href="https://www.auswaertiges-amt.de/de/reiseundsicherheit" target="_blank" rel="noopener noreferrer" style={{ color: '#0369A1', fontWeight: 600 }}>
          Reise- und Sicherheitshinweise des Auswärtigen Amtes
        </a>{' '}
        und die Angaben der Anbieter. Für deine Reiseentscheidung bist du selbst verantwortlich.
      </p>
    </aside>
  );
}
