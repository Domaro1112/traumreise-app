'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Lightbulb, Wrench, Bug, Heart, Send, Trash2, ExternalLink, Loader2 } from 'lucide-react';
import { FEEDBACK_KINDS, FEEDBACK_STATUS, kindOf } from '@/lib/creator-feedback';

const ICONS = { idea: Lightbulb, improvement: Wrench, problem: Bug, praise: Heart };
const fmt = d => new Date(d).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const pill = (on) => ({ padding: '6px 13px', borderRadius: '999px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: on ? 700 : 500, background: on ? '#0EA5E9' : '#F1F5F9', color: on ? '#FFFFFF' : '#64748B' });

function Item({ it, onChange, onRemove }) {
  const [reply, setReply] = useState(it.admin_reply ?? '');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const st = FEEDBACK_STATUS[it.status] ?? FEEDBACK_STATUS.new;
  const Icon = ICONS[it.kind] ?? Lightbulb;
  const creator = it.creator_profiles;

  async function patch(body, label) {
    setBusy(label); setNote('');
    try {
      const res = await fetch(`/api/admin/creator-feedback/${it.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Fehler');
      onChange({ ...it, ...d.item });
      if (label === 'reply') setNote(d.mailed ? 'Antwort gespeichert und per E-Mail geschickt.' : 'Antwort gespeichert.');
    } catch (e) { setNote(e.message); }
    finally { setBusy(''); }
  }

  async function remove() {
    if (!confirm('Dieses Feedback löschen?')) return;
    setBusy('del');
    const res = await fetch(`/api/admin/creator-feedback/${it.id}`, { method: 'DELETE' });
    if (res.ok) onRemove(it.id); else { setBusy(''); setNote('Löschen fehlgeschlagen.'); }
  }

  return (
    <article style={{ background: '#FFFFFF', border: it.status === 'new' ? '1.5px solid rgba(14,165,233,0.4)' : '1.5px solid #E2E8F0', borderRadius: '16px', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}><Icon size={15} />{kindOf(it.kind).label}</span>
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 700, color: st.color, background: st.bg }}>{st.label}</span>
        {creator && (
          <Link href={`/admin/creator-profiles/${it.creator_profile_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#0369A1', textDecoration: 'none' }}>
            {creator.profile_image_url && <img src={creator.profile_image_url} alt="" width={22} height={22} style={{ borderRadius: '50%', objectFit: 'cover' }} />}
            {creator.display_name}
          </Link>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#94A3B8' }}>{fmt(it.created_at)}</span>
      </div>
      <p style={{ margin: 0, fontSize: '14.5px', color: '#0F172A', lineHeight: 1.6, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{it.message}</p>
      {it.screenshot_url && (
        <a href={it.screenshot_url} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start', display: 'inline-flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: '#0369A1', textDecoration: 'none' }}>
          <img src={it.screenshot_url} alt="Screenshot" style={{ maxWidth: '240px', maxHeight: '160px', borderRadius: '10px', border: '1px solid #E2E8F0', objectFit: 'cover' }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><ExternalLink size={12} />Screenshot öffnen</span>
        </a>
      )}

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {Object.entries(FEEDBACK_STATUS).map(([key, s]) => (
          <button key={key} type="button" disabled={!!busy} onClick={() => patch({ status: key }, 'status')}
            style={{ padding: '5px 11px', borderRadius: '999px', fontFamily: 'inherit', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
              border: it.status === key ? `1.5px solid ${s.color}` : '1.5px solid #E2E8F0', background: it.status === key ? s.bg : '#FFFFFF', color: it.status === key ? s.color : '#64748B' }}>
            {s.label}
          </button>
        ))}
      </div>

      <textarea value={reply} onChange={e => setReply(e.target.value)} rows={3} placeholder="Antwort an den Creator (geht per E-Mail raus)"
        style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #E2E8F0', fontFamily: 'inherit', fontSize: '14px', resize: 'vertical' }} />
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" disabled={!!busy || !reply.trim() || reply.trim() === (it.admin_reply ?? '')} onClick={() => patch({ reply, status: it.status === 'new' ? 'seen' : it.status }, 'reply')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '10px', border: 'none', background: '#0EA5E9', color: '#FFFFFF', fontFamily: 'inherit', fontSize: '13px', fontWeight: 700, cursor: 'pointer', opacity: (!reply.trim() || reply.trim() === (it.admin_reply ?? '')) ? 0.5 : 1 }}>
          {busy === 'reply' ? <Loader2 size={14} /> : <Send size={14} />}{it.admin_reply ? 'Antwort aktualisieren' : 'Antworten'}
        </button>
        {it.replied_at && <span style={{ fontSize: '12px', color: '#94A3B8' }}>Beantwortet am {fmt(it.replied_at)}</span>}
        <button type="button" onClick={remove} disabled={!!busy} aria-label="Feedback löschen"
          style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '8px 11px', borderRadius: '10px', border: '1.5px solid #FECACA', background: '#FFFFFF', color: '#B91C1C', fontFamily: 'inherit', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
          <Trash2 size={13} />Löschen
        </button>
      </div>
      {note && <p style={{ margin: 0, fontSize: '13px', color: '#047857' }} role="status">{note}</p>}
    </article>
  );
}

export default function CreatorFeedbackAdminClient({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [status, setStatus] = useState('open');
  const [kind, setKind] = useState('all');

  const counts = useMemo(() => ({
    open: items.filter(i => i.status === 'new' || i.status === 'seen' || i.status === 'planned').length,
    new: items.filter(i => i.status === 'new').length,
    all: items.length,
  }), [items]);

  const shown = items.filter(i =>
    (status === 'all' || (status === 'open' ? ['new', 'seen', 'planned'].includes(i.status) : i.status === status)) &&
    (kind === 'all' || i.kind === kind));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" style={pill(status === 'open')} onClick={() => setStatus('open')}>Offen ({counts.open})</button>
        <button type="button" style={pill(status === 'new')} onClick={() => setStatus('new')}>Neu ({counts.new})</button>
        <button type="button" style={pill(status === 'done')} onClick={() => setStatus('done')}>Umgesetzt</button>
        <button type="button" style={pill(status === 'declined')} onClick={() => setStatus('declined')}>Nicht geplant</button>
        <button type="button" style={pill(status === 'all')} onClick={() => setStatus('all')}>Alle ({counts.all})</button>
        <span style={{ width: '1px', height: '22px', background: '#E2E8F0', margin: '0 4px' }} />
        <button type="button" style={pill(kind === 'all')} onClick={() => setKind('all')}>Alle Arten</button>
        {FEEDBACK_KINDS.map(k => <button key={k.key} type="button" style={pill(kind === k.key)} onClick={() => setKind(k.key)}>{k.label}</button>)}
      </div>
      {shown.length === 0 ? (
        <div style={{ padding: '28px', textAlign: 'center', color: '#94A3B8', background: '#FFFFFF', border: '1.5px dashed #E2E8F0', borderRadius: '16px', fontSize: '14px' }}>Hier ist gerade nichts.</div>
      ) : shown.map(it => (
        <Item key={it.id} it={it}
          onChange={n => setItems(list => list.map(x => (x.id === n.id ? { ...x, ...n } : x)))}
          onRemove={id => setItems(list => list.filter(x => x.id !== id))} />
      ))}
    </div>
  );
}
