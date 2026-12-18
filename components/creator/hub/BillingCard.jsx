'use client';

// Auszahlungsdaten (für Gutschriften) und Liste der Gutschriften im Creator-Bereich.

import { useEffect, useState } from 'react';
import { Landmark, FileText, Download, Loader2, CheckCircle2, ShieldCheck, PencilLine } from 'lucide-react';
import { VAT_STATUS, validateBilling, formatIban, maskIban, billingComplete } from '@/lib/creator-billing';

const EMPTY = { full_name: '', street: '', zip: '', city: '', vat_status: '', tax_number: '', vat_id: '', account_holder: '', iban: '' };
const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));
const day = d => new Date(d).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });

function Field({ id, label, hint, children }) {
  return (
    <div className="bc-field">
      <label htmlFor={id} className="bc-label">{label}</label>
      {children}
      {hint && <p className="bc-hint">{hint}</p>}
    </div>
  );
}

export default function BillingCard({ token, onBillingChange, reloadKey = 0 }) {
  const [loading, setLoading] = useState(true);
  const [billing, setBilling] = useState(null);
  const [notes, setNotes] = useState([]);
  const [missing, setMissing] = useState(false);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const res = await fetch(`/api/creator-hub/${token}/billing`, { cache: 'no-store' });
        const data = await res.json();
        if (off) return;
        setBilling(data.billing ?? null); setNotes(data.creditNotes ?? []); setMissing(!!data.missing);
        setEdit(!data.billing);
        setForm({ ...EMPTY, ...(data.billing ?? {}), iban: data.billing?.iban ? formatIban(data.billing.iban) : '' });
        onBillingChange?.(billingComplete(data.billing));
      } catch { /* leer lassen */ } finally { if (!off) setLoading(false); }
    })();
    return () => { off = true; };
  }, [token, reloadKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function save(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const v = validateBilling(form);
    if (v.error) { setMsg({ type: 'err', text: v.error }); return; }
    setBusy(true);
    try {
      const res = await fetch(`/api/creator-hub/${token}/billing`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler beim Speichern.');
      setBilling(data.billing); setEdit(false);
      setMsg({ type: 'ok', text: 'Gespeichert. Deine nächste Gutschrift wird mit diesen Angaben erstellt.' });
      onBillingChange?.(true);
    } catch (err) { setMsg({ type: 'err', text: err.message }); } finally { setBusy(false); }
  }

  if (loading) return <section className="ch-card ch-pad"><p className="ch-muted">Wird geladen …</p></section>;
  if (missing) return null;

  return (
    <>
      <style>{CSS}</style>
      <section className="ch-card ch-pad bc" id="auszahlungsdaten" aria-labelledby="bc-h">
        <div className="bc-head">
          <span className="bc-ic" aria-hidden="true"><Landmark size={20} /></span>
          <div className="bc-stack">
            <h2 id="bc-h" className="ch-h2">Auszahlungsdaten</h2>
            <p className="ch-muted">Wir rechnen per Gutschrift ab – du musst uns keine Rechnung schreiben. Dafür brauchen wir einmal deine Anschrift, Steuernummer und Bankverbindung.</p>
          </div>
        </div>

        {!edit && billing ? (
          <div className="bc-view">
            <dl className="bc-dl">
              <div><dt>Name / Firma</dt><dd>{billing.full_name}</dd></div>
              <div><dt>Anschrift</dt><dd>{billing.street}, {billing.zip} {billing.city}</dd></div>
              <div><dt>Umsatzsteuer</dt><dd>{VAT_STATUS[billing.vat_status]?.short}</dd></div>
              <div><dt>{billing.tax_number ? 'Steuernummer' : 'USt-IdNr.'}</dt><dd>{billing.tax_number || billing.vat_id}</dd></div>
              <div><dt>Konto</dt><dd>{billing.account_holder} · {maskIban(billing.iban)}</dd></div>
            </dl>
            {msg.text && <p className={msg.type === 'err' ? 'ch-err' : 'bc-ok'} role="status"><CheckCircle2 size={16} aria-hidden="true" />{msg.text}</p>}
            <button type="button" className="ch-btn ch-btn-ghost" onClick={() => { setEdit(true); setMsg({ type: '', text: '' }); }}><PencilLine size={16} aria-hidden="true" />Ändern</button>
          </div>
        ) : (
          <form className="bc-form" onSubmit={save} noValidate>
            <div className="bc-grid">
              <Field id="bc-name" label="Vor- und Nachname oder Firma"><input id="bc-name" className="ch-input bc-in" autoComplete="name" value={form.full_name} onChange={e => set('full_name', e.target.value)} /></Field>
              <Field id="bc-street" label="Straße und Hausnummer"><input id="bc-street" className="ch-input bc-in" autoComplete="street-address" value={form.street} onChange={e => set('street', e.target.value)} /></Field>
              <div className="bc-row">
                <Field id="bc-zip" label="PLZ"><input id="bc-zip" className="ch-input bc-in" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={form.zip} onChange={e => set('zip', e.target.value.replace(/\D/g, ''))} /></Field>
                <Field id="bc-city" label="Ort"><input id="bc-city" className="ch-input bc-in" autoComplete="address-level2" value={form.city} onChange={e => set('city', e.target.value)} /></Field>
              </div>
            </div>

            <fieldset className="bc-set">
              <legend className="bc-label">Umsatzsteuer</legend>
              <div className="bc-radios">
                {Object.entries(VAT_STATUS).map(([id, v]) => (
                  <label key={id} className={`bc-radio${form.vat_status === id ? ' is-on' : ''}`}>
                    <input type="radio" name="bc-vat" value={id} checked={form.vat_status === id} onChange={() => set('vat_status', id)} />
                    <span><b>{v.label}</b><small>{v.hint}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="bc-row">
              <Field id="bc-tax" label="Steuernummer" hint="Vom Finanzamt, z. B. 123/456/78901"><input id="bc-tax" className="ch-input bc-in" inputMode="numeric" value={form.tax_number ?? ''} onChange={e => set('tax_number', e.target.value)} /></Field>
              <Field id="bc-vat" label="USt-IdNr. (falls vorhanden)" hint="z. B. DE123456789"><input id="bc-vat" className="ch-input bc-in" autoCapitalize="characters" value={form.vat_id ?? ''} onChange={e => set('vat_id', e.target.value)} /></Field>
            </div>

            <div className="bc-grid">
              <Field id="bc-holder" label="Kontoinhaber"><input id="bc-holder" className="ch-input bc-in" autoComplete="name" value={form.account_holder} onChange={e => set('account_holder', e.target.value)} /></Field>
              <Field id="bc-iban" label="IBAN"><input id="bc-iban" className="ch-input bc-in bc-mono" autoCapitalize="characters" autoCorrect="off" spellCheck={false} inputMode="text" placeholder="DE00 0000 0000 0000 0000 00" value={form.iban} onChange={e => set('iban', formatIban(e.target.value))} /></Field>
            </div>

            <p className="ch-note"><ShieldCheck size={16} aria-hidden="true" />Deine Angaben sind nur für dich und ApeAround sichtbar und werden ausschließlich für Auszahlungen und Gutschriften verwendet.</p>
            {msg.text && <p className={msg.type === 'err' ? 'ch-err' : 'bc-ok'} role={msg.type === 'err' ? 'alert' : 'status'}>{msg.text}</p>}
            <div className="bc-actions">
              <button type="submit" className="ch-btn ch-btn-dark" disabled={busy}>{busy ? <><Loader2 size={16} className="bc-spin" aria-hidden="true" />Wird gespeichert…</> : 'Speichern'}</button>
              {billing && <button type="button" className="ch-btn ch-btn-ghost" onClick={() => { setEdit(false); setForm({ ...EMPTY, ...billing, iban: formatIban(billing.iban) }); setMsg({ type: '', text: '' }); }}>Abbrechen</button>}
            </div>
          </form>
        )}
      </section>

      <section className="ch-card ch-pad bc" aria-labelledby="bc-n">
        <div className="bc-head">
          <span className="bc-ic" aria-hidden="true"><FileText size={20} /></span>
          <div className="bc-stack">
            <h2 id="bc-n" className="ch-h2">Gutschriften</h2>
            <p className="ch-muted">Nach jeder Überweisung bekommst du automatisch eine Gutschrift als PDF per E-Mail. Hier findest du alle noch einmal.</p>
          </div>
        </div>
        {notes.length === 0 ? <p className="bc-empty">Noch keine Gutschriften. Die erste entsteht mit deiner ersten Auszahlung.</p> : (
          <ul className="bc-list">
            {notes.map(n => (
              <li key={n.id}>
                <a href={`/api/creator-hub/${token}/credit-notes/${n.id}`} target="_blank" rel="noopener noreferrer" className="bc-note">
                  <FileText size={18} aria-hidden="true" />
                  <span className="bc-note-txt"><b>{n.number}</b><small>{day(n.issued_at)}</small></span>
                  <span className="bc-note-amt">{eur(n.gross)}</span>
                  <Download size={17} aria-hidden="true" className="bc-dl-ic" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

const CSS = `
.bc{display:flex;flex-direction:column;gap:18px;scroll-margin-top:90px}
.bc-head{display:flex;gap:14px;align-items:flex-start}
.bc-ic{flex-shrink:0;display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#E0F2FE;color:#0369A1}
.bc-stack{display:flex;flex-direction:column;gap:6px;min-width:0}
.bc-form{display:flex;flex-direction:column;gap:16px}
.bc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.bc-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.bc-grid .bc-row{grid-template-columns:110px minmax(0,1fr)}
.bc-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.bc-label{color:#0F172A;font-size:13.5px;font-weight:700;padding:0}
.bc-in{width:100%;box-sizing:border-box;font-size:16px!important}
.bc-mono{font-family:ui-monospace,Menlo,monospace;letter-spacing:.02em}
.bc-hint{margin:0;color:#94A3B8;font-size:12.5px}
.bc-set{margin:0;padding:0;border:0;min-width:0}
.bc-set legend{margin-bottom:8px}
.bc-radios{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.bc-radio{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;border:1.5px solid #E2E8F0;background:#fff;cursor:pointer}
.bc-radio.is-on{border-color:#0EA5E9;background:#F0F9FF;box-shadow:0 0 0 3px rgba(14,165,233,.12)}
.bc-radio input{margin-top:3px;width:18px;height:18px;accent-color:#0369A1;flex-shrink:0}
.bc-radio span{display:flex;flex-direction:column;gap:3px;min-width:0}
.bc-radio b{color:#0F172A;font-size:14.5px}
.bc-radio small{color:#64748B;font-size:12.5px;line-height:1.45}
.bc-actions{display:flex;gap:10px;flex-wrap:wrap}
.bc-actions .ch-btn{display:inline-flex;align-items:center;gap:8px}
.bc-spin{animation:bcspin 1s linear infinite}
@keyframes bcspin{to{transform:rotate(360deg)}}
.bc-ok{display:flex;align-items:center;gap:8px;margin:0;padding:10px 12px;border-radius:10px;background:#ECFDF5;color:#065F46;font-size:14px}
.bc-view{display:flex;flex-direction:column;gap:14px;align-items:flex-start}
.bc-view .ch-btn{display:inline-flex;align-items:center;gap:8px}
.bc-dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0;width:100%}
.bc-dl div{padding:10px 12px;border-radius:12px;background:#F8FAFC;border:1px solid #EEF2F7;min-width:0}
.bc-dl dt{color:#64748B;font-size:12px;font-weight:600}
.bc-dl dd{margin:3px 0 0;color:#0F172A;font-size:14.5px;font-weight:600;overflow-wrap:anywhere}
.bc-empty{margin:0;padding:16px;border-radius:12px;background:#F8FAFC;color:#64748B;font-size:14px}
.bc-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.bc-note{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;border:1px solid #E2E8F0;background:#fff;color:#0F172A;text-decoration:none;min-height:52px}
.bc-note:hover{border-color:#0EA5E9}
.bc-note > svg:first-child{color:#0369A1;flex-shrink:0}
.bc-note-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.bc-note-txt b{font-size:14.5px}
.bc-note-txt small{color:#64748B;font-size:12.5px}
.bc-note-amt{font-weight:700;font-size:14.5px;white-space:nowrap}
.bc-dl-ic{color:#64748B;flex-shrink:0}
@media (max-width:640px){
  .bc-grid,.bc-radios,.bc-dl{grid-template-columns:minmax(0,1fr)}
  .bc-row{grid-template-columns:minmax(0,1fr)}
  .bc-grid .bc-row{grid-template-columns:100px minmax(0,1fr)}
  .bc-actions .ch-btn{flex:1;justify-content:center}
}
`;
