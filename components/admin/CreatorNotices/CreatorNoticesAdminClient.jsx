'use client';

import { useState } from 'react';
import { Megaphone, Send, Pencil, Trash2, Power, ChevronDown, Check, Clock, X } from 'lucide-react';
import { NOTICE_AUDIENCES, NOTICE_TITLE_MAX, NOTICE_BODY_MAX } from '@/lib/creator-notices-admin';

// ─────────────────────────────────────────────────────────────────────────────
// Admin: Hinweise an Creator anlegen, beenden und sehen, wer sie bestätigt hat
// ─────────────────────────────────────────────────────────────────────────────

const fmt = d => new Date(d).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtTime = d => new Date(d).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const dayValue = d => (d ? new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }) : '');
const inAudience = (a, c) => (a === 'partner' ? c.partner : a === 'awin' ? c.awin : true);
const expired = n => n.ends_at && new Date(n.ends_at) <= new Date();

const TEMPLATES = [
  {
    label: 'Vorlage: CHECK24 und Awin-ID',
    title: 'CHECK24: Awin-ID erst nach der Annahme eintragen',
    body: 'Trag deine Awin-ID bitte erst im Creator-Bereich ein, wenn CHECK24 dich in Awin angenommen hat (Status „aktiv“). Vorher laufen die Links über eine ID, die CHECK24 nicht vergütet, und die Provision geht verloren.\n\nNach dem Eintragen prüfen wir deine Freischaltung kurz. Ein Screenshot aus deinem Awin-Konto hilft uns dabei.',
    audience: 'partner',
  },
];

const EMPTY = { title: '', body: '', audience: 'all', ends_at: '' };

async function call(url, method, body) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Fehler beim Speichern.');
  return data;
}

function Avatar({ c }) {
  const initials = String(c.name || '?').split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase();
  return c.image
    ? <img src={c.image} alt="" width={26} height={26} className="cna-av" />
    : <span className="cna-av cna-av-i" aria-hidden="true">{initials}</span>;
}

function NoticeItem({ n, reads, creators, onEdit, onChange, onRemove }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const targets = creators.filter(c => inAudience(n.audience, c));
  const readBy = new Map(reads.filter(r => r.notice_id === n.id).map(r => [r.creator_id, r.read_at]));
  const done = targets.filter(c => readBy.has(c.id));
  const todo = targets.filter(c => !readBy.has(c.id));
  const live = n.active && !expired(n);
  const state = live ? { t: 'Sichtbar', c: '#047857', bg: '#ECFDF5' } : n.active ? { t: 'Abgelaufen', c: '#64748B', bg: '#F1F5F9' } : { t: 'Beendet', c: '#64748B', bg: '#F1F5F9' };
  const ratio = targets.length ? Math.round((done.length / targets.length) * 100) : 0;

  async function toggle() {
    setBusy('toggle'); setErr('');
    try { const { notice } = await call(`/api/admin/creator-notices/${n.id}`, 'PATCH', { active: !n.active }); onChange(notice); }
    catch (e) { setErr(e.message); } finally { setBusy(''); }
  }
  async function remove() {
    if (!confirm('Diesen Hinweis endgültig löschen? Die Liste, wer ihn gelesen hat, wird mitgelöscht.')) return;
    setBusy('del'); setErr('');
    try { await call(`/api/admin/creator-notices/${n.id}`, 'DELETE'); onRemove(n.id); }
    catch (e) { setErr(e.message); setBusy(''); }
  }

  return (
    <article className={`cna-card cna-item${live ? ' is-live' : ''}`}>
      <div className="cna-row cna-wrap" style={{ gap: 8 }}>
        <span className="cna-pill" style={{ color: state.c, background: state.bg }}>{state.t}</span>
        <span className="cna-pill">{NOTICE_AUDIENCES[n.audience]?.short ?? n.audience}</span>
        <span className="cna-sub">seit {fmt(n.created_at)}{n.ends_at ? ` · bis ${fmt(n.ends_at)}` : ''}</span>
      </div>
      <h3 className="cna-h3">{n.title}</h3>
      <p className="cna-body">{n.body}</p>

      <button type="button" className="cna-progress" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="cna-bar" aria-hidden="true"><span style={{ width: `${ratio}%` }} /></span>
        <span className="cna-progress-t"><strong>{done.length} von {targets.length}</strong> bestätigt</span>
        <ChevronDown size={18} aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .15s', flexShrink: 0 }} />
      </button>
      {open && (
        <div className="cna-who">
          <div>
            <div className="cna-who-h"><Clock size={15} aria-hidden="true" />Noch offen ({todo.length})</div>
            {todo.length ? <ul>{todo.map(c => <li key={c.id}><Avatar c={c} /><span>{c.name}</span></li>)}</ul> : <p className="cna-sub">Alle haben bestätigt.</p>}
          </div>
          <div>
            <div className="cna-who-h"><Check size={15} aria-hidden="true" />Bestätigt ({done.length})</div>
            {done.length ? <ul>{done.map(c => <li key={c.id}><Avatar c={c} /><span>{c.name}</span><span className="cna-sub" style={{ marginLeft: 'auto' }}>{fmtTime(readBy.get(c.id))}</span></li>)}</ul> : <p className="cna-sub">Noch niemand.</p>}
          </div>
        </div>
      )}

      {err && <p className="cna-err" role="alert">{err}</p>}
      <div className="cna-row cna-wrap cna-actions">
        <button type="button" className="cna-btn cna-ghost" onClick={() => onEdit(n)} disabled={!!busy}><Pencil size={16} aria-hidden="true" />Bearbeiten</button>
        <button type="button" className="cna-btn cna-ghost" onClick={toggle} disabled={!!busy}><Power size={16} aria-hidden="true" />{n.active ? 'Beenden' : 'Wieder anzeigen'}</button>
        <button type="button" className="cna-btn cna-danger" onClick={remove} disabled={!!busy}><Trash2 size={16} aria-hidden="true" />Löschen</button>
      </div>
    </article>
  );
}

