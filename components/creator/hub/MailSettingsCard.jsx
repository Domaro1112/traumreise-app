'use client';

// E-Mail-Einstellungen im Creator-Bereich: Creator-Rundmails an/aus und
// (freiwillig) den normalen ApeAround-Newsletter abonnieren – mit Double-Opt-in.

import { useEffect, useState } from 'react';
import { Mail, Megaphone, Newspaper, Loader2, CheckCircle2, Clock } from 'lucide-react';

export default function MailSettingsCard({ token }) {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    let off = false;
    fetch(`/api/creator-hub/${token}/mail-settings`, { cache: 'no-store' })
      .then(r => r.json()).then(d => { if (!off && !d.error) setS(d); })
      .catch(() => {});
    return () => { off = true; };
  }, [token]);

  async function post(action, extra = {}) {
    setBusy(action); setMsg({ type: '', text: '' });
    try {
      const res = await fetch(`/api/creator-hub/${token}/mail-settings`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...extra }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Das hat leider nicht geklappt.');
      setS(d);
      if (action === 'newsletter') {
        setMsg({ type: 'ok', text: d.newsletter === 'confirmed' ? 'Du bekommst den Newsletter bereits.' : 'Fast geschafft: Bitte bestätige die Anmeldung über den Link in der E-Mail, die wir dir gerade geschickt haben.' });
      } else {
        setMsg({ type: 'ok', text: d.programMails ? 'Creator-Rundmails sind eingeschaltet.' : 'Creator-Rundmails sind ausgeschaltet.' });
      }
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusy('');
    }
  }

  return (
    <section className="ch-card ch-pad msc">
      <style>{CSS}</style>
      <div className="msc-head">
        <span className="msc-ic"><Mail size={20} aria-hidden="true" /></span>
        <div>
          <h2 className="ch-h2" style={{ margin: 0 }}>E-Mails</h2>
          {s?.email && <p className="ch-muted" style={{ margin: '2px 0 0' }}>An {s.email}</p>}
        </div>
      </div>

      {!s ? (
        <p className="ch-muted msc-load"><Loader2 size={16} className="msc-spin" aria-hidden="true" />Wird geladen …</p>
      ) : (
        <div className="msc-list">
          {/* Creator-Rundmails */}
          <div className="msc-row">
            <Megaphone size={20} aria-hidden="true" className="msc-rowic" />
            <div className="msc-txt">
              <p className="msc-t">Creator-Rundmails</p>
              <p className="msc-d">Neuigkeiten zum Creator-Programm, neue Funktionen und Aktionen. Kommen selten und ohne Werbung.</p>
            </div>
            <button
              type="button" role="switch" aria-checked={s.programMails} aria-label="Creator-Rundmails"
              className={`msc-switch${s.programMails ? ' is-on' : ''}`}
              disabled={!!busy || s.programMissing}
              onClick={() => post('program', { on: !s.programMails })}
            >
              <span />
            </button>
          </div>

          {/* Newsletter */}
          <div className="msc-row is-wrap">
            <Newspaper size={20} aria-hidden="true" className="msc-rowic" />
            <div className="msc-txt">
              <p className="msc-t">ApeAround-Newsletter</p>
              <p className="msc-d">Reiseideen, Tipps und Angebote – etwa einmal im Monat. Freiwillig und jederzeit abbestellbar.</p>
            </div>
            {s.newsletter === 'confirmed' ? (
              <span className="msc-badge is-ok"><CheckCircle2 size={15} aria-hidden="true" />Abonniert</span>
            ) : s.newsletter === 'pending' ? (
              <button type="button" className="msc-btn is-ghost" disabled={!!busy} onClick={() => post('newsletter')}>
                {busy === 'newsletter' ? <Loader2 size={15} className="msc-spin" aria-hidden="true" /> : <Clock size={15} aria-hidden="true" />}
                Bestätigung erneut senden
              </button>
            ) : (
              <button type="button" className="msc-btn" disabled={!!busy || !s.email} onClick={() => post('newsletter')}>
                {busy === 'newsletter' && <Loader2 size={15} className="msc-spin" aria-hidden="true" />}
                Newsletter abonnieren
              </button>
            )}
          </div>
          {s.newsletter === 'pending' && (
            <p className="msc-legal is-wait">Fast geschafft: Wir haben dir eine E-Mail mit einem Bestätigungslink geschickt. Erst nach dem Klick darauf bekommst du den Newsletter.</p>
          )}
          {s.newsletter === 'none' && (
            <p className="msc-legal">Mit „Newsletter abonnieren“ willigst du ein, den ApeAround-Newsletter per E-Mail zu erhalten. Die Anmeldung wird erst aktiv, wenn du sie über den Link in unserer E-Mail bestätigst. Abmelden kannst du dich jederzeit über den Link in jeder Ausgabe.</p>
          )}
          <p className="msc-legal">Mails zu deinem Konto – etwa neue Fragen, Freigaben oder Gutschriften – bekommst du immer.</p>
        </div>
      )}

      {msg.text && <p className={`msc-msg${msg.type === 'err' ? ' is-err' : ''}`} role={msg.type === 'err' ? 'alert' : 'status'}>{msg.text}</p>}
    </section>
  );
}

