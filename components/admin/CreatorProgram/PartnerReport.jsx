'use client';

import { useMemo, useState } from 'react';
import { FileText, Copy, Download, Printer, Check, Info } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Partner-Bericht: Welche Creator haben einem Partner (z. B. Eurocamp) in einem
// Quartal Klicks und Buchungen gebracht? Zum Kopieren in eine E-Mail, als CSV
// oder als PDF (Drucken).
// ─────────────────────────────────────────────────────────────────────────────

const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));
const num = n => new Intl.NumberFormat('de-DE').format(Number(n || 0));
const dmy = d => d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const SITE = 'apearound.de';

function quarters(count = 6) {
  const now = new Date();
  let y = now.getFullYear();
  let q = Math.floor(now.getMonth() / 3);
  const list = [];
  for (let i = 0; i < count; i++) {
    const from = new Date(y, q * 3, 1);
    const to = new Date(y, q * 3 + 3, 1);
    const last = new Date(to.getTime() - 864e5);
    list.push({ id: `${y}-Q${q + 1}`, label: `Q${q + 1} ${y}${i === 0 ? ' (laufend)' : ''}`, short: `Q${q + 1} ${y}`, from, to, range: `${dmy(from)} – ${dmy(last)}` });
    q -= 1;
    if (q < 0) { q = 3; y -= 1; }
  }
  return list;
}

async function api(payload) {
  const res = await fetch('/api/admin/creator-program', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || 'Bericht konnte nicht erstellt werden.');
  return data;
}

