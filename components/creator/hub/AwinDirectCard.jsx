'use client';

import { useState } from 'react';
import { BadgeCheck, KeyRound } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Creator-Bereich: eigene Awin-ID für Partner mit Direktabrechnung (z. B. CHECK24).
// Diese Partner erlauben nicht, dass ApeAround Provisionen weitergibt. Der Creator
// meldet sich selbst bei Awin und beim Partner an – dann laufen Klicks über seine
// Beiträge und Links mit seiner ID, und der Partner zahlt direkt an ihn.
// ─────────────────────────────────────────────────────────────────────────────

export default function AwinDirectCard({ token, programs = [], initialId = '', initialDirect = [] }) {
  const [id, setId] = useState(initialId ?? '');
  const [direct, setDirect] = useState(initialDirect ?? []);
  const [saved, setSaved] = useState({ id: initialId ?? '', direct: initialDirect ?? [] });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  if (!programs.length) return null;
  const dirty = id.trim() !== (saved.id ?? '') || [...direct].sort().join() !== [...saved.direct].sort().join();
  const idOk = !id.trim() || /^\d{4,10}$/.test(id.trim());

  async function save() {
    if (!idOk) { setMsg({ ok: false, text: 'Die Awin-Publisher-ID besteht nur aus Ziffern, z. B. 1234567.' }); return; }
    setBusy(true); setMsg(null);
    try {
      const res = await fetch(`/api/creator-hub/${token}/awin`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ awin_publisher_id: id.trim(), direct_programs: direct }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Konnte nicht gespeichert werden.');
      setSaved({ id: data.awin_publisher_id ?? '', direct: data.direct_programs ?? [] });
      setId(data.awin_publisher_id ?? '');
      setDirect(data.direct_programs ?? []);
      setMsg({ ok: true, text: 'Gespeichert.' });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  const labels = programs.map(p => p.label);
  const names = labels.length > 1 ? `${labels.slice(0, -1).join(', ')} und ${labels[labels.length - 1]}` : labels[0];
  const many = labels.length > 1;
  return (
    <section id="awin-direkt" className="ch-card ch-pad ch-stack" style={{ gap: 14, scrollMarginTop: 80 }}>
      <div className="ch-row" style={{ gap: 10 }}>
        <KeyRound size={20} aria-hidden="true" style={{ color: '#0369A1' }} />
        <h2 className="ch-h2">Eigene Awin-ID für {names}</h2>
      </div>
      <p className="ch-muted" style={{ margin: 0, lineHeight: 1.6 }}>
        {names} {many ? 'erlauben' : 'erlaubt'} nicht, dass ApeAround Provisionen weitergibt. Du kannst aber direkt verdienen:
        Melde dich selbst bei Awin an und bewirb dich dort bei {names}. Sobald du angenommen bist, trägst du hier
        deine Awin-Publisher-ID ein. Klicks über deine Beiträge und deine Empfehlungslinks laufen dann mit deiner ID –
        die Provision zahlt {many ? "der jeweilige Partner" : names} direkt an dich, du siehst sie in deinem Awin-Konto.
      </p>
      <ol className="ch-steps" style={{ margin: 0 }}>
        <li>Bei <a href="https://www.awin.com/de/publisher" target="_blank" rel="noopener" style={{ color: '#0369A1', fontWeight: 600 }}>Awin als Publisher anmelden</a> und deine ApeAround-Creator-Seite als Werbefläche angeben.</li>
        <li>Im Awin-Verzeichnis bei {names} bewerben und die Zusage abwarten.</li>
        <li>Deine Publisher-ID (oben rechts in Awin) hier eintragen und die Freischaltung bestätigen.</li>
      </ol>
      <label className="ch-stack" style={{ gap: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>Deine Awin-Publisher-ID</span>
        <input
          type="text" inputMode="numeric" autoComplete="off" value={id} maxLength={10}
          onChange={e => setId(e.target.value.replace(/[^\d]/g, ''))}
          placeholder="z. B. 1234567"
          style={{ minHeight: 48, padding: '0 14px', borderRadius: 12, border: `1.5px solid ${idOk ? '#CBD5E1' : '#DC2626'}`, fontSize: 16, maxWidth: 260 }}
        />
      </label>
      {programs.map(p => (
        <label key={p.key} className="ch-row" style={{ gap: 10, alignItems: 'flex-start', minHeight: 44, opacity: id.trim() ? 1 : 0.55 }}>
          <input
            type="checkbox" disabled={!id.trim()} checked={direct.includes(p.key)}
            onChange={e => setDirect(d => e.target.checked ? [...d, p.key] : d.filter(k => k !== p.key))}
            style={{ width: 20, height: 20, marginTop: 2, flexShrink: 0 }}
          />
          <span style={{ fontSize: 14, lineHeight: 1.55, color: '#334155' }}>Ich bin bei Awin für <strong>{p.label}</strong> freigeschaltet.</span>
        </label>
      ))}
      <div className="ch-row" style={{ gap: 12, flexWrap: 'wrap' }}>
        <button type="button" className="ch-btn ch-btn-sky" onClick={save} disabled={busy || !dirty}>{busy ? 'Speichert…' : 'Speichern'}</button>
        {saved.id && saved.direct.length > 0 && (
          <span className="ch-row" style={{ gap: 6, color: '#047857', fontSize: 13, fontWeight: 600 }}><BadgeCheck size={16} aria-hidden="true" />Aktiv: Klicks laufen mit deiner ID</span>
        )}
        {msg && <span role="status" style={{ fontSize: 13, color: msg.ok ? '#047857' : '#B91C1C' }}>{msg.text}</span>}
      </div>
      <p className="ch-hint" style={{ margin: 0 }}>
        Wichtig: Hake einen Partner erst an, wenn er dich bei Awin angenommen hat. Sonst bekommt für diese Klicks niemand eine Provision.
      </p>
    </section>
  );
}
