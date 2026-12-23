'use client';

import { useState } from 'react';
import { Send, CheckCircle, AlertTriangle } from 'lucide-react';

// Knopf im Admin (SEO & LLMO): alle Seiten der Sitemap per IndexNow an Bing melden.
// Neue und geänderte Inhalte werden ohnehin automatisch gemeldet – der Knopf ist
// nur für den ersten Durchlauf oder nach größeren Änderungen gedacht.
export default function IndexNowButton() {
  const [state, setState] = useState({ busy: false, msg: '', ok: null });

  async function run() {
    setState({ busy: true, msg: '', ok: null });
    try {
      const res = await fetch('/api/admin/indexnow', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setState({ busy: false, ok: true, msg: `${data.sent} Seiten an Bing gemeldet.` });
      else setState({ busy: false, ok: false, msg: data.error || 'Meldung fehlgeschlagen.' });
    } catch {
      setState({ busy: false, ok: false, msg: 'Keine Verbindung. Bitte erneut versuchen.' });
    }
  }

  return (
    <div className="inx">
      <style>{`
        .inx { background:#F0F9FF; border:1.5px solid #BAE6FD; border-radius:14px; padding:16px 20px; margin-bottom:24px; display:flex; flex-wrap:wrap; align-items:center; gap:12px 20px; }
        .inx-text { flex:1 1 280px; min-width:0; }
        .inx-text strong { display:block; font-size:14px; color:#0F172A; margin-bottom:2px; }
        .inx-text span { font-size:13px; color:#475569; line-height:1.5; }
        .inx-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; flex:0 0 auto; min-height:44px; padding:10px 18px; border:0; border-radius:12px; background:#0284C7; color:#fff; font-size:14px; font-weight:700; cursor:pointer; }
        .inx-btn:disabled { opacity:.6; cursor:wait; }
        .inx-msg { flex-basis:100%; display:flex; align-items:center; gap:6px; font-size:13px; font-weight:600; margin:0; }
        @media (max-width:560px) { .inx-btn { width:100%; } }
      `}</style>
      <div className="inx-text">
        <strong>IndexNow (Bing)</strong>
        <span>Neue und geänderte Artikel, Reiseziele und Creator-Beiträge werden automatisch gemeldet. Hier kannst du einmalig alle Seiten auf einmal melden.</span>
      </div>
      <button type="button" className="inx-btn" onClick={run} disabled={state.busy}>
        <Send size={16} strokeWidth={2.4} aria-hidden="true" />{state.busy ? 'Wird gemeldet …' : 'Alle Seiten melden'}
      </button>
      {state.msg && (
        <p className="inx-msg" role="status" style={{ color: state.ok ? '#15803D' : '#B91C1C' }}>
          {state.ok ? <CheckCircle size={15} aria-hidden="true" /> : <AlertTriangle size={15} aria-hidden="true" />}{state.msg}
        </p>
      )}
    </div>
  );
}
