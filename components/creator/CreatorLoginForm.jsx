'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Send, Loader2, MailCheck, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';

export default function CreatorLoginForm() {
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) { setErr('Bitte gib eine gültige E-Mail-Adresse ein.'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/creator-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value, website: hp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setErr(data.error || 'Das hat leider nicht geklappt. Bitte versuch es noch einmal.'); return; }
      setDone(data.message || 'Falls diese Adresse bei uns hinterlegt ist, ist dein Zugangslink unterwegs.');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErr('Keine Verbindung. Bitte prüfe dein Internet und versuch es noch einmal.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="cl">
      <style>{CSS}</style>
      <div className="cl-card">
        <span className="cl-ic" aria-hidden="true">{done ? <MailCheck size={28} /> : <KeyRound size={28} />}</span>
        <span className="cl-kicker">Creator-Login</span>

        {done ? (
          <>
            <h1 className="cl-h1">Schau in dein Postfach</h1>
            <p className="cl-lede" role="status">{done}</p>
            <ul className="cl-tips">
              <li>Die E-Mail kommt meist innerhalb einer Minute.</li>
              <li>Speichere dir den Link danach als Lesezeichen – dann bist du beim nächsten Mal mit einem Klick drin.</li>
            </ul>
            <button type="button" className="cl-again" onClick={() => { setDone(''); setEmail(''); }}>Andere Adresse eingeben</button>
          </>
        ) : (
          <>
            <h1 className="cl-h1">Zurück in deinen Creator-Bereich</h1>
            <p className="cl-lede">Gib die E-Mail-Adresse ein, mit der du dich beworben hast. Wir schicken dir deinen persönlichen Zugangslink – ganz ohne Passwort.</p>
            <form onSubmit={submit} noValidate className="cl-form">
              <label htmlFor="cl-email" className="cl-label">E-Mail-Adresse</label>
              <div className="cl-field">
                <Mail size={18} aria-hidden="true" />
                <input
                  id="cl-email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
                  placeholder="name@beispiel.de" value={email}
                  onChange={e => { setEmail(e.target.value); if (err) setErr(''); }}
                  aria-invalid={Boolean(err)} aria-describedby={err ? 'cl-err' : undefined}
                />
              </div>
              {/* Honeypot – für Menschen unsichtbar */}
              <div className="cl-hp" aria-hidden="true">
                <label htmlFor="cl-website">Website</label>
                <input id="cl-website" tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} />
              </div>
              {err && <p id="cl-err" className="cl-err" role="alert">{err}</p>}
              <button type="submit" className="cl-btn" disabled={busy}>
                {busy ? <Loader2 size={18} className="cl-spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
                {busy ? 'Wird gesendet …' : 'Zugangslink senden'}
              </button>
            </form>
            <p className="cl-safe"><ShieldCheck size={15} aria-hidden="true" />Der Link ist persönlich und wird nur an die bei uns hinterlegte Adresse geschickt.</p>
          </>
        )}
      </div>

      <p className="cl-foot">
        Noch kein Creator? <Link href="/creator-werden">Jetzt bewerben<ArrowRight size={15} aria-hidden="true" /></Link>
      </p>
    </div>
  );
}

const CSS = `
.cl{max-width:480px;margin:0 auto}
.cl-card{position:relative;padding:36px 34px 30px;border-radius:26px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 24px 60px rgba(15,23,42,.10);text-align:center}
.cl-ic{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 14px;border-radius:20px;background:linear-gradient(135deg,#0369A1,#0EA5E9);color:#fff;box-shadow:0 12px 26px rgba(3,105,161,.3)}
.cl-kicker{display:block;color:#0369A1;font-size:12.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.cl-h1{margin:8px 0 10px;font:800 clamp(24px,5vw,30px)/1.2 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.02em}
.cl-lede{margin:0 0 22px;color:#475569;font-size:15.5px;line-height:1.6}
.cl-form{text-align:left}
.cl-label{display:block;margin:0 0 7px;font-size:14px;font-weight:700;color:#0F172A}
.cl-field{display:flex;align-items:center;gap:10px;padding:0 14px;border-radius:14px;border:1.5px solid #CBD5E1;background:#fff;transition:border-color .2s,box-shadow .2s}
.cl-field:focus-within{border-color:#0EA5E9;box-shadow:0 0 0 4px rgba(14,165,233,.15)}
.cl-field svg{color:#94A3B8;flex-shrink:0}
.cl-field input{flex:1;min-width:0;height:52px;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:#0F172A}
.cl-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.cl-err{margin:8px 0 0;color:#B91C1C;font-size:14px}
.cl-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;height:54px;margin-top:16px;border:0;border-radius:14px;background:linear-gradient(90deg,#EA580C,#F97316);color:#fff;font:700 16px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;box-shadow:0 12px 26px rgba(234,88,12,.28);transition:transform .2s,box-shadow .2s}
.cl-btn:hover{transform:translateY(-1px);box-shadow:0 16px 30px rgba(234,88,12,.34)}
.cl-btn:disabled{opacity:.75;cursor:wait;transform:none}
.cl-btn:focus-visible,.cl-again:focus-visible,.cl-foot a:focus-visible{outline:3px solid #38BDF8;outline-offset:3px}
.cl-spin{animation:cl-spin 1s linear infinite}
@keyframes cl-spin{to{transform:rotate(360deg)}}
.cl-safe{display:flex;align-items:flex-start;justify-content:center;gap:7px;margin:18px 0 0;color:#64748B;font-size:13px;line-height:1.5;text-align:left}
.cl-safe svg{flex-shrink:0;margin-top:2px;color:#059669}
.cl-tips{list-style:disc;margin:0 0 22px;padding:16px 18px 16px 34px;border-radius:14px;background:#F0F9FF;color:#334155;font-size:14.5px;line-height:1.6;text-align:left}
.cl-tips li + li{margin-top:6px}
.cl-again{border:0;background:transparent;color:#0369A1;font-size:14.5px;font-weight:700;font-family:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.cl-foot{margin:22px 0 0;text-align:center;color:#64748B;font-size:15px}
.cl-foot a{display:inline-flex;align-items:center;gap:5px;margin-left:4px;color:#0369A1;font-weight:700;text-decoration:none}
@media (max-width:520px){.cl-card{padding:28px 20px 24px;border-radius:22px}}
`;
