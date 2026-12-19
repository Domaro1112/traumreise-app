'use client';

import { useState } from 'react';
import { Megaphone, Check } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Hinweise von ApeAround oben im Creator-Bereich. Bleiben sichtbar, bis der
// Creator „Verstanden“ antippt (wird gespeichert – auch für andere Geräte).
// ─────────────────────────────────────────────────────────────────────────────

const URL_RE = /(https?:\/\/[^\s)]+)/g;

function Body({ text }) {
  // Links im Text anklickbar machen, sonst reiner Text
  return String(text).split(URL_RE).map((part, i) => (i % 2 === 1
    ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="cn-link">{part.replace(/^https?:\/\//, '')}</a>
    : <span key={i}>{part}</span>));
}

export default function CreatorNotices({ token, notices = [] }) {
  const [list, setList] = useState(notices);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState({});

  if (!list.length) return null;

  async function confirm(id) {
    setBusy(id); setErr(e => ({ ...e, [id]: '' }));
    try {
      const res = await fetch(`/api/creator-hub/${token}/notices/${id}`, { method: 'POST' });
      if (!res.ok) throw new Error();
      setList(l => l.filter(n => n.id !== id));
    } catch {
      setErr(e => ({ ...e, [id]: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' }));
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="cn-wrap" role="region" aria-label="Hinweise von ApeAround">
      <style>{CSS}</style>
      {list.map(n => (
        <section key={n.id} className="cn-card">
          <span className="cn-icon" aria-hidden="true"><Megaphone size={20} /></span>
          <div className="cn-text">
            <span className="cn-kicker">Hinweis von ApeAround</span>
            <h2 className="cn-title">{n.title}</h2>
            <p className="cn-body"><Body text={n.body} /></p>
            {err[n.id] && <p className="cn-err" role="alert">{err[n.id]}</p>}
          </div>
          <button type="button" className="cn-btn" onClick={() => confirm(n.id)} disabled={busy === n.id}>
            <Check size={18} aria-hidden="true" />{busy === n.id ? 'Speichert…' : 'Verstanden'}
          </button>
        </section>
      ))}
    </div>
  );
}

const CSS = `
.cn-wrap{display:flex;flex-direction:column;gap:12px}
.cn-card{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:16px;padding:20px 22px 20px 24px;background:linear-gradient(135deg,#F0F9FF 0%,#FFFFFF 70%);border:1.5px solid #BAE6FD;border-radius:16px;overflow:hidden}
.cn-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:linear-gradient(180deg,#0EA5E9,#F97316)}
.cn-icon{width:42px;height:42px;border-radius:12px;background:#0EA5E9;color:#fff;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.cn-text{min-width:0;display:flex;flex-direction:column;gap:4px}
.cn-kicker{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#0369A1}
.cn-title{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:18px;font-weight:700;color:#0F172A;line-height:1.35;overflow-wrap:anywhere}
.cn-body{margin:2px 0 0;font-size:15px;line-height:1.6;color:#334155;white-space:pre-line;overflow-wrap:anywhere}
.cn-link{color:#0369A1;font-weight:600;text-decoration:underline;text-underline-offset:2px}
.cn-err{margin:6px 0 0;font-size:13px;color:#B91C1C}
.cn-btn{min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 20px;border-radius:12px;border:0;background:#0F172A;color:#fff;font-family:inherit;font-weight:600;font-size:14.5px;line-height:1;cursor:pointer;white-space:nowrap;align-self:center}
.cn-btn:hover:not(:disabled){background:#1E293B}
.cn-btn:disabled{opacity:.6;cursor:not-allowed}
@media (max-width:640px){
  .cn-card{grid-template-columns:auto minmax(0,1fr);gap:12px;padding:16px 16px 16px 20px}
  .cn-icon{width:36px;height:36px;border-radius:10px}
  .cn-title{font-size:16.5px}
  .cn-body{font-size:15px}
  .cn-btn{grid-column:1 / -1;width:100%}
}
`;