const CSS = `
.msc{display:flex;flex-direction:column;gap:14px}
.msc-head{display:flex;align-items:center;gap:12px}
.msc-ic{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#E0F2FE;color:#0369A1;flex-shrink:0}
.msc-load{display:flex;align-items:center;gap:8px}
.msc-list{display:flex;flex-direction:column}
.msc-row{display:flex;align-items:center;gap:14px;padding:14px 0;border-top:1px solid #F1F5F9}
.msc-rowic{color:#0369A1;flex-shrink:0}
.msc-txt{flex:1;min-width:0}
.msc-t{margin:0;font-weight:700;font-size:15px;color:#0F172A}
.msc-d{margin:2px 0 0;font-size:13.5px;color:#64748B;line-height:1.5}
.msc-switch{position:relative;flex-shrink:0;width:50px;height:30px;border-radius:999px;border:0;background:#CBD5E1;cursor:pointer;transition:background .2s;padding:0}
.msc-switch span{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(15,23,42,.25);transition:transform .2s}
.msc-switch.is-on{background:#0EA5E9}
.msc-switch.is-on span{transform:translateX(20px)}
.msc-switch:disabled{opacity:.6;cursor:default}
.msc-switch:focus-visible,.msc-btn:focus-visible{outline:3px solid #38BDF8;outline-offset:2px}
.msc-btn{display:inline-flex;align-items:center;gap:7px;flex-shrink:0;padding:10px 15px;border-radius:12px;border:0;background:#0369A1;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
.msc-btn.is-ghost{background:#fff;color:#0369A1;border:1.5px solid #BAE6FD}
.msc-btn:disabled{opacity:.6;cursor:default}
.msc-badge{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;padding:7px 12px;border-radius:999px;font-size:13px;font-weight:700}
.msc-badge.is-ok{background:#ECFDF5;color:#047857}
.msc-legal{margin:8px 0 0;font-size:12.5px;color:#94A3B8;line-height:1.55}
.msc-legal.is-wait{margin:0 0 4px;padding:9px 12px;border-radius:10px;background:#FFFBEB;color:#92400E}
.msc-msg{margin:0;padding:10px 12px;border-radius:10px;background:#ECFDF5;color:#047857;font-size:13.5px}
.msc-msg.is-err{background:#FEF2F2;color:#B91C1C}
.msc-spin{animation:msc-spin 1s linear infinite}
@keyframes msc-spin{to{transform:rotate(360deg)}}
@media (max-width:560px){
  .msc-row{align-items:flex-start}
  .msc-rowic{margin-top:2px}
  .msc-row.is-wrap{flex-wrap:wrap}
  .msc-row.is-wrap .msc-txt{flex:1 1 calc(100% - 34px)}
  .msc-row .msc-btn,.msc-row .msc-badge{margin-left:34px}
}
`;
