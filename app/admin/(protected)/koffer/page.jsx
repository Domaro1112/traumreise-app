import { Briefcase } from 'lucide-react';
import LuggageAdminClient from '@/components/admin/Luggage/LuggageAdminClient';
import { listAllLuggageProducts } from '@/repositories/luggage-products';

export const metadata = { title: 'Koffer & Gepäck | ApeAround Admin' };
export const dynamic = 'force-dynamic';

export default async function AdminLuggagePage() {
  let products = [];
  let missingTable = false;
  try {
    products = await listAllLuggageProducts();
  } catch {
    missingTable = true; // supabase/koffer-gepaeck.sql noch nicht ausgeführt
  }
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <Briefcase size={16} strokeWidth={2} color="#0EA5E9" />
          <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: '#0EA5E9' }}>Amazon-Produkte</span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)', fontSize: 'clamp(18px, 2.5vw, 24px)', fontWeight: 800, color: '#0F172A', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Koffer &amp; Gepäck
        </h2>
        <p style={{ fontSize: '14px', color: '#64748B', margin: 0, lineHeight: 1.6 }}>
          Produkte für die Seite <a href="/koffer-gepaeck" target="_blank" rel="noopener" style={{ color: '#0284C7' }}>/koffer-gepaeck</a>. Bereiche ohne sichtbare Produkte werden auf der Seite ausgeblendet. Dein Amazon-Partner-Tag wird beim Klick automatisch angehängt (Monetarisierung → Amazon).
        </p>
      </div>
      {missingTable && (
        <div style={{ padding: '14px 18px', borderRadius: '12px', background: '#FFFBEB', border: '1px solid #FDE68A', color: '#92400E', fontSize: '13.5px', marginBottom: '18px' }}>
          Die Tabelle fehlt noch. Bitte einmal <strong>supabase/koffer-gepaeck.sql</strong> im SQL Editor von Supabase ausführen und die Seite neu laden.
        </div>
      )}
      <LuggageAdminClient initialProducts={products} />
    </div>
  );
}
