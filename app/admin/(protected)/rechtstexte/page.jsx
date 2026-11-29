import LegalPagesClient from '@/components/admin/legal/LegalPagesClient';
import { LEGAL_PAGES } from '@/lib/legal-pages';
import { LEGAL_DEFAULTS } from '@/lib/legal-defaults';
import { LEGAL } from '@/lib/legal-config';
import { listLegalPagesAdmin } from '@/repositories/legal-pages';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Rechtstexte | ApeAround Admin' };

export default async function AdminRechtstextePage() {
  let items;
  let loadError = false;
  try {
    items = await listLegalPagesAdmin();
  } catch {
    loadError = true;
    items = LEGAL_PAGES.map(p => ({ ...p, content: LEGAL_DEFAULTS[p.slug] ?? '', defaultContent: LEGAL_DEFAULTS[p.slug] ?? '', defaultTitle: p.title, stand: '', custom: false, updatedAt: null }));
  }
  return (
    <div>
      <div style={{ marginBottom: '22px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)', fontSize: 'clamp(18px, 2.5vw, 24px)', fontWeight: 800, color: '#0F172A', margin: '0 0 6px' }}>
          Rechtstexte
        </h2>
        <p style={{ fontSize: '14px', color: '#64748B', margin: 0, lineHeight: 1.6, maxWidth: '820px' }}>
          Impressum, Datenschutzerklärung, Nutzungsbedingungen und Affiliate-Hinweis bearbeiten. Änderungen sind nach dem Speichern
          innerhalb einer Minute auf der Website sichtbar.
        </p>
      </div>
      <LegalPagesClient items={items} loadError={loadError} legal={LEGAL} />
    </div>
  );
}
