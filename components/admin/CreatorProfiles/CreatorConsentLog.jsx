import { listConsents } from '@/lib/creator-consent-server';
import { CONSENTS } from '@/lib/creator-consent';

// Admin: gespeicherte Bestätigungen eines Creators (Bildrechte, Partnerlinks) – Nachweis.
const fmt = iso => new Date(iso).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const device = ua => {
  const u = String(ua ?? '');
  const os = /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'unbekannt';
  const br = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : '';
  return [os, br].filter(Boolean).join(' · ');
};

export default async function CreatorConsentLog({ profileId }) {
  const rows = await listConsents(profileId);
  return (
    <section style={{ marginTop: '28px', background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', padding: '20px 22px' }}>
      <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>🔐 Nachweis: Bildrechte & Partnerlinks</h3>
      <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#64748B' }}>
        Jede Bestätigung des Creators mit Zeitpunkt, Wortlaut, IP-Adresse und Gerät. Einträge werden nie überschrieben.
      </p>
      {rows === null ? (
        <p style={{ margin: 0, fontSize: '13px', color: '#B45309', fontWeight: 600 }}>Noch nicht eingerichtet: Bitte supabase/creator-bildrechte.sql in Supabase ausführen.</p>
      ) : rows.length === 0 ? (
        <p style={{ margin: 0, fontSize: '13px', color: '#B91C1C', fontWeight: 600 }}>Noch keine Bestätigung – Bilder und eigene Partnerlinks sind erst nach dem jeweiligen Häkchen möglich.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {rows.map(r => (
            <details key={r.id} style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '10px 14px', background: '#F8FAFC' }}>
              <summary style={{ cursor: 'pointer', fontSize: '13.5px', color: '#0F172A', fontWeight: 600 }}>
                ✅ {CONSENTS[r.kind]?.label ?? r.kind} · {fmt(r.accepted_at)} Uhr · {r.context === 'beitrag' ? 'bei einem Beitrag' : 'im Profil'} · Version {r.version}
              </summary>
              <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px', margin: '10px 0 0', fontSize: '12.5px', color: '#334155' }}>
                <dt style={{ color: '#64748B' }}>IP-Adresse</dt><dd style={{ margin: 0 }}>{r.ip || '–'}</dd>
                <dt style={{ color: '#64748B' }}>Gerät</dt><dd style={{ margin: 0 }}>{device(r.user_agent)}</dd>
                <dt style={{ color: '#64748B' }}>Browser-Kennung</dt><dd style={{ margin: 0, wordBreak: 'break-all' }}>{r.user_agent || '–'}</dd>
                <dt style={{ color: '#64748B' }}>Wortlaut</dt><dd style={{ margin: 0, lineHeight: 1.55 }}>{r.text}</dd>
              </dl>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
