'use client';

// „Konto & Daten“ im Creator-Bereich: Löschung des Profils beantragen.
// Guthaben ab der Auszahlungsgrenze muss vorher angefordert werden; kleinere
// Beträge und noch nicht bestätigte Provisionen verfallen (Creator bestätigt das).

import { useState } from 'react';
import { Trash2, AlertTriangle, Loader2, Wallet } from 'lucide-react';

const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));

export default function DeleteProfileCard({ token, displayName, onGoPayouts }) {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  async function start() {
    setOpen(true); setErr(''); setLoading(true);
    try {
      const r = await fetch(`/api/creator-hub/${token}/deletion`, { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Fehler');
      setInfo(d);
    } catch {
      setErr('Der Stand konnte nicht geladen werden. Bitte lade die Seite neu.');
    } finally {
      setLoading(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const r = await fetch(`/api/creator-hub/${token}/deletion`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmName: name, reason, acceptLapse: accept }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Das hat leider nicht geklappt.');
      setDone(true);
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  const nameOk = name.trim().toLowerCase().replace(/\s+/g, ' ') === String(displayName || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const blocked = info?.mustPayoutFirst;
  const needAccept = info && info.lapses > 0;

  return (
    <section className="ch-card ch-pad dpc">
      <style>{CSS}</style>
      <div className="dpc-head">
        <span className="dpc-ic"><Trash2 size={20} aria-hidden="true" /></span>
        <div>
          <h2 className="ch-h2" style={{ margin: 0 }}>Konto & Daten</h2>
          <p className="ch-muted" style={{ margin: '2px 0 0' }}>Profil und Daten löschen lassen</p>
        </div>
      </div>

      {done ? (
        <div className="dpc-done" role="status">
          <p><b>Dein Löschantrag ist eingegangen.</b></p>
          <p>Dein Profil ist ab sofort offline. Wir löschen es innerhalb von 30 Tagen und schicken dir eine Bestätigung per E-Mail. Dieser Creator-Bereich ist ab jetzt gesperrt.</p>
        </div>
      ) : !open ? (
        <>
          <p className="dpc-text">Wenn du nicht mehr dabei sein möchtest, kannst du hier die Löschung deines Profils beantragen. Dein Profil geht dann sofort offline.</p>
          <button type="button" className="dpc-btn is-ghost" onClick={start}><Trash2 size={16} aria-hidden="true" />Profil löschen lassen</button>
        </>
      ) : loading ? (
        <p className="ch-muted dpc-load"><Loader2 size={16} className="dpc-spin" aria-hidden="true" />Wird geladen …</p>
      ) : (
        <form onSubmit={submit} className="dpc-form" noValidate>
          <div className="dpc-warn">
            <AlertTriangle size={18} aria-hidden="true" />
            <div>
              <p><b>Das wird gelöscht:</b> dein Profil, alle Beiträge, Videos, Fragen und Antworten, Bilder, deine Packliste und dein Reisestil.</p>
              <p><b>Das bleibt gesperrt erhalten:</b> Gutschriften und Abrechnungsdaten – dazu sind wir steuerlich bis zu 10 Jahre verpflichtet.</p>
            </div>
          </div>

          {blocked ? (
            <div className="dpc-block">
              <Wallet size={18} aria-hidden="true" />
              <div>
                <p>Du hast noch <b>{eur(info.available)}</b> auszahlbares Guthaben. Bitte fordere es zuerst an – danach kannst du die Löschung beantragen.</p>
                {onGoPayouts && <button type="button" className="dpc-btn" onClick={onGoPayouts}>Zur Auszahlung</button>}
              </div>
            </div>
          ) : (
            <>
              {info?.requested > 0 && <p className="dpc-info">Deine angeforderte Auszahlung von {eur(info.requested)} überweisen wir vor der Löschung.</p>}
              {needAccept && (
                <label className="dpc-check">
                  <input type="checkbox" checked={accept} onChange={e => setAccept(e.target.checked)} />
                  <span>Mir ist klar, dass {eur(info.lapses)} verfallen ({info.available > 0 ? `Guthaben unter der Auszahlungsgrenze von ${eur(info.minPayout)}` : ''}{info.available > 0 && info.pending > 0 ? ' und ' : ''}{info.pending > 0 ? 'noch nicht bestätigte Provisionen' : ''}).</span>
                </label>
              )}
              <label htmlFor="dpc-reason" className="dpc-label">Magst du uns sagen, warum? <span>(freiwillig)</span></label>
              <textarea id="dpc-reason" className="dpc-input" rows={3} maxLength={1000} value={reason} onChange={e => setReason(e.target.value)} placeholder="Hilft uns, besser zu werden." />
              <label htmlFor="dpc-name" className="dpc-label">Zur Bestätigung gib deinen Namen ein: <b>{displayName}</b></label>
              <input id="dpc-name" className="dpc-input" value={name} onChange={e => { setName(e.target.value); if (err) setErr(''); }} autoComplete="off" />
              {err && <p className="dpc-err" role="alert">{err}</p>}
              <div className="dpc-actions">
                <button type="button" className="dpc-btn is-ghost" onClick={() => { setOpen(false); setName(''); setAccept(false); setErr(''); }}>Abbrechen</button>
                <button type="submit" className="dpc-btn is-danger" disabled={busy || !nameOk || (needAccept && !accept)}>
                  {busy && <Loader2 size={16} className="dpc-spin" aria-hidden="true" />}Löschung verbindlich beantragen
                </button>
              </div>
            </>
          )}
          {blocked && err && <p className="dpc-err" role="alert">{err}</p>}
        </form>
      )}
    </section>
  );
}

const CSS = `
.dpc{display:flex;flex-direction:column;gap:14px}
.dpc-head{display:flex;align-items:center;gap:12px}
.dpc-ic{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#FEF2F2;color:#B91C1C;flex-shrink:0}
.dpc-text{margin:0;font-size:14.5px;color:#475569;line-height:1.6}
.dpc-load{display:flex;align-items:center;gap:8px}
.dpc-form{display:flex;flex-direction:column;gap:10px}
.dpc-warn,.dpc-block{display:flex;gap:12px;padding:14px 16px;border-radius:12px;font-size:14px;line-height:1.55}
.dpc-warn{background:#FFFBEB;color:#78350F;border:1px solid #FDE68A}
.dpc-block{background:#F0F9FF;color:#0C4A6E;border:1px solid #BAE6FD}
.dpc-warn svg,.dpc-block svg{flex-shrink:0;margin-top:2px}
.dpc-warn p,.dpc-block p{margin:0 0 6px}
.dpc-warn p:last-child{margin:0}
.dpc-info{margin:0;font-size:14px;color:#0369A1}
.dpc-check{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#334155;line-height:1.5;cursor:pointer}
.dpc-check input{width:20px;height:20px;margin-top:1px;flex-shrink:0;accent-color:#B91C1C}
.dpc-label{margin:6px 0 0;font-size:14px;font-weight:600;color:#0F172A}
.dpc-label span{color:#94A3B8;font-weight:500}
.dpc-input{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:12px;border:1.5px solid #CBD5E1;font:inherit;font-size:16px;color:#0F172A}
.dpc-input:focus{outline:0;border-color:#0EA5E9;box-shadow:0 0 0 4px rgba(14,165,233,.15)}
.dpc-err{margin:0;padding:10px 12px;border-radius:10px;background:#FEF2F2;color:#B91C1C;font-size:14px}
.dpc-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:4px}
.dpc-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:11px 16px;border-radius:12px;border:0;background:#0369A1;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.dpc-btn.is-ghost{background:#fff;color:#B91C1C;border:1.5px solid #FECACA;align-self:flex-start}
.dpc-actions .dpc-btn.is-ghost{color:#334155;border-color:#E2E8F0}
.dpc-btn.is-danger{background:#B91C1C}
.dpc-btn:disabled{opacity:.5;cursor:not-allowed}
.dpc-btn:focus-visible{outline:3px solid #38BDF8;outline-offset:2px}
.dpc-done{padding:14px 16px;border-radius:12px;background:#ECFDF5;color:#065F46;font-size:14.5px;line-height:1.6}
.dpc-done p{margin:0 0 6px}
.dpc-spin{animation:dpc-spin 1s linear infinite}
@keyframes dpc-spin{to{transform:rotate(360deg)}}
@media (max-width:560px){.dpc-actions{flex-direction:column-reverse}.dpc-actions .dpc-btn{width:100%}}
`;
