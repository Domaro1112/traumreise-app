'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import PartnerReport from '@/components/admin/CreatorProgram/PartnerReport';
import { Search, X, Info, Plane, Tent, House, Globe, RefreshCw, Plus, Trash2, Check, Ban, ExternalLink, FileText, Send, AlertTriangle, Copy } from 'lucide-react';
import { VAT_STATUS, formatIban, billingComplete } from '@/lib/creator-billing';

const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));
const num = n => new Intl.NumberFormat('de-DE').format(Number(n || 0));
const date = d => (d ? new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–');
const PROGRAM_ICON = { check24: Plane, campinginfo: Tent, ferienparks: House };
const STATUS_LABEL = { pending: 'Ausstehend', approved: 'Bestätigt', declined: 'Storniert' };
const initials = name => String(name || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

async function api(payload) {
  const res = await fetch('/api/admin/creator-program', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || 'Fehler beim Speichern.');
  return data;
}

function Toggle({ on, onChange, label, disabled }) {
  return (
    <label className={`cpa-toggle${on ? ' is-on' : ''}`}>
      <input type="checkbox" checked={on} disabled={disabled} onChange={e => onChange(e.target.checked)} aria-label={label} />
      <span className="cpa-switch" aria-hidden="true"><span /></span>
      <span className="cpa-toggle-text">{on ? 'Freigeschaltet' : 'Gesperrt'}</span>
    </label>
  );
}

function Avatar({ c, size = 40 }) {
  return c.profile_image_url
    ? <img src={c.profile_image_url} alt="" className="cpa-avatar" style={{ width: size, height: size }} />
    : <span className="cpa-avatar cpa-avatar-txt" style={{ width: size, height: size }}>{initials(c.display_name)}</span>;
}

// ── Bearbeiten eines Creators ────────────────────────────────────────────────
function CreatorEditor({ creator, programs, onSaved, onClose, awinCheckMissing = false }) {
  const [enabled, setEnabled] = useState(!!creator.partner_enabled);
  const [code, setCode] = useState(creator.ref_code ?? '');
  const [share, setShare] = useState(String(creator.commission_share ?? 30));
  const [shares, setShares] = useState(() => {
    const o = {};
    for (const p of programs) {
      const e = creator.program_shares?.[p.key] ?? {};
      o[p.key] = { enabled: e.enabled !== false, share: e.share ?? '' };
    }
    return o;
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const baseNum = Number(String(share).replace(',', '.')) || 0;
  const example = Math.round(80 * baseNum) / 100;

  async function save() {
    setBusy(true); setMsg(null);
    try {
      const { creator: saved } = await api({
        action: 'updateCreator', id: creator.id, partner_enabled: enabled, ref_code: code,
        commission_share: share, program_shares: shares,
      });
      onSaved(saved);
      setMsg({ ok: true, text: 'Gespeichert.' });
    } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setBusy(false); }
  }

  return (
    <aside className="cpa-card cpa-editor" aria-label={`${creator.display_name} bearbeiten`}>
      <div className="cpa-row cpa-between">
        <div className="cpa-row" style={{ gap: 12, minWidth: 0 }}>
          <Avatar c={creator} size={44} />
          <div style={{ minWidth: 0 }}>
            <h2 className="cpa-h2">{creator.display_name}</h2>
            <div className="cpa-sub">{creator.status === 'published' ? 'Profil veröffentlicht' : `Profil: ${creator.status}`}</div>
          </div>
        </div>
        <button type="button" className="cpa-iconbtn" aria-label="Schließen" onClick={onClose}><X size={20} aria-hidden="true" /></button>
      </div>

      <div className="cpa-box cpa-row cpa-between">
        <span style={{ fontSize: 14, fontWeight: 600 }}>Beteiligung am Partnerprogramm</span>
        <Toggle on={enabled} onChange={setEnabled} label={`Freischaltung ${creator.display_name}`} />
      </div>

      <p className="cpa-sub" style={{ margin: '-8px 0 0' }}>
        {creator.terms_accepted_at
          ? `Teilnahmebedingungen akzeptiert am ${date(creator.terms_accepted_at)}.`
          : 'Teilnahmebedingungen noch nicht akzeptiert – Links zählen erst danach. Der Creator bestätigt sie im Creator-Bereich.'}
      </p>

      <div className="cpa-field">
        <label htmlFor="cpa-code">Ref-Code</label>
        <input id="cpa-code" className="cpa-input" value={code} onChange={e => setCode(e.target.value.toLowerCase())} placeholder="z. B. lena" autoCapitalize="off" />
        <span className="cpa-sub">Links: apearound.de/…?ref={code || 'code'}</span>
      </div>

      <div className="cpa-field">
        <div className="cpa-row cpa-between">
          <label htmlFor="cpa-share">Standard-Beteiligung</label>
          <span className="cpa-row" style={{ gap: 6 }}>
            <input id="cpa-share" className="cpa-input cpa-num" inputMode="decimal" value={share} onChange={e => setShare(e.target.value)} />
            <span style={{ fontWeight: 600 }}>%</span>
          </span>
        </div>
        <input type="range" min="0" max="80" step="1" value={baseNum} onChange={e => setShare(e.target.value)} aria-label="Standard-Beteiligung" className="cpa-range" />
        <span className="cpa-sub">Beispiel: Partner zahlt 80 € Provision → {creator.display_name.split(' ')[0]} erhält {eur(example)}, ApeAround {eur(80 - example)}.</span>
      </div>

      <div className="cpa-field">
        <div className="cpa-row cpa-between cpa-sub" style={{ fontWeight: 600 }}><span>Programm &amp; eigener Satz</span><span>aktiv</span></div>
        {programs.filter(p => p.active).map(p => {
          const Icon = PROGRAM_ICON[p.key] ?? Globe;
          const v = shares[p.key] ?? { enabled: true, share: '' };
          return (
            <div key={p.key} className="cpa-prog">
              <Icon size={18} aria-hidden="true" style={{ color: '#0369A1', flexShrink: 0 }} />
              <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{p.label}</span>
              {p.settlement === 'direct' ? (
                // Direktabrechnung: keine Beteiligung über ApeAround – der Partner zahlt den Creator über dessen eigene Awin-ID
                <span className="cpa-direct" title="Keine Beteiligung über ApeAround – der Partner zahlt direkt an den Creator">eigene Awin-ID</span>
              ) : (
                <span className="cpa-row" style={{ gap: 4 }}>
                  <input className="cpa-input cpa-num" inputMode="decimal" placeholder={String(baseNum)} value={v.share ?? ''} aria-label={`Eigener Satz ${p.label}`}
                    onChange={e => setShares(s => ({ ...s, [p.key]: { ...v, share: e.target.value } }))} disabled={!v.enabled} />
                  <span style={{ fontWeight: 600 }}>%</span>
                </span>
              )}
              <input type="checkbox" className="cpa-check" checked={v.enabled} aria-label={`${p.label} für ${creator.display_name} aktiv`}
                onChange={e => setShares(s => ({ ...s, [p.key]: { ...v, enabled: e.target.checked } }))} />
            </div>
          );
        })}
        <span className="cpa-sub">Leer = Standard-Beteiligung.{programs.some(p => p.active && p.settlement === 'direct') ? ' „Eigene Awin-ID“: keine Beteiligung über ApeAround, der Partner zahlt direkt an den Creator.' : ''}</span>
      </div>

      <AwinCheck creator={creator} programs={programs.filter(p => p.active)} onSaved={onSaved} missing={awinCheckMissing} />

      {msg && <p className={`cpa-msg${msg.ok ? ' is-ok' : ''}`} role="status">{msg.text}</p>}
      <div className="cpa-grid2">
        <Link href={`/admin/creator-profiles/${creator.id}`} className="cpa-btn cpa-btn-ghost">Profil öffnen</Link>
        <button type="button" className="cpa-btn cpa-btn-dark" onClick={save} disabled={busy}>{busy ? 'Speichert…' : 'Speichern'}</button>
      </div>
    </aside>
  );
}

// ── Eigene Awin-ID prüfen (Direktabrechnung, z. B. CHECK24) ─────────────────
// Klicks laufen erst mit der ID des Creators, wenn hier bestätigt ist, dass der
// Partner ihn bei Awin angenommen hat. Die Bestätigung gilt nur für diese ID.
const awinOk = (c, key) => !!c.awin_publisher_id && c.awin_verified_id === c.awin_publisher_id && (c.awin_verified_programs ?? []).includes(key);
const awinOpen = c => (c.awin_publisher_id ? (c.awin_direct_programs ?? []).filter(k => !awinOk(c, k)) : []);

function AwinCheck({ creator, programs, onSaved, missing }) {
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const direct = programs.filter(p => p.settlement === 'direct');
  if (!creator.awin_publisher_id || !direct.length) return null;

  async function set(key, verified) {
    setBusy(key); setMsg(null);
    try {
      const { creator: saved } = await api({ action: 'verifyAwin', id: creator.id, program: key, verified });
      onSaved(saved);
    } catch (e) { setMsg(e.message); } finally { setBusy(''); }
  }

  return (
    <div className="cpa-field" style={{ gap: 10 }}>
      <span>Eigene Awin-ID</span>
      <div className="cpa-row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <code style={{ fontSize: 15, fontWeight: 700, background: '#F1F5F9', borderRadius: 8, padding: '6px 10px' }}>{creator.awin_publisher_id}</code>
        <button type="button" className="cpa-iconbtn" aria-label="Awin-ID kopieren" onClick={() => navigator.clipboard?.writeText(creator.awin_publisher_id)}><Copy size={17} aria-hidden="true" /></button>
      </div>
      {direct.map(p => {
        const ticked = (creator.awin_direct_programs ?? []).includes(p.key);
        const ok = awinOk(creator, p.key);
        const tone = ok ? { c: '#047857', bg: '#ECFDF5', t: 'Bestätigt – Klicks laufen mit seiner ID' }
          : ticked ? { c: '#B45309', bg: '#FFFBEB', t: 'Zu prüfen – Klicks laufen noch über deine ID' }
          : { c: '#64748B', bg: '#F1F5F9', t: 'Vom Creator nicht angehakt' };
        return (
          <div key={p.key} className="cpa-awin">
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{p.label}</div>
              <span style={{ display: 'inline-block', marginTop: 4, fontSize: 12.5, fontWeight: 600, color: tone.c, background: tone.bg, borderRadius: 6, padding: '3px 8px' }}>{tone.t}</span>
            </div>
            {ok
              ? <button type="button" className="cpa-btn cpa-btn-ghost" onClick={() => set(p.key, false)} disabled={!!busy}>{busy === p.key ? '…' : 'Zurücknehmen'}</button>
              : <button type="button" className="cpa-btn cpa-btn-dark" onClick={() => set(p.key, true)} disabled={!!busy || missing}><Check size={16} aria-hidden="true" />{busy === p.key ? 'Speichert…' : 'Annahme bestätigt'}</button>}
          </div>
        );
      })}
      <span className="cpa-sub" style={{ fontWeight: 400 }}>
        {missing
          ? 'Bitte zuerst supabase/creator-hinweise-awin.sql in Supabase ausführen.'
          : 'Lass dir einen Screenshot aus dem Awin-Konto des Creators schicken, auf dem der Partner als „aktiv“ steht. Erst dann bestätigen.'}
      </span>
      {msg && <p className="cpa-msg" role="alert">{msg}</p>}
    </div>
  );
}

// ── Hauptkomponente ──────────────────────────────────────────────────────────
export default function CreatorProgramClient({ billing = {}, initialCreditNotes = [], initialCreators, initialCommissions, initialPayouts, initialPrograms, awinReady, initialLastSync = null, setupMissing, awinCheckMissing = false }) {
  const [lastSync, setLastSync] = useState(initialLastSync);
  const [tab, setTab] = useState('creators');
  const [creators, setCreators] = useState(initialCreators);
  const [commissions, setCommissions] = useState(initialCommissions);
  const [payouts, setPayouts] = useState(initialPayouts);
  const [creditNotes, setCreditNotes] = useState(initialCreditNotes);
  const noteFor = payoutId => creditNotes.find(n => n.payout_id === payoutId) ?? null;
  const [programs, setPrograms] = useState(initialPrograms);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState(null);

  const byId = useMemo(() => new Map(creators.map(c => [c.id, c])), [creators]);
  const programLabel = k => programs.find(p => p.key === k)?.label ?? (k || '–');
  const openPayouts = payouts.filter(p => p.status === 'requested');
  const filtered = creators.filter(c => !query || `${c.display_name} ${c.ref_code ?? ''}`.toLowerCase().includes(query.toLowerCase()));
  const sel = selected ? byId.get(selected) : null;

  function mergeCreator(saved) {
    setCreators(list => list.map(c => (c.id === saved.id ? { ...c, ...saved, commission_share: Number(saved.commission_share ?? c.commission_share) } : c)));
  }

  async function quickToggle(c, on) {
    setNote(null);
    try {
      const { creator } = await api({ action: 'updateCreator', id: c.id, partner_enabled: on });
      mergeCreator(creator);
    } catch (e) { setNote({ ok: false, text: `${c.display_name}: ${e.message}` }); setSelected(c.id); }
  }

  async function quickShare(c, value) {
    if (String(value) === String(c.commission_share)) return;
    try {
      const { creator } = await api({ action: 'updateCreator', id: c.id, commission_share: value });
      mergeCreator(creator);
    } catch (e) { setNote({ ok: false, text: e.message }); }
  }

  // Buchungen
  const [form, setForm] = useState({ creator_id: '', program_key: '', partner_commission: '', booked_at: '', status: 'pending', note: '' });
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  async function addCommission(e) {
    e.preventDefault();
    setBusy('add'); setNote(null);
    try {
      const { commission } = await api({ action: 'addCommission', ...form });
      setCommissions(l => [commission, ...l]);
      setForm(f => ({ ...f, partner_commission: '', note: '' }));
      setShowForm(false);
      setNote({ ok: true, text: 'Buchung eingetragen.' });
    } catch (err) { setNote({ ok: false, text: err.message }); } finally { setBusy(''); }
  }

  async function setCommissionStatus(c, status) {
    try {
      const { commission } = await api({ action: 'updateCommission', id: c.id, status });
      setCommissions(l => l.map(x => (x.id === c.id ? commission : x)));
    } catch (e) { setNote({ ok: false, text: e.message }); }
  }

  async function deleteCommission(c) {
    if (!window.confirm('Diese Buchung löschen?')) return;
    try {
      await api({ action: 'deleteCommission', id: c.id });
      setCommissions(l => l.filter(x => x.id !== c.id));
    } catch (e) { setNote({ ok: false, text: e.message }); }
  }

  async function syncAwin(days) {
    setBusy('sync'); setNote(null);
    try {
      const r = await api({ action: 'awinSync', days });
      const other = (r.other ?? []).map(o => `${o.count}× Händler ${o.advertiserId}${o.site ? ` (${o.site})` : ''}`).join(', ');
      setNote({ ok: true, text: `Awin: ${r.total} Transaktionen geprüft, ${r.created} neu, ${r.updated} aktualisiert.${r.skipped ? ` Ohne Creator-Bezug (gehören dir): ${other || r.skipped}.` : ''} Seite neu laden, um alle Zahlen zu sehen.` });
      setLastSync({ ran_at: new Date().toISOString(), trigger: 'manual', ok: true, total: r.total, created: r.created, updated: r.updated });
    } catch (e) { setNote({ ok: false, text: e.message }); } finally { setBusy(''); }
  }

  async function setPayout(p, status) {
    const ok = status === 'paid'
      ? window.confirm(`${eur(p.amount)} an ${byId.get(p.creator_id)?.display_name ?? 'Creator'} als überwiesen markieren?`)
      : window.confirm('Auszahlung ablehnen? Das Guthaben wird wieder auszahlbar.');
    if (!ok) return;
    try {
      const r = await api({ action: 'updatePayout', id: p.id, status });
      setPayouts(l => l.map(x => (x.id === p.id ? r.payout : x)));
      if (r.creditNote) {
        setCreditNotes(l => [...l, { ...r.creditNote, payout_id: p.id }]);
        setNote({ ok: true, text: `Gutschrift ${r.creditNote.number} erstellt und an den Creator geschickt.` });
      } else if (r.creditNoteError) {
        setNote({ ok: false, text: `Als überwiesen markiert. Gutschrift noch nicht erstellt: ${r.creditNoteError}` });
      }
    } catch (e) { setNote({ ok: false, text: e.message }); }
  }

  async function sendCreditNote(p) {
    const existing = noteFor(p.id);
    if (existing && !window.confirm(`Gutschrift ${existing.number} noch einmal per E-Mail an den Creator senden?`)) return;
    setBusy(`cn-${p.id}`); setNote(null);
    try {
      const { creditNote } = await api({ action: 'sendCreditNote', payoutId: p.id });
      setCreditNotes(l => [...l.filter(n => n.payout_id !== p.id), { ...creditNote, payout_id: p.id }]);
      setNote({ ok: true, text: `Gutschrift ${creditNote.number} wurde per E-Mail verschickt.` });
    } catch (e) { setNote({ ok: false, text: e.message }); } finally { setBusy(''); }
  }

  // Programme
  const [progForm, setProgForm] = useState({ key: '', label: '', providers: '', merchant_ids: '' });
  async function saveProgram(row) {
    setBusy(`p-${row.key}`); setNote(null);
    try {
      const { program } = await api({ action: 'saveProgram', ...row });
      setPrograms(l => (l.some(p => p.key === program.key) ? l.map(p => (p.key === program.key ? program : p)) : [...l, program]));
      setNote({ ok: true, text: `${program.label} gespeichert.` });
      return true;
    } catch (e) { setNote({ ok: false, text: e.message }); return false; } finally { setBusy(''); }
  }

  const shownCommissions = commissions.filter(c => statusFilter === 'all' || c.status === statusFilter);
  const sums = {
    pending: commissions.filter(c => c.status === 'pending').reduce((s, c) => s + Number(c.creator_amount), 0),
    approved: commissions.filter(c => c.status === 'approved').reduce((s, c) => s + Number(c.creator_amount), 0),
    partner: commissions.filter(c => c.status !== 'declined').reduce((s, c) => s + Number(c.partner_commission), 0),
  };

  const TABS = [
    { id: 'creators', label: 'Creator', badge: creators.filter(c => awinOpen(c).length).length || null },
    { id: 'bookings', label: 'Buchungen', badge: commissions.filter(c => c.status === 'pending').length || null },
    { id: 'payouts', label: 'Auszahlungen', badge: openPayouts.length || null },
    { id: 'programs', label: 'Partnerprogramme' },
    { id: 'report', label: 'Partner-Bericht' },
  ];

  return (
    <div className="cpa">
      <style>{CSS}</style>
      <div className="cpa-row cpa-between" style={{ alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="cpa-h1">Creator-Programm</h1>
          <p className="cpa-muted">Freischaltung, Beteiligung und Partnerprogramme pro Creator festlegen.</p>
        </div>
        <label className="cpa-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="Creator suchen" aria-label="Creator suchen" value={query} onChange={e => { setQuery(e.target.value); setTab('creators'); }} />
        </label>
      </div>

      {setupMissing && (
        <div className="cpa-alert" role="alert"><Info size={18} aria-hidden="true" />Die Datenbank ist noch nicht vorbereitet. Bitte <code>supabase/creator-programm.sql</code> im Supabase SQL-Editor ausführen.</div>
      )}

      <nav className="cpa-tabs" aria-label="Bereiche">
        {TABS.map(t => (
          <button key={t.id} type="button" className={`cpa-tab${tab === t.id ? ' is-on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            {t.label}{t.badge ? <span className="cpa-badge">{t.badge}</span> : null}
          </button>
        ))}
      </nav>

      {note && <p className={`cpa-msg${note.ok ? ' is-ok' : ''}`} role="status">{note.text}</p>}

      {tab === 'creators' && (
        <div className={`cpa-layout${sel ? ' has-editor' : ''}`}>
          <section className="cpa-card" style={{ overflow: 'hidden', minWidth: 0 }}>
            <div className="cpa-tablewrap">
              <table className="cpa-table">
                <thead><tr><th>Creator</th><th>Status</th><th>Beteiligung</th><th className="cpa-col-prog">Programme</th><th className="r">Klicks 30 T.</th><th className="r">Offen</th></tr></thead>
                <tbody>
                  {filtered.length === 0 && <tr><td colSpan={6} className="cpa-empty">Keine Creator gefunden.</td></tr>}
                  {filtered.map(c => {
                    const progs = programs.filter(p => p.active && c.program_shares?.[p.key]?.enabled !== false);
                    return (
                      <tr key={c.id} className={selected === c.id ? 'is-sel' : ''}>
                        <td>
                          <button type="button" className="cpa-who" onClick={() => setSelected(c.id)}>
                            <Avatar c={c} />
                            <span style={{ minWidth: 0 }}>
                              <span className="cpa-name">{c.display_name}</span>
                              <span className="cpa-sub">{c.ref_code ? `ref=${c.ref_code}` : 'kein Ref-Code'}{c.status !== 'published' ? ` · ${c.status}` : ''}{c.partner_enabled && !c.terms_accepted_at ? ' · Bedingungen offen' : ''}{c.awin_publisher_id ? ` · eigene Awin-ID ${c.awin_publisher_id}${c.awin_direct_programs?.length ? ` (${c.awin_direct_programs.join(', ')})` : ''}` : ''}</span>
                              {awinOpen(c).length > 0 && <span className="cpa-awin-flag">Awin-ID prüfen</span>}
                            </span>
                          </button>
                        </td>
                        <td><Toggle on={!!c.partner_enabled} onChange={on => quickToggle(c, on)} label={`Freischaltung ${c.display_name}`} /></td>
                        <td>
                          <span className="cpa-pct">
                            <input key={c.commission_share} className="cpa-input cpa-num" inputMode="decimal" defaultValue={c.commission_share} aria-label={`Beteiligung ${c.display_name} in Prozent`}
                              onBlur={e => quickShare(c, e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
                            <span>%</span>
                          </span>
                        </td>
                        <td className="cpa-col-prog"><div className="cpa-chips">{c.partner_enabled ? progs.map(p => <span key={p.key} className="cpa-chip">{p.label}</span>) : <span className="cpa-sub">–</span>}</div></td>
                        <td className="r">{num(c.clicks30)}<span className="cpa-sub" style={{ display: 'block' }}>{num(c.visits30)} Besuche</span></td>
                        <td className="r" style={{ fontWeight: 600 }}>{eur(c.open)}{c.pending > 0 && <span className="cpa-sub" style={{ display: 'block', fontWeight: 400 }}>{eur(c.pending)} ausstehend</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="cpa-foot"><Info size={16} aria-hidden="true" />Beteiligung = Anteil des Creators an der Provision, die ApeAround vom Partner erhält.</p>
          </section>
          {sel && <CreatorEditor key={sel.id} creator={sel} programs={programs} onSaved={mergeCreator} onClose={() => setSelected(null)} awinCheckMissing={awinCheckMissing} />}
        </div>
      )}

      {tab === 'bookings' && (
        <section className="cpa-stack" style={{ gap: 16 }}>
          <div className="cpa-kpis">
            <div className="cpa-card cpa-kpi"><span className="cpa-sub">Provision von Partnern</span><strong>{eur(sums.partner)}</strong></div>
            <div className="cpa-card cpa-kpi"><span className="cpa-sub">Creator-Anteil ausstehend</span><strong>{eur(sums.pending)}</strong></div>
            <div className="cpa-card cpa-kpi"><span className="cpa-sub">Creator-Anteil bestätigt</span><strong>{eur(sums.approved)}</strong></div>
          </div>
          <div className="cpa-card cpa-pad cpa-row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="cpa-btn cpa-btn-dark" onClick={() => syncAwin(31)} disabled={busy === 'sync' || !awinReady}><RefreshCw size={17} aria-hidden="true" />{busy === 'sync' ? 'Gleiche ab…' : 'Awin abgleichen (31 Tage)'}</button>
            <button type="button" className="cpa-btn cpa-btn-ghost" onClick={() => syncAwin(90)} disabled={busy === 'sync' || !awinReady}>90 Tage</button>
            <button type="button" className="cpa-btn cpa-btn-ghost" onClick={() => setShowForm(v => !v)}><Plus size={17} aria-hidden="true" />Buchung eintragen</button>
            <label className="cpa-row" style={{ gap: 8, marginLeft: 'auto' }}>
              <span className="cpa-sub">Status</span>
              <select className="cpa-input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">Alle</option><option value="pending">Ausstehend</option><option value="approved">Bestätigt</option><option value="declined">Storniert</option>
              </select>
            </label>
            {awinReady && (
              <p className="cpa-sub" style={{ width: '100%', margin: 0 }}>
                {lastSync
                  ? <>Letzter Abgleich: {new Date(lastSync.ran_at).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })} Uhr ({lastSync.trigger === 'cron' ? 'automatisch' : 'von Hand'}){lastSync.ok === false ? ` – Fehler: ${String(lastSync.error ?? '').replace(/\.$/, '')}` : ''}. </>
                  : null}
                {lastSync?.trigger === 'cron'
                  ? 'Der Abgleich läuft zusätzlich jede Nacht automatisch.'
                  : <>Läuft zusätzlich jede Nacht automatisch, sobald <code>supabase/creator-awin-abgleich.sql</code> ausgeführt ist.</>}
              </p>
            )}
            {!awinReady && <p className="cpa-sub" style={{ width: '100%', margin: 0 }}>Für den automatischen Abgleich in Vercel die Umgebungsvariable <code>AWIN_API_TOKEN</code> setzen (Awin → API-Zugang). Bis dahin Buchungen von Hand eintragen.</p>}
          </div>

          {showForm && (
            <form className="cpa-card cpa-pad cpa-formgrid" onSubmit={addCommission}>
              <label className="cpa-field"><span>Creator</span>
                <select className="cpa-input" required value={form.creator_id} onChange={e => setForm(f => ({ ...f, creator_id: e.target.value }))}>
                  <option value="">Bitte wählen</option>
                  {creators.filter(c => c.partner_enabled).map(c => <option key={c.id} value={c.id}>{c.display_name}</option>)}
                </select>
              </label>
              <label className="cpa-field"><span>Programm</span>
                <select className="cpa-input" value={form.program_key} onChange={e => setForm(f => ({ ...f, program_key: e.target.value }))}>
                  <option value="">Ohne</option>
                  {programs.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
                </select>
              </label>
              <label className="cpa-field"><span>Provision vom Partner (€)</span>
                <input className="cpa-input" required inputMode="decimal" value={form.partner_commission} onChange={e => setForm(f => ({ ...f, partner_commission: e.target.value }))} placeholder="z. B. 64,20" />
              </label>
              <label className="cpa-field"><span>Gebucht am</span>
                <input className="cpa-input" type="date" value={form.booked_at} onChange={e => setForm(f => ({ ...f, booked_at: e.target.value }))} />
              </label>
              <label className="cpa-field"><span>Status</span>
                <select className="cpa-input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="pending">Ausstehend</option><option value="approved">Bestätigt</option>
                </select>
              </label>
              <label className="cpa-field"><span>Notiz</span>
                <input className="cpa-input" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="z. B. Awin-ID 123456" />
              </label>
              <div className="cpa-row" style={{ gap: 10, gridColumn: '1/-1' }}>
                <button type="submit" className="cpa-btn cpa-btn-dark" disabled={busy === 'add'}>{busy === 'add' ? 'Speichert…' : 'Eintragen'}</button>
                <span className="cpa-sub">Der Anteil wird mit dem Satz des Creators für dieses Programm berechnet.</span>
              </div>
            </form>
          )}

          <div className="cpa-card" style={{ overflow: 'hidden' }}>
            <div className="cpa-tablewrap">
              <table className="cpa-table">
                <thead><tr><th>Datum</th><th>Creator</th><th>Programm</th><th className="r">Partner</th><th className="r">Anteil</th><th className="r">Creator</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {shownCommissions.length === 0 && <tr><td colSpan={8} className="cpa-empty">Noch keine Buchungen.</td></tr>}
                  {shownCommissions.map(c => (
                    <tr key={c.id}>
                      <td>{date(c.booked_at)}<span className="cpa-sub" style={{ display: 'block' }}>{c.source === 'awin' ? `Awin ${c.external_id}` : 'von Hand'}</span></td>
                      <td>{byId.get(c.creator_id)?.display_name ?? '–'}</td>
                      <td>{programLabel(c.program_key)}</td>
                      <td className="r">{eur(c.partner_commission)}</td>
                      <td className="r">{num(c.share_percent)} %</td>
                      <td className="r" style={{ fontWeight: 600 }}>{eur(c.creator_amount)}</td>
                      <td>
                        {c.payout_id ? <span className="cpa-pill is-approved">In Auszahlung</span> : (
                          <select className="cpa-input cpa-small" value={c.status} aria-label="Status" onChange={e => setCommissionStatus(c, e.target.value)}>
                            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="r">{c.source === 'manual' && !c.payout_id && <button type="button" className="cpa-iconbtn" aria-label="Buchung löschen" onClick={() => deleteCommission(c)}><Trash2 size={17} aria-hidden="true" /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {tab === 'payouts' && (
        <section className="cpa-card" style={{ overflow: 'hidden' }}>
          <div className="cpa-tablewrap">
            <table className="cpa-table">
              <thead><tr><th>Creator</th><th>Auszahlungsdaten</th><th>Angefordert</th><th className="r">Betrag</th><th>Status</th><th>Gutschrift</th><th className="r">Aktion</th></tr></thead>
              <tbody>
                {payouts.length === 0 && <tr><td colSpan={7} className="cpa-empty">Noch keine Auszahlungen angefordert.</td></tr>}
                {payouts.map(p => {
                  const c = byId.get(p.creator_id);
                  const b = billing[p.creator_id];
                  const cn = noteFor(p.id);
                  return (
                    <tr key={p.id}>
                      <td><span className="cpa-name">{c?.display_name ?? '–'}</span>{c?.contact_email && <a className="cpa-sub" href={`mailto:${c.contact_email}`} style={{ display: 'block' }}>{c.contact_email}</a>}</td>
                      <td className="cpa-bill">
                        {p.status !== 'requested' ? <span className="cpa-sub">{cn ? 'siehe Gutschrift' : '–'}</span> : billingComplete(b) ? (
                          <>
                            <span className="cpa-name" style={{ fontSize: 13 }}>{b.account_holder}</span>
                            <button type="button" className="cpa-iban" title="IBAN kopieren" onClick={() => navigator.clipboard?.writeText(b.iban)}>{formatIban(b.iban)}<Copy size={13} aria-hidden="true" /></button>
                            <span className="cpa-sub">{VAT_STATUS[b.vat_status]?.short} · {b.tax_number || b.vat_id}</span>
                            <span className="cpa-sub">{b.full_name}, {b.street}, {b.zip} {b.city}</span>
                          </>
                        ) : <span className="cpa-warn"><AlertTriangle size={14} aria-hidden="true" />Noch nicht eingetragen</span>}
                      </td>
                      <td>{date(p.requested_at)}</td>
                      <td className="r" style={{ fontWeight: 600 }}>{eur(p.amount)}</td>
                      <td><span className={`cpa-pill is-${p.status}`}>{p.status === 'paid' ? `Überwiesen ${date(p.paid_at)}` : p.status === 'rejected' ? 'Abgelehnt' : 'Offen'}</span></td>
                      <td>
                        {cn ? (
                          <span className="cpa-cn">
                            <a href={`/api/admin/credit-notes/${cn.id}`} target="_blank" rel="noopener noreferrer"><FileText size={15} aria-hidden="true" />{cn.number}</a>
                            <span className="cpa-sub">{cn.sent_at ? `gesendet ${date(cn.sent_at)}` : 'wird gesendet …'}</span>
                            <button type="button" className="cpa-linkbtn" disabled={busy === `cn-${p.id}`} onClick={() => sendCreditNote(p)}><Send size={13} aria-hidden="true" />{busy === `cn-${p.id}` ? 'Sendet …' : 'Erneut senden'}</button>
                          </span>
                        ) : p.status === 'paid' ? (
                          <button type="button" className="cpa-btn cpa-btn-ghost cpa-btn-s" disabled={busy === `cn-${p.id}`} onClick={() => sendCreditNote(p)}><FileText size={15} aria-hidden="true" />{busy === `cn-${p.id}` ? 'Moment …' : 'Erstellen & senden'}</button>
                        ) : <span className="cpa-sub">{p.status === 'requested' ? 'entsteht beim Überweisen' : '–'}</span>}
                      </td>
                      <td className="r">
                        {p.status === 'requested' && (
                          <span className="cpa-row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                            <button type="button" className="cpa-btn cpa-btn-dark cpa-btn-s" disabled={!billingComplete(b)} title={billingComplete(b) ? undefined : 'Der Creator hat noch keine Auszahlungsdaten eingetragen'} onClick={() => setPayout(p, 'paid')}><Check size={16} aria-hidden="true" />Überwiesen</button>
                            <button type="button" className="cpa-btn cpa-btn-ghost cpa-btn-s" onClick={() => setPayout(p, 'rejected')}><Ban size={16} aria-hidden="true" />Ablehnen</button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="cpa-foot"><Info size={16} aria-hidden="true" />Die Überweisung machst du selbst an die angezeigte IBAN. Danach auf „Überwiesen“ klicken: Dann entsteht automatisch eine fortlaufend nummerierte Gutschrift (PDF), die per E-Mail an den Creator geht. Gutschriften werden nicht gelöscht – bitte zusätzlich für deine Buchhaltung ablegen.</p>
        </section>
      )}

      {tab === 'report' && <PartnerReport programs={programs} />}

      {tab === 'programs' && (
        <section className="cpa-stack" style={{ gap: 16 }}>
          <div className="cpa-progs">
            {programs.map(p => <ProgramCard key={p.key} program={p} busy={busy === `p-${p.key}`} onSave={saveProgram} />)}
          </div>
          <form className="cpa-card cpa-pad cpa-formgrid" onSubmit={async e => { e.preventDefault(); if (await saveProgram({ ...progForm, active: true })) setProgForm({ key: '', label: '', providers: '', merchant_ids: '' }); }}>
            <h2 className="cpa-h2" style={{ gridColumn: '1/-1' }}>Programm hinzufügen</h2>
            <label className="cpa-field"><span>Schlüssel</span><input className="cpa-input" required value={progForm.key} onChange={e => setProgForm(f => ({ ...f, key: e.target.value }))} placeholder="z. B. roadsurfer" /></label>
            <label className="cpa-field"><span>Name</span><input className="cpa-input" required value={progForm.label} onChange={e => setProgForm(f => ({ ...f, label: e.target.value }))} placeholder="z. B. roadsurfer" /></label>
            <label className="cpa-field"><span>Anbieter in /go/…</span><input className="cpa-input" value={progForm.providers} onChange={e => setProgForm(f => ({ ...f, providers: e.target.value }))} placeholder="kommagetrennt, z. B. roadsurfer" /></label>
            <label className="cpa-field"><span>Awin-Merchant-IDs</span><input className="cpa-input" value={progForm.merchant_ids} onChange={e => setProgForm(f => ({ ...f, merchant_ids: e.target.value }))} placeholder="z. B. 12345" /></label>
            <div className="cpa-row" style={{ gap: 10, gridColumn: '1/-1' }}>
              <button type="submit" className="cpa-btn cpa-btn-dark"><Plus size={17} aria-hidden="true" />Hinzufügen</button>
              <span className="cpa-sub">Zuordnung zum Creator läuft über den Ref-Code (Awin: clickref).</span>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

function ProgramCard({ program, busy, onSave }) {
  const [row, setRow] = useState({ ...program, providers: program.providers.join(', '), merchant_ids: program.merchant_ids.join(', ') });
  const Icon = PROGRAM_ICON[program.key] ?? Globe;
  return (
    <div className="cpa-card cpa-pad cpa-stack" style={{ gap: 12 }}>
      <div className="cpa-row cpa-between">
        <span className="cpa-row" style={{ gap: 10 }}><Icon size={20} aria-hidden="true" style={{ color: '#0369A1' }} /><strong>{program.label}</strong></span>
        <label className="cpa-row" style={{ gap: 8, minHeight: 44 }}>
          <input
            type="checkbox"
            className="cpa-check"
            checked={row.active}
            disabled={busy}
            aria-label={`${program.label} aktiv`}
            onChange={async e => {
              // Schalter speichert sofort – vorher ging die Änderung beim Neuladen verloren
              const active = e.target.checked;
              const next = { ...row, active };
              setRow(next);
              const ok = await onSave(next);
              if (!ok) setRow(r => ({ ...r, active: !active }));
            }}
          />
          <span className={`cpa-pill ${row.active ? 'is-approved' : 'is-rejected'}`}>{row.active ? 'aktiv' : 'aus'}</span>
        </label>
      </div>
      <label className="cpa-field"><span>Name</span><input className="cpa-input" value={row.label} onChange={e => setRow(r => ({ ...r, label: e.target.value }))} /></label>
      <label className="cpa-field"><span>Anbieter in /go/…</span><input className="cpa-input" value={row.providers} onChange={e => setRow(r => ({ ...r, providers: e.target.value }))} /></label>
      <label className="cpa-field"><span>Awin-Merchant-IDs</span><input className="cpa-input" value={row.merchant_ids} onChange={e => setRow(r => ({ ...r, merchant_ids: e.target.value }))} placeholder="für den Abgleich" /></label>
      <label className="cpa-field">
        <span>Abrechnung mit Creatorn</span>
        <select className="cpa-input" value={row.settlement === 'direct' ? 'direct' : 'share'} onChange={e => setRow(r => ({ ...r, settlement: e.target.value }))}>
          <option value="share">Beteiligung über ApeAround</option>
          <option value="direct">Creator rechnet mit eigener Awin-ID ab</option>
        </select>
      </label>
      {row.settlement === 'direct' && (
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: '#64748B' }}>Klicks von Creatorn laufen mit deren eigener Awin-ID. Der Partner zahlt direkt an den Creator, ApeAround verdient an diesen Klicks nichts.</p>
      )}
      <button type="button" className="cpa-btn cpa-btn-ghost" disabled={busy} onClick={() => onSave(row)}>{busy ? 'Speichert…' : 'Speichern'}</button>
    </div>
  );
}

const CSS = `
.cpa{display:flex;flex-direction:column;gap:20px;color:#0F172A}
.cpa *{box-sizing:border-box}
.cpa-h1{margin:0 0 6px;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(20px,2.5vw,26px);font-weight:800;letter-spacing:-.02em}
.cpa-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:17px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cpa-muted{margin:0;color:#475569;font-size:14px}
.cpa-sub{font-size:12.5px;color:#64748B;font-weight:400}
.cpa-bill{min-width:220px}
.cpa-bill > *{display:block}
.cpa-iban{display:inline-flex!important;align-items:center;gap:6px;margin:2px 0;padding:2px 6px;border:1px dashed #CBD5E1;border-radius:6px;background:#F8FAFC;color:#0F172A;font:600 12.5px/1.4 ui-monospace,Menlo,monospace;cursor:copy;white-space:nowrap}
.cpa-warn{display:inline-flex;align-items:center;gap:5px;color:#B45309;font-size:12.5px;font-weight:600}
.cpa-cn{display:flex;flex-direction:column;gap:2px;min-width:140px}
.cpa-cn a{display:inline-flex;align-items:center;gap:5px;color:#0369A1;font-weight:700;font-size:13px;text-decoration:none}
.cpa-cn a:hover{text-decoration:underline}
.cpa-linkbtn{display:inline-flex;align-items:center;gap:4px;padding:2px 0;border:0;background:none;color:#475569;font-size:12.5px;font-weight:600;cursor:pointer;font-family:inherit}
.cpa-linkbtn:disabled{opacity:.5}
.cpa-row{display:flex;align-items:center}
.cpa-between{justify-content:space-between}
.cpa-stack{display:flex;flex-direction:column}
.cpa-card{background:#fff;border:1px solid #E2E8F0;border-radius:16px}
.cpa-pad{padding:18px}
.cpa-search{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid #E2E8F0;border-radius:10px;background:#fff;width:300px;max-width:100%;color:#475569}
.cpa-search input{border:0;background:transparent;font-size:16px;flex:1;outline:none;min-width:0;font-family:inherit}
.cpa-alert{display:flex;gap:10px;align-items:flex-start;background:#FEF3C7;color:#92400E;border-radius:12px;padding:12px 14px;font-size:14px}
.cpa-alert svg{flex-shrink:0;margin-top:2px}
.cpa-tabs{display:flex;gap:24px;border-bottom:1px solid #E2E8F0;overflow-x:auto;scrollbar-width:none}
.cpa-tab{min-height:44px;display:flex;align-items:center;gap:8px;padding:0 2px;border:0;background:none;border-bottom:2px solid transparent;font-family:inherit;font-size:14.5px;font-weight:600;color:#475569;cursor:pointer;white-space:nowrap}
.cpa-tab.is-on{color:#0F172A;border-bottom-color:#0F172A}
.cpa-badge{background:#C2410C;color:#fff;font-size:11.5px;border-radius:99px;padding:2px 7px}
.cpa-msg{margin:0;padding:10px 14px;border-radius:10px;background:#FEE2E2;color:#991B1B;font-size:14px}
.cpa-msg.is-ok{background:#D1FAE5;color:#065F46}
.cpa-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start}
.cpa-layout.has-editor{grid-template-columns:minmax(0,1fr) 380px}
.cpa-tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
.cpa-table{width:100%;border-collapse:collapse;font-size:14px;min-width:760px}
.cpa-table th{padding:12px 14px;text-align:left;font-size:12.5px;color:#475569;font-weight:600;white-space:nowrap}
.cpa-table td{padding:10px 14px;border-top:1px solid #F1F5F9;vertical-align:middle;font-variant-numeric:tabular-nums}
.cpa-table .r{text-align:right}
.cpa-table tr.is-sel td{background:#F0F9FF}
.cpa-empty{text-align:center;color:#64748B;padding:28px!important}
.cpa-who{display:flex;align-items:center;gap:12px;border:0;background:none;padding:4px 0;cursor:pointer;text-align:left;font-family:inherit;min-height:44px}
.cpa-name{display:block;font-weight:600;font-size:14.5px;color:#0F172A;white-space:nowrap}
.cpa-who .cpa-sub{white-space:nowrap}
.has-editor .cpa-col-prog{display:none}
.has-editor .cpa-table{min-width:560px}
.cpa-avatar{border-radius:50%;object-fit:cover;flex-shrink:0}
.cpa-avatar-txt{display:grid;place-items:center;background:#E0F2FE;color:#0369A1;font-weight:700;font-size:14px}
.cpa-toggle{display:inline-flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;position:relative}
.cpa-toggle input{position:absolute;opacity:0;width:1px;height:1px}
.cpa-switch{position:relative;width:44px;height:24px;border-radius:99px;background:#CBD5E1;transition:background .15s;flex-shrink:0}
.cpa-switch span{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.cpa-toggle.is-on .cpa-switch{background:#047857}
.cpa-toggle.is-on .cpa-switch span{left:22px}
.cpa-toggle input:focus-visible+.cpa-switch{outline:2px solid #0EA5E9;outline-offset:2px}
.cpa-toggle-text{font-size:13px;font-weight:600;color:#475569;white-space:nowrap}
.cpa-toggle.is-on .cpa-toggle-text{color:#047857}
.cpa-input{min-height:40px;padding:0 10px;border:1px solid #CBD5E1;border-radius:10px;font-size:16px;font-family:inherit;color:#0F172A;background:#fff;width:100%}
.cpa-input:focus{outline:2px solid #0EA5E9;outline-offset:1px}
.cpa-small{min-height:36px;font-size:14px;width:auto}
.cpa-num{width:64px;text-align:right;font-weight:600}
.cpa-pct{display:inline-flex;align-items:center;gap:6px;font-weight:600}
.cpa-chips{display:flex;gap:6px;flex-wrap:wrap}
.cpa-chip{font-size:12px;font-weight:600;color:#334155;background:#F1F5F9;border-radius:6px;padding:3px 7px;white-space:nowrap}
.cpa-foot{margin:0;padding:12px 14px;border-top:1px solid #F1F5F9;display:flex;gap:8px;align-items:center;font-size:13px;color:#475569}
.cpa-foot svg{flex-shrink:0}
.cpa-editor{padding:20px;display:flex;flex-direction:column;gap:18px;position:sticky;top:84px}
.cpa-awin{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px}
.cpa-awin-flag{display:block;width:fit-content;margin-top:4px;font-size:12px;font-weight:700;color:#B45309;background:#FFFBEB;border:1px solid #FDE68A;border-radius:6px;padding:2px 7px}
.cpa-box{background:#F8FAFC;border-radius:12px;padding:4px 14px;gap:12px}
.cpa-field{display:flex;flex-direction:column;gap:8px;font-size:14px;font-weight:600}
.cpa-field>span:first-child{font-size:13px;color:#334155}
.cpa-range{width:100%;accent-color:#0369A1;height:28px}
.cpa-prog{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #F1F5F9}
.cpa-direct{display:inline-flex;align-items:center;min-height:36px;padding:0 10px;border-radius:8px;background:#ECFDF5;color:#047857;font-size:12.5px;font-weight:700;white-space:nowrap}
.cpa-check{width:22px;height:22px;accent-color:#0369A1;flex-shrink:0}
.cpa-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cpa-btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 16px;border-radius:10px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;border:0;white-space:nowrap}
.cpa-btn:disabled{opacity:.55;cursor:not-allowed}
.cpa-btn-dark{background:#0F172A;color:#fff}
.cpa-btn-ghost{background:#fff;color:#0F172A;border:1px solid #E2E8F0}
.cpa-btn-s{min-height:38px;padding:0 12px;font-size:13px}
.cpa-iconbtn{width:44px;height:44px;display:grid;place-items:center;border:0;background:transparent;border-radius:10px;color:#475569;cursor:pointer}
.cpa-iconbtn:hover{background:#F1F5F9}
.cpa-pill{display:inline-block;font-size:12px;font-weight:600;border-radius:6px;padding:3px 8px;background:#FEF3C7;color:#92400E;white-space:nowrap}
.cpa-pill.is-paid,.cpa-pill.is-approved{background:#D1FAE5;color:#065F46}
.cpa-pill.is-rejected{background:#FEE2E2;color:#991B1B}
.cpa-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cpa-kpi{padding:16px;display:flex;flex-direction:column;gap:6px}
.cpa-kpi strong{font-family:var(--font-heading,Poppins),sans-serif;font-size:22px}
.cpa-formgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.cpa-progs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.cpa code{background:#F1F5F9;border-radius:5px;padding:1px 5px;font-size:13px}
@media (max-width:1100px){.cpa-layout.has-editor{grid-template-columns:1fr}.cpa-editor{position:static;order:-1}}
@media (max-width:760px){.cpa-formgrid{grid-template-columns:1fr}.cpa-kpis{grid-template-columns:1fr}.cpa-search{width:100%}}
`;
