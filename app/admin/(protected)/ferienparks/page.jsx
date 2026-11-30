import { TreePine } from 'lucide-react';
import FerienparksAdminClient from '@/components/admin/Ferienparks/FerienparksAdminClient';
import { listAllHolidayParks } from '@/repositories/holiday-parks';

export const metadata = { title: 'Ferienparks | ApeAround Admin' };
export const dynamic = 'force-dynamic';

export default async function AdminFerienparksPage() {
  let parks = [];
  let missingTable = false;
  try {
    parks = await listAllHolidayParks();
  } catch {
    missingTable = true; // supabase/ferienparks.sql noch nicht ausgeführt
  }
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <TreePine size={16} strokeWidth={2} color="#0EA5E9" />
          <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: '#0EA5E9' }}>Park-Finder</span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)', fontSize: 'clamp(18px, 2.5vw, 24px)', fontWeight: 800, color: '#0F172A', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Ferienparks
        </h2>
        <p style={{ fontSize: '14px', color: '#64748B', margin: 0, lineHeight: 1.6 }}>
          Parks für die Seite <a href="/ferienparks" target="_blank" rel="noopener" style={{ color: '#0284C7' }}>/ferienparks</a> mit Karte, Park-Finder und Vergleich. Klicks auf „Zum Park“ laufen über den Anbieter und werden unter Affiliate-Klicks gezählt. Sobald ein Partnerprogramm freigeschaltet ist und die ID unter Monetarisierung steht, werden die Links automatisch zu Partnerlinks.
        </p>
      </div>
      {missingTable && (
        <div style={{ padding: '14px 18px', borderRadius: '12px', background: '#FFFBEB', border: '1px solid #FDE68A', color: '#92400E', fontSize: '13.5px', marginBottom: '18px', lineHeight: 1.55 }}>
          Die Tabelle fehlt noch. Bitte einmal <strong>supabase/ferienparks.sql</strong> im SQL Editor von Supabase ausführen und die Seite neu laden. Dabei werden auch 20 Startparks angelegt. Bis dahin zeigt die Seite diese Startparks bereits an.
        </div>
      )}
      <FerienparksAdminClient initialParks={parks} />
    </div>
  );
}
