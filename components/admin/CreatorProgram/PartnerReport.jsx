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
  const stand = report ? new Date(report.generatedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
  const buch = n => `${num(n)} ${n === 1 ? 'Buchung' : 'Buchungen'}`;
  const source = () => direct
    ? `Klicks laut ApeAround-Klickzählung, Stand ${stand}. Die Creator rechnen mit eigener Awin-ID ab – ihre Buchungen sind direkt in Awin unter dem jeweiligen Publisher zu sehen.`
    : `Klicks laut ApeAround-Klickzählung, Buchungen laut Awin (über die Klick-Referenz des Creators zugeordnet), Stand ${stand}. Offene Buchungen sind vom Partner noch nicht bestätigt und können noch storniert werden; stornierte Buchungen sind in keiner Provision enthalten.`;

  function mailText() {
    const r = report;
    const t = r.totals;
    const lines = [`Creator-Bericht ${r.program.label} – ${r.quarter.short} (${r.quarter.range})`, ''];
    if (rows.length === 0) {
      lines.push('Im Zeitraum gab es keine Klicks oder Buchungen über Creator.');
    } else {
      rows.forEach((x, i) => {
        const link = x.slug ? ` (${SITE}/creator/${x.slug})` : '';
        if (direct) { lines.push(`${i + 1}. ${x.name}${link}: ${num(x.clicks)} Klicks`); return; }
        const parts = [`${num(x.clicks)} Klicks`, `${buch(x.approved)} bestätigt (${eur(x.approvedAmount)})`, `${num(x.pending)} offen (${eur(x.pendingAmount)})`];
        if (x.declined) parts.push(`${num(x.declined)} storniert`);
        lines.push(`${i + 1}. ${x.name}${link}: ${parts.join(', ')}`);
      });
      lines.push('');
      lines.push(direct
        ? `Gesamt: ${num(t.clicks)} Klicks`
        : `Gesamt: ${num(t.clicks)} Klicks, ${buch(t.approved)} bestätigt (${eur(t.approvedAmount)}), ${num(t.pending)} offen (${eur(t.pendingAmount)})${t.declined ? `, ${num(t.declined)} storniert` : ''}`);
    }
    lines.push('', source());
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
    const money = n => String(n).replace('.', ',');
    const head = ['Creator', 'Creator-Seite', 'Klicks', 'Buchungen bestätigt', 'Provision bestätigt (EUR)', 'Buchungen offen', 'Provision offen (EUR)', 'Storniert'];
    const body = rows.map(x => [x.name, x.slug ? `https://${SITE}/creator/${x.slug}` : '', x.clicks, x.approved, money(x.approvedAmount), x.pending, money(x.pendingAmount), x.declined]);
    const csv = '\ufeff' + [head, ...body, [], [source()]].map(r => r.map(esc).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `creator-bericht-${report.program.key}-${report.quarter.id}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function printReport() {
    const r = report;
    const t = r.totals;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const cells = x => direct ? '' : `<td class="r">${num(x.approved)}<br><small>${eur(x.approvedAmount)}</small></td><td class="r">${num(x.pending)}<br><small>${eur(x.pendingAmount)}</small></td><td class="r">${num(x.declined)}</td>`;
    const trs = rows.map(x => `<tr><td>${esc(x.name)}${x.slug ? `<br><small>${SITE}/creator/${esc(x.slug)}</small>` : ''}</td><td class="r">${num(x.clicks)}</td>${cells(x)}</tr>`).join('');
    const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Creator-Bericht ${esc(r.program.label)} ${r.quarter.short}</title>
<style>body{font-family:Arial,Helvetica,sans-serif;color:#0F172A;margin:40px;font-size:13px}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 4px;color:#475569}
table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:8px 10px;border-bottom:1px solid #E2E8F0;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;color:#475569}
.r{text-align:right}tfoot td{font-weight:700;border-top:2px solid #0F172A}small{color:#64748B;font-weight:400}.note{margin-top:24px;font-size:11px;color:#64748B;line-height:1.5}</style></head><body>
<h1>Creator-Bericht ${esc(r.program.label)}</h1><p>${r.quarter.short} · ${r.quarter.range}</p><p>ApeAround · ${SITE} · Stand ${stand}</p>
<table><thead><tr><th>Creator</th><th class="r">Klicks</th>${direct ? '' : '<th class="r">Bestätigt</th><th class="r">Offen</th><th class="r">Storniert</th>'}</tr></thead>
<tbody>${trs || `<tr><td colspan="5">Im Zeitraum gab es keine Klicks oder Buchungen über Creator.</td></tr>`}</tbody>
${rows.length ? `<tfoot><tr><td>Gesamt</td><td class="r">${num(t.clicks)}</td>${cells(t)}</tr></tfoot>` : ''}
</table><p class="note">${esc(source())}</p>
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
              <p className="cpa-sub" style={{ margin: '4px 0 0' }}>{report.quarter.range} · Stand {stand}</p>
            </div>
            <div className="cpa-row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="cpa-btn cpa-btn-dark" onClick={copyMail}>{copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}{copied ? 'Kopiert' : 'Text für E-Mail kopieren'}</button>
              <button type="button" className="cpa-btn cpa-btn-ghost" onClick={downloadCsv} disabled={!rows.length}><Download size={17} aria-hidden="true" />CSV</button>
              <button type="button" className="cpa-btn cpa-btn-ghost" onClick={printReport}><Printer size={17} aria-hidden="true" />PDF / Drucken</button>
            </div>
          </div>
          <div className="cpa-tablewrap">
            <style>{PR_CSS}</style>
            <table className="cpa-table pr-table">
              <thead><tr><th>Creator</th><th className="r">Klicks</th>{!direct && <><th className="r pr-d">Bestätigt</th><th className="r pr-d">Offen</th><th className="r pr-d">Storniert</th></>}</tr></thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={5} className="cpa-muted">Im Zeitraum gab es keine Klicks oder Buchungen über Creator.</td></tr>
                ) : rows.map(x => (
                  <tr key={x.creator_id}>
                    <td>
                      <strong>{x.name}</strong>{x.slug && <div className="cpa-sub">{SITE}/creator/{x.slug}</div>}
                      {!direct && <div className="pr-m">{num(x.approved)} bestätigt ({eur(x.approvedAmount)}) · {num(x.pending)} offen ({eur(x.pendingAmount)}){x.declined ? ` · ${num(x.declined)} storniert` : ''}</div>}
                    </td>
                    <td className="r">{num(x.clicks)}</td>
                    {!direct && <>
                      <td className="r pr-d">{num(x.approved)}<div className="cpa-sub">{eur(x.approvedAmount)}</div></td>
                      <td className="r pr-d">{num(x.pending)}<div className="cpa-sub">{eur(x.pendingAmount)}</div></td>
                      <td className="r pr-d">{num(x.declined)}</td>
                    </>}
                  </tr>
                ))}
              </tbody>
              {rows.length > 0 && (
                <tfoot><tr>
                  <td>
                    <strong>Gesamt</strong>
                    {!direct && <div className="pr-m">{num(report.totals.approved)} bestätigt ({eur(report.totals.approvedAmount)}) · {num(report.totals.pending)} offen ({eur(report.totals.pendingAmount)}){report.totals.declined ? ` · ${num(report.totals.declined)} storniert` : ''}</div>}
                  </td>
                  <td className="r"><strong>{num(report.totals.clicks)}</strong></td>
                  {!direct && <>
                    <td className="r pr-d"><strong>{num(report.totals.approved)}</strong><div className="cpa-sub">{eur(report.totals.approvedAmount)}</div></td>
                    <td className="r pr-d"><strong>{num(report.totals.pending)}</strong><div className="cpa-sub">{eur(report.totals.pendingAmount)}</div></td>
                    <td className="r pr-d"><strong>{num(report.totals.declined)}</strong></td>
                  </>}
                </tr></tfoot>
              )}
            </table>
          </div>
          <p className="cpa-foot"><Info size={16} aria-hidden="true" />{source()}</p>
        </div>
      )}
    </section>
  );
}

const PR_CSS = `
.cpa-table.pr-table{min-width:0}
.pr-m{display:none;margin-top:6px;font-size:13px;color:#334155;line-height:1.5}
@media (max-width:640px){.pr-d{display:none}.pr-m{display:block}}
`;