export default function PartnerReport({ programs }) {
  const qs = useMemo(() => quarters(), []);
  const active = programs.filter(p => p.active);
  const [programKey, setProgramKey] = useState(() => (active.find(p => /eurocamp/i.test(p.label)) ?? active[0])?.key ?? '');
  // Standard: das zuletzt abgeschlossene Quartal
  const [qid, setQid] = useState(qs[1].id);
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  const q = qs.find(x => x.id === qid) ?? qs[1];

  async function create() {
    setBusy(true); setErr(''); setCopied(false);
    try {
      const data = await api({ action: 'partnerReport', program_key: programKey, from: q.from.toISOString(), to: q.to.toISOString() });
      setReport({ ...data, quarter: q });
    } catch (e) { setErr(e.message); setReport(null); } finally { setBusy(false); }
  }

  const direct = report?.program.settlement === 'direct';
  const rows = report?.rows ?? [];

  function mailText() {
    const r = report;
    const lines = [
      `Creator-Bericht ${r.program.label} – ${r.quarter.short} (${r.quarter.range})`,
      '',
    ];
    if (rows.length === 0) {
      lines.push('Im Zeitraum gab es keine Klicks oder Buchungen über Creator.');
    } else {
      rows.forEach((x, i) => {
        const link = x.slug ? ` (${SITE}/creator/${x.slug})` : '';
        lines.push(direct
          ? `${i + 1}. ${x.name}${link}: ${num(x.clicks)} Klicks`
          : `${i + 1}. ${x.name}${link}: ${num(x.bookings)} ${x.bookings === 1 ? 'Buchung' : 'Buchungen'}, ${num(x.clicks)} Klicks, Provision ${eur(x.commission)}${x.declined ? `, ${num(x.declined)} storniert` : ''}`);
      });
      lines.push('');
      lines.push(direct
        ? `Gesamt: ${num(r.totals.clicks)} Klicks über ${rows.length} ${rows.length === 1 ? 'Creator' : 'Creator'}`
        : `Gesamt: ${num(r.totals.bookings)} Buchungen, ${num(r.totals.clicks)} Klicks, Provision ${eur(r.totals.commission)}`);
    }
    lines.push('');
    lines.push(direct
      ? 'Hinweis: Die Creator rechnen mit eigener Awin-ID ab. Ihre Buchungen sind direkt in Awin unter dem jeweiligen Publisher zu sehen.'
      : 'Quelle: Awin-Transaktionen, zugeordnet über die Klick-Referenz (clickref) des Creators. Stornierte Buchungen sind nicht in der Provision enthalten.');
    return lines.join('\n');
  }

  async function copyMail() {
    const text = mailText();
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  function downloadCsv() {
    const esc = v => `"${String(v).replace(/"/g, '""')}"`;
    const head = ['Creator', 'Creator-Seite', 'Klicks', 'Buchungen', 'Storniert', 'Provision (EUR)'];
    const body = rows.map(x => [x.name, x.slug ? `https://${SITE}/creator/${x.slug}` : '', x.clicks, x.bookings, x.declined, String(x.commission).replace('.', ',')]);
    const csv = '\ufeff' + [head, ...body].map(r => r.map(esc).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `creator-bericht-${report.program.key}-${report.quarter.id}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function printReport() {
    const r = report;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const trs = rows.map(x => `<tr><td>${esc(x.name)}${x.slug ? `<br><small>${SITE}/creator/${esc(x.slug)}</small>` : ''}</td><td class="r">${num(x.clicks)}</td>${direct ? '' : `<td class="r">${num(x.bookings)}</td><td class="r">${num(x.declined)}</td><td class="r">${eur(x.commission)}</td>`}</tr>`).join('');
    const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Creator-Bericht ${esc(r.program.label)} ${r.quarter.short}</title>
<style>body{font-family:Arial,Helvetica,sans-serif;color:#0F172A;margin:40px;font-size:13px}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 4px;color:#475569}
table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:8px 10px;border-bottom:1px solid #E2E8F0;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;color:#475569}
.r{text-align:right}tfoot td{font-weight:700;border-top:2px solid #0F172A}small{color:#64748B}.note{margin-top:24px;font-size:11px;color:#64748B}</style></head><body>
<h1>Creator-Bericht ${esc(r.program.label)}</h1><p>${r.quarter.short} · ${r.quarter.range}</p><p>ApeAround · ${SITE}</p>
<table><thead><tr><th>Creator</th><th class="r">Klicks</th>${direct ? '' : '<th class="r">Buchungen</th><th class="r">Storniert</th><th class="r">Provision</th>'}</tr></thead>
<tbody>${trs || `<tr><td colspan="5">Im Zeitraum gab es keine Klicks oder Buchungen über Creator.</td></tr>`}</tbody>
${rows.length ? `<tfoot><tr><td>Gesamt</td><td class="r">${num(r.totals.clicks)}</td>${direct ? '' : `<td class="r">${num(r.totals.bookings)}</td><td class="r">${num(r.totals.declined)}</td><td class="r">${eur(r.totals.commission)}</td>`}</tr></tfoot>` : ''}
</table><p class="note">${direct ? 'Die Creator rechnen mit eigener Awin-ID ab. Ihre Buchungen sind direkt in Awin unter dem jeweiligen Publisher zu sehen.' : 'Quelle: Awin-Transaktionen, zugeordnet über die Klick-Referenz (clickref) des Creators. Stornierte Buchungen sind nicht in der Provision enthalten.'}</p>
<script>window.onload=()=>{window.print()}</script></body></html>`;
    const w = window.open('', '_blank');
    if (!w) { setErr('Bitte Pop-ups für diese Seite erlauben, um den Bericht zu drucken.'); return; }
    w.document.write(html); w.document.close();
  }

  return (
    <section className="cpa-stack" style={{ gap: 16 }}>
      <div className="cpa-card cpa-pad cpa-stack" style={{ gap: 14 }}>
        <div className="cpa-row" style={{ gap: 10 }}><FileText size={20} aria-hidden="true" style={{ color: '#0369A1' }} /><h2 className="cpa-h2">Bericht für einen Partner</h2></div>
        <p className="cpa-muted" style={{ margin: 0 }}>Zeigt, welche Creator einem Partner im gewählten Quartal Klicks und Buchungen gebracht haben – zum Kopieren in eine E-Mail, als CSV oder als PDF.</p>
        <div className="cpa-row" style={{ gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label className="cpa-field" style={{ minWidth: 180 }}>
            <span>Partner</span>
            <select className="cpa-input" value={programKey} onChange={e => { setProgramKey(e.target.value); setReport(null); }}>
              {active.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
          </label>
          <label className="cpa-field" style={{ minWidth: 180 }}>
            <span>Quartal</span>
            <select className="cpa-input" value={qid} onChange={e => { setQid(e.target.value); setReport(null); }}>
              {qs.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </label>
          <button type="button" className="cpa-btn cpa-btn-dark" onClick={create} disabled={busy || !programKey}>{busy ? 'Erstelle…' : 'Bericht erstellen'}</button>
        </div>
        <p className="cpa-sub" style={{ margin: 0 }}>{q.range}. Vorher am besten unter „Buchungen“ Awin für 90 Tage abgleichen, damit alle Buchungen drin sind.</p>
        {err && <p className="cpa-msg" role="alert">{err}</p>}
      </div>

      {report && (
        <div className="cpa-card" style={{ overflow: 'hidden' }}>
          <div className="cpa-pad cpa-row cpa-between" style={{ gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2 className="cpa-h2">Creator-Bericht {report.program.label} – {report.quarter.short}</h2>
              <p className="cpa-sub" style={{ margin: '4px 0 0' }}>{report.quarter.range}</p>
            </div>
            <div className="cpa-row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="cpa-btn cpa-btn-dark" onClick={copyMail}>{copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}{copied ? 'Kopiert' : 'Text für E-Mail kopieren'}</button>
              <button type="button" className="cpa-btn cpa-btn-ghost" onClick={downloadCsv} disabled={!rows.length}><Download size={17} aria-hidden="true" />CSV</button>
              <button type="button" className="cpa-btn cpa-btn-ghost" onClick={printReport}><Printer size={17} aria-hidden="true" />PDF / Drucken</button>
            </div>
          </div>
          {direct && (
            <p className="cpa-foot" style={{ margin: '0 20px 12px' }}><Info size={16} aria-hidden="true" />{report.program.label} läuft über Direktabrechnung mit der Awin-ID der Creator. ApeAround sieht deshalb nur die Klicks – die Buchungen sieht der Partner selbst in Awin.</p>
          )}
          <div className="cpa-tablewrap">
            <table className="cpa-table" style={{ minWidth: 560 }}>
              <thead><tr><th>Creator</th><th className="r">Klicks</th>{!direct && <><th className="r">Buchungen</th><th className="r">Storniert</th><th className="r">Provision</th></>}</tr></thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={5} className="cpa-muted">Im Zeitraum gab es keine Klicks oder Buchungen über Creator.</td></tr>
                ) : rows.map(x => (
                  <tr key={x.creator_id}>
                    <td><strong>{x.name}</strong>{x.slug && <div className="cpa-sub">{SITE}/creator/{x.slug}</div>}</td>
                    <td className="r">{num(x.clicks)}</td>
                    {!direct && <><td className="r">{num(x.bookings)}</td><td className="r">{num(x.declined)}</td><td className="r">{eur(x.commission)}</td></>}
                  </tr>
                ))}
              </tbody>
              {rows.length > 0 && (
                <tfoot><tr><td><strong>Gesamt</strong></td><td className="r"><strong>{num(report.totals.clicks)}</strong></td>{!direct && <><td className="r"><strong>{num(report.totals.bookings)}</strong></td><td className="r"><strong>{num(report.totals.declined)}</strong></td><td className="r"><strong>{eur(report.totals.commission)}</strong></td></>}</tr></tfoot>
              )}
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
