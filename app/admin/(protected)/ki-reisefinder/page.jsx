import KiFinderAdminClient from '@/components/admin/KiFinder/KiFinderAdminClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'KI-Reisefinder | ApeAround Admin' };

export default function AdminKiReisefinderPage() {
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#0F172A' }}>KI-Reisefinder</h1>
        <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#64748B', lineHeight: 1.6 }}>
          Schalter, Monatslimit und neue Reiseziel-Ideen. Ist die KI aus, gestört oder das Limit erreicht, läuft automatisch der bisherige Reisefinder.
        </p>
      </div>
      <KiFinderAdminClient />
    </div>
  );
}
