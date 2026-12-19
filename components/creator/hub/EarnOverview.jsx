'use client';

import { Percent, BadgeCheck, CircleSlash, Info } from 'lucide-react';

// Partner gilt 30 Tage nach Aufnahme als „neu“
const NEW_DAYS = 30;
const isNew = since => {
  const t = since ? new Date(since).getTime() : NaN;
  return Number.isFinite(t) && Date.now() - t < NEW_DAYS * 864e5 && Date.now() >= t;
};

const pct = n => `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(Number(n || 0))} %`;

// „So verdienst du“: zeigt je Partner, wie der Creator vergütet wird –
// Beteiligung über ApeAround, 100 % direkt über die eigene Awin-ID oder gar nicht.
export default function EarnOverview({ sharePrograms = [], directPrograms = [], awinId = '', awinDirect = [], awinVerified = [], onSetupAwin, compact = false }) {
  const shares = sharePrograms.filter(p => p.share !== null && p.share !== undefined);
  const rows = [
    ...shares.map(p => ({
      key: p.key, name: p.label, icon: Percent, tone: 'violet', isNew: isNew(p.since),
      value: pct(p.share), title: 'Beteiligung über ApeAround',
      text: `Du bekommst ${pct(p.share)} der Provision, die ApeAround von ${p.label} erhält. Auszahlung hier unter „Auszahlungen“.`,
    })),
    ...directPrograms.map(p => {
      const ticked = Boolean(String(awinId || '').trim()) && awinDirect.includes(p.key);
      const ready = ticked && awinVerified.includes(p.key);
      const checking = ticked && !ready;
      return {
        key: p.key, name: p.label, icon: BadgeCheck, tone: 'green', isNew: isNew(p.since),
        value: '100 %', title: 'Direkt mit deiner eigenen Awin-ID',
        text: ready
          ? `Klicks laufen mit deiner Awin-ID. ${p.label} zahlt die ganze Provision direkt an dich – du siehst sie in deinem Awin-Konto, nicht hier.`
          : checking
            ? `Wir prüfen gerade deine Freischaltung bei ${p.label}. Sobald wir sie bestätigt haben, laufen Klicks mit deiner Awin-ID.`
            : `Nur mit eigener Awin-ID und Freischaltung bei ${p.label}. Solange das fehlt, bekommst du bei ${p.label} nichts.`,
        missing: !ticked,
      };
    }),
  ];
  // Neue Partner zuerst
  rows.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  return (
    <section className="ch-card ch-pad ch-stack" style={{ gap: 14 }} aria-label="So verdienst du">
      <div className="ch-stack" style={{ gap: 4 }}>
        <h2 className="ch-h2">So verdienst du</h2>
        {!compact && <p className="ch-muted" style={{ margin: 0 }}>Wie du vergütet wirst, hängt vom Partner ab, bei dem gebucht wird.</p>}
      </div>
      <ul className="ch-earn">
        {rows.map(r => (
          <li key={r.key} className={`ch-earn-row${r.isNew ? ' is-new' : ''}`}>
            <span className={`ch-ic ch-ic-${r.tone}`}><r.icon size={18} aria-hidden="true" /></span>
            <div className="ch-earn-body">
              <div className="ch-earn-top"><strong>{r.name}{r.isNew && <span className="ch-new">Neu</span>}</strong><span className={`ch-earn-val is-${r.tone}`}>{r.value}</span></div>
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
      <p className="ch-earn-note">
        <Info size={16} aria-hidden="true" />
        <span>Wir nehmen laufend neue Partner auf. Kommt ein Partner dazu oder ändern sich die Bedingungen, siehst du das hier. Provisionen aus bereits erfassten Buchungen bleiben davon unberührt.</span>
      </p>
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
.ch-earn-row.is-new{border-color:#FDBA74;background:#FFF7ED}
.ch-new{display:inline-block;vertical-align:2px;margin-left:8px;padding:2px 8px;border-radius:999px;background:#EA580C;color:#FFFFFF;font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;line-height:1.5}
.ch-earn-note{display:flex;gap:8px;align-items:flex-start;margin:0;font-size:13.5px;line-height:1.55;color:#475569;background:#F0F9FF;border:1px solid #BAE6FD;border-radius:12px;padding:12px 14px}
.ch-earn-note svg{flex-shrink:0;margin-top:2px;color:#0284C7}
.ch-ic-slate{background:#F1F5F9;color:#64748B}
      `}</style>
    </section>
  );
}
