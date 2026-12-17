'use client';

import { Percent, BadgeCheck, CircleSlash } from 'lucide-react';

const pct = n => `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(Number(n || 0))} %`;

// „So verdienst du“: zeigt je Partner, wie der Creator vergütet wird –
// Beteiligung über ApeAround, 100 % direkt über die eigene Awin-ID oder gar nicht.
export default function EarnOverview({ sharePrograms = [], directPrograms = [], awinId = '', awinDirect = [], onSetupAwin, compact = false }) {
  const shares = sharePrograms.filter(p => p.share !== null && p.share !== undefined);
  const rows = [
    ...shares.map(p => ({
      key: p.key, name: p.label, icon: Percent, tone: 'violet',
      value: pct(p.share), title: 'Beteiligung über ApeAround',
      text: `Du bekommst ${pct(p.share)} der Provision, die ApeAround von ${p.label} erhält. Auszahlung hier unter „Auszahlungen“.`,
    })),
    ...directPrograms.map(p => {
      const ready = Boolean(String(awinId || '').trim()) && awinDirect.includes(p.key);
      return {
        key: p.key, name: p.label, icon: BadgeCheck, tone: 'green',
        value: '100 %', title: 'Direkt mit deiner eigenen Awin-ID',
        text: ready
          ? `Klicks laufen mit deiner Awin-ID. ${p.label} zahlt die ganze Provision direkt an dich – du siehst sie in deinem Awin-Konto, nicht hier.`
          : `Nur mit eigener Awin-ID und Freischaltung bei ${p.label}. Solange das fehlt, bekommst du bei ${p.label} nichts.`,
        missing: !ready,
      };
    }),
  ];
  return (
    <section className="ch-card ch-pad ch-stack" style={{ gap: 14 }} aria-label="So verdienst du">
      <div className="ch-stack" style={{ gap: 4 }}>
        <h2 className="ch-h2">So verdienst du</h2>
        {!compact && <p className="ch-muted" style={{ margin: 0 }}>Wie du vergütet wirst, hängt vom Partner ab, bei dem gebucht wird.</p>}
      </div>
      <ul className="ch-earn">
        {rows.map(r => (
          <li key={r.key} className="ch-earn-row">
            <span className={`ch-ic ch-ic-${r.tone}`}><r.icon size={18} aria-hidden="true" /></span>
            <div className="ch-earn-body">
              <div className="ch-earn-top"><strong>{r.name}</strong><span className={`ch-earn-val is-${r.tone}`}>{r.value}</span></div>
              <div className="ch-earn-title">{r.title}</div>
              <p className="ch-earn-text">{r.text}</p>
              {r.missing && onSetupAwin && (
                <button type="button" className="ch-link" onClick={onSetupAwin} style={{ marginTop: 4 }}>Awin-ID eintragen →</button>
              )}
            </div>
          </li>
        ))}
        <li className="ch-earn-row">
          <span className="ch-ic ch-ic-slate"><CircleSlash size={18} aria-hidden="true" /></span>
          <div className="ch-earn-body">
            <div className="ch-earn-top"><strong>Alle anderen Partner</strong><span className="ch-earn-val is-slate">0 %</span></div>
            <div className="ch-earn-title">Keine Vergütung</div>
            <p className="ch-earn-text">z. B. Amazon: Klicks siehst du in deiner Statistik, eine Provision gibt es dafür nicht.</p>
          </div>
        </li>
      </ul>
      <style>{`
.ch-earn{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
.ch-earn-row{display:flex;gap:12px;align-items:flex-start;border:1px solid #E2E8F0;border-radius:14px;padding:14px;background:#F8FAFC;min-width:0}
.ch-earn-body{min-width:0;flex:1}
.ch-earn-top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.ch-earn-top strong{font-size:15px;color:#0F172A;overflow-wrap:anywhere}
.ch-earn-val{font-weight:800;font-size:18px;white-space:nowrap}
.ch-earn-val.is-violet{color:#7C3AED}.ch-earn-val.is-green{color:#059669}.ch-earn-val.is-slate{color:#94A3B8}
.ch-earn-title{font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.05em;margin-top:2px}
.ch-earn-text{margin:6px 0 0;font-size:13.5px;line-height:1.55;color:#475569}
.ch-ic-slate{background:#F1F5F9;color:#64748B}
      `}</style>
    </section>
  );
}
