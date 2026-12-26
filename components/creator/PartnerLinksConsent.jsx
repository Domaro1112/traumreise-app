'use client';

// Pflicht-Häkchen „Partnerlinks“: Der Creator bestätigt, dass seine Partnerprogramme
// die Veröffentlichung auf apearound.de erlauben. Gespeichert wird die Bestätigung mit
// Zeitpunkt, Wortlaut, IP-Adresse und Gerät (creator_consents) – Nachweis für ApeAround.

import { useState } from 'react';
import { PARTNER_LINKS_TEXT } from '@/lib/creator-consent';

const fmt = iso => {
  try {
    return new Date(iso).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr';
  } catch { return ''; }
};

export default function PartnerLinksConsent({ token, acceptedAt, onAccepted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function accept(checked) {
    if (!checked || busy) return;
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/creator-onboarding/${token}/consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'partner_links', accepted: true, context: 'beitrag' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Die Bestätigung konnte nicht gespeichert werden.');
      onAccepted?.(data.acceptedAt);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  if (acceptedAt) {
    return (
      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#ECFDF5', border: '1.5px solid #6EE7B7', borderRadius: '12px', padding: '12px 14px', fontSize: '13px', color: '#065F46', lineHeight: 1.55, marginBottom: '14px' }}>
        <span aria-hidden="true" style={{ fontSize: '16px', lineHeight: 1.2 }}>✅</span>
        <span><b>Partnerlinks bestätigt</b> am {fmt(acceptedAt)}. Du kannst eigene Partnerlinks eintragen.</span>
      </div>
    );
  }

  return (
    <div style={{ background: '#FFF7ED', border: '2px solid #FDBA74', borderRadius: '14px', padding: '14px 16px', marginBottom: '14px' }}>
      <label style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', cursor: busy ? 'wait' : 'pointer' }}>
        <input
          type="checkbox"
          checked={false}
          disabled={busy}
          onChange={e => accept(e.target.checked)}
          style={{ width: '22px', height: '22px', marginTop: '2px', flexShrink: 0, accentColor: '#EA580C', cursor: 'inherit' }}
        />
        <span style={{ fontSize: '13.5px', color: '#7C2D12', lineHeight: 1.6 }}>
          <b style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>🔗 Partnerlinks bestätigen (Pflicht vor dem ersten Partnerlink)</b>
          {PARTNER_LINKS_TEXT}
        </span>
      </label>
      {busy && <p style={{ margin: '8px 0 0 34px', fontSize: '12.5px', color: '#9A3412' }}>Wird gespeichert …</p>}
      {error && <p role="alert" style={{ margin: '8px 0 0 34px', fontSize: '13px', color: '#B91C1C', fontWeight: 700 }}>{error}</p>}
      <p style={{ margin: '8px 0 0 34px', fontSize: '11.5px', color: '#9A3412' }}>Deine Bestätigung wird mit Datum und Uhrzeit gespeichert.</p>
    </div>
  );
}