export default function CreatorNoticesAdminClient({ initialNotices = [], initialReads = [], creators = [] }) {
  const [notices, setNotices] = useState(initialNotices);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const reach = creators.filter(c => inAudience(form.audience, c)).length;

  function edit(n) {
    setEditing(n.id);
    setForm({ title: n.title, body: n.body, audience: n.audience, ends_at: dayValue(n.ends_at) });
    setMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function reset() { setEditing(null); setForm(EMPTY); }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      if (editing) {
        const { notice } = await call(`/api/admin/creator-notices/${editing}`, 'PATCH', form);
        setNotices(list => list.map(n => (n.id === notice.id ? notice : n)));
        setMsg({ ok: true, text: 'Hinweis geändert. Wer ihn schon bestätigt hat, sieht ihn nicht noch einmal.' });
      } else {
        const { notice } = await call('/api/admin/creator-notices', 'POST', form);
        setNotices(list => [notice, ...list]);
        setMsg({ ok: true, text: `Hinweis ist jetzt sichtbar für ${reach} Creator.` });
      }
      reset();
    } catch (err) { setMsg({ ok: false, text: err.message }); } finally { setBusy(false); }
  }

  return (
    <div className="cna">
      <style>{CSS}</style>

      <form className="cna-card cna-form" onSubmit={submit}>
        <div className="cna-row cna-between cna-wrap" style={{ gap: 10 }}>
          <h2 className="cna-h2"><Megaphone size={20} aria-hidden="true" />{editing ? 'Hinweis bearbeiten' : 'Neuer Hinweis'}</h2>
          {!editing && TEMPLATES.map(t => (
            <button key={t.label} type="button" className="cna-link" onClick={() => setForm({ title: t.title, body: t.body, audience: t.audience, ends_at: '' })}>{t.label}</button>
          ))}
          {editing && <button type="button" className="cna-link" onClick={reset}><X size={15} aria-hidden="true" />Abbrechen</button>}
        </div>
        <label className="cna-field">
          <span>Titel</span>
          <input className="cna-input" value={form.title} maxLength={NOTICE_TITLE_MAX} onChange={e => set('title', e.target.value)} placeholder="z. B. Neuer Partner: Eurocamp" required />
        </label>
        <label className="cna-field">
          <span>Text</span>
          <textarea className="cna-input cna-area" value={form.body} maxLength={NOTICE_BODY_MAX} onChange={e => set('body', e.target.value)} rows={5} placeholder="Was sollen die Creator wissen? Links (https://…) werden anklickbar." required />
          <span className="cna-sub" style={{ alignSelf: 'flex-end' }}>{form.body.length} / {NOTICE_BODY_MAX}</span>
        </label>
        <div className="cna-grid2">
          <label className="cna-field">
            <span>An wen?</span>
            <select className="cna-input" value={form.audience} onChange={e => set('audience', e.target.value)}>
              {Object.entries(NOTICE_AUDIENCES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <span className="cna-sub">Erreicht aktuell {reach} Creator.</span>
          </label>
          <label className="cna-field">
            <span>Anzeigen bis (optional)</span>
            <input className="cna-input" type="date" value={form.ends_at} onChange={e => set('ends_at', e.target.value)} />
            <span className="cna-sub">Leer = bis zum Bestätigen.</span>
          </label>
        </div>
        {msg && <p className={msg.ok ? 'cna-ok' : 'cna-err'} role="status">{msg.text}</p>}
        <div className="cna-row" style={{ justifyContent: 'flex-end' }}>
          <button type="submit" className="cna-btn cna-dark" disabled={busy}><Send size={16} aria-hidden="true" />{busy ? 'Speichert…' : editing ? 'Änderungen speichern' : 'Hinweis veröffentlichen'}</button>
        </div>
      </form>

      <section className="cna-list" aria-label="Bisherige Hinweise">
        {notices.length === 0 && <p className="cna-sub" style={{ textAlign: 'center', padding: '24px 0' }}>Noch keine Hinweise.</p>}
        {notices.map(n => (
          <NoticeItem key={n.id} n={n} reads={initialReads} creators={creators} onEdit={edit}
            onChange={nn => setNotices(list => list.map(x => (x.id === nn.id ? nn : x)))}
            onRemove={id => setNotices(list => list.filter(x => x.id !== id))} />
        ))}
      </section>
    </div>
  );
}

const CSS = `
.cna{display:flex;flex-direction:column;gap:20px;max-width:900px}
.cna-card{background:#fff;border:1.5px solid #E2E8F0;border-radius:16px}
.cna-form{padding:20px;display:flex;flex-direction:column;gap:14px}
.cna-row{display:flex;align-items:center}
.cna-between{justify-content:space-between}
.cna-wrap{flex-wrap:wrap}
.cna-h2{margin:0;display:inline-flex;align-items:center;gap:8px;font-size:17px;font-weight:800;color:#0F172A}
.cna-h3{margin:0;font-size:16px;font-weight:700;color:#0F172A;overflow-wrap:anywhere}
.cna-field{display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:600;color:#334155;min-width:0}
.cna-input{min-height:44px;padding:10px 12px;border:1.5px solid #CBD5E1;border-radius:10px;font-family:inherit;font-size:16px;font-weight:400;color:#0F172A;background:#fff;width:100%;box-sizing:border-box}
.cna-input:focus{outline:2px solid #7DD3FC;outline-offset:1px}
.cna-area{resize:vertical;line-height:1.55;min-height:120px}
.cna-grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.cna-sub{font-size:12.5px;color:#64748B;font-weight:400}
.cna-link{display:inline-flex;align-items:center;gap:4px;border:0;background:none;padding:6px 0;min-height:36px;color:#0369A1;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;text-align:left}
.cna-btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 16px;border-radius:10px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;border:0;white-space:nowrap}
.cna-btn:disabled{opacity:.55;cursor:not-allowed}
.cna-dark{background:#0F172A;color:#fff}
.cna-ghost{background:#fff;color:#0F172A;border:1.5px solid #E2E8F0}
.cna-danger{background:#fff;color:#B91C1C;border:1.5px solid #FECACA}
.cna-ok{margin:0;font-size:13.5px;color:#047857}
.cna-err{margin:0;font-size:13.5px;color:#B91C1C}
.cna-list{display:flex;flex-direction:column;gap:12px}
.cna-item{padding:16px 18px;display:flex;flex-direction:column;gap:10px}
.cna-item.is-live{border-color:rgba(14,165,233,.45)}
.cna-pill{font-size:12px;font-weight:700;color:#334155;background:#F1F5F9;border-radius:999px;padding:3px 10px}
.cna-body{margin:0;font-size:14px;line-height:1.6;color:#475569;white-space:pre-line;overflow-wrap:anywhere}
.cna-progress{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:8px 12px;border:1.5px solid #E2E8F0;border-radius:12px;background:#F8FAFC;cursor:pointer;font-family:inherit;color:#334155;font-size:13.5px}
.cna-bar{flex:1;height:8px;border-radius:99px;background:#E2E8F0;overflow:hidden;min-width:60px}
.cna-bar span{display:block;height:100%;background:linear-gradient(90deg,#0EA5E9,#22C55E);border-radius:99px}
.cna-progress-t{white-space:nowrap}
.cna-who{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.cna-who-h{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#334155;margin-bottom:6px}
.cna-who ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.cna-who li{display:flex;align-items:center;gap:8px;font-size:13.5px;color:#0F172A;min-width:0}
.cna-who li span:not(.cna-sub){overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cna-av{width:26px;height:26px;border-radius:50%;object-fit:cover;flex-shrink:0}
.cna-av-i{display:inline-flex;align-items:center;justify-content:center;background:#E0F2FE;color:#0369A1;font-size:11px;font-weight:700}
.cna-actions{gap:8px}
@media (max-width:640px){
  .cna-form{padding:16px}
  .cna-grid2,.cna-who{grid-template-columns:1fr}
  .cna-item{padding:14px}
  .cna-actions .cna-btn{flex:1 1 calc(50% - 8px)}
  .cna-form .cna-dark{width:100%}
}
`;
