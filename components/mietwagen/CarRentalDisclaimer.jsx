import { Info } from 'lucide-react';

// Hinweis auf der Mietwagen-Seite: Tipps sind Hilfestellung, die Entscheidung trifft der Nutzer.
export default function CarRentalDisclaimer() {
  return (
    <section style={{ background: '#F8FAFC', padding: '0 0 64px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 40px)' }}>
        <aside
          aria-label="Hinweis zu den Angaben"
          style={{
            display: 'flex', gap: '12px', alignItems: 'flex-start',
            padding: '16px 18px',
            background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px',
            fontSize: '14px', lineHeight: 1.6, color: '#475569',
          }}
        >
          <Info size={18} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px', color: '#64748B' }} />
          <p style={{ margin: 0 }}>
            <strong style={{ color: '#0F172A' }}>Hinweis:</strong>{' '}
            Unsere Tipps, Reiseziel-Vorschläge und Erklärungen sind eine unverbindliche Hilfestellung und ersetzen
            keine Beratung. Preise, Versicherungsschutz, Selbstbeteiligung, Kaution, Tankregelung und alle weiteren
            Mietbedingungen legt allein der jeweilige Vermieter fest. Lies sie vor der Buchung bei CHECK24 bzw.
            beim Anbieter genau durch. Welches Angebot am besten zu dir passt, entscheidest du selbst. Alle Angaben
            ohne Gewähr. Den Mietvertrag schließt du direkt mit dem Anbieter ab.
          </p>
        </aside>
      </div>
    </section>
  );
}
