'use client';

// Admin: Fragen von Besuchern an Creator und die Antworten der Creator prüfen.
// Erst nach „Freigeben“ erscheinen Frage und Antwort öffentlich.

import { useState } from 'react';
import Link from 'next/link';
import { Check, X, Trash2, ExternalLink, PencilLine } from 'lucide-react';
import { QUESTION_STATUS } from '@/lib/creator-questions';

const CONTENT_PATH = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };
const FILTERS = [
  { id: 'answered',  label: 'Zur Prüfung' },
  { id: 'new',       label: 'Wartet auf Creator' },
  { id: 'published', label: 'Online' },
  { id: 'rejected',  label: 'Abgelehnt' },
];
const TONE = {
  sky: ['#E0F2FE', '#0369A1'], amber: ['#FEF3C7', '#92400E'], green: ['#D1FAE5', '#065F46'], red: ['#FEE2E2', '#B91C1C'], gray: ['#F1F5F9', '#475569'],
};
const when = d => (d ? new Date(d).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');

function Item({ q, onChange, onRemove }) {
  const [edit, setEdit] = useState(false);
  const [question, setQuestion] = useState(q.question);
  const [answer, setAnswer] = useState(q.answer ?? '');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const st = QUESTION_STATUS[q.status] ?? QUESTION_STATUS.new;
  const [bg, fg] = TONE[st.tone] ?? TONE.gray;
  const c = q.creator_profiles;
  const sub = q.creator_submissions;
  const pageHref = sub?.slug && CONTENT_PATH[sub.type] ? `/${CONTENT_PATH[sub.type]}/${sub.slug}#fragen` : c?.slug ? `/creator/${c.slug}#fragen` : null;

  async function patch(body, kind) {
    setBusy(kind); setErr('');
    try {
      const res = await fetch(`/api/admin/creator-questions/${q.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Fehler');
      onChange(data.question); setEdit(false);
    } catch (e) { setErr(e.message); } finally { setBusy(''); }
  }
  async function remove() {
    if (!confirm('Diese Frage endgültig löschen?')) return;
    setBusy('del'); setErr('');
    try {
      const res = await fetch(`/api/admin/creator-questions/${q.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Fehler');
      onRemove(q.id);
    } catch (e) { setErr(e.message); setBusy(''); }
  }
  const edits = edit ? { question, answer } : {};

  return (
    <li className="cqa-item">
      <div className="cqa-top">
        <span className="cqa-pill" style={{ background: bg, color: fg }}>{q.status === 'answered' ? 'Antwort zur Prüfung' : st.label}</span>
        <span className="cqa-meta">
          {c?.display_name && <Link href={`/admin/creator-profiles/${c.id}`}>{c.display_name}</Link>}
          {' · '}{sub?.title ? `zu „${sub.title}“` : 'auf dem Profil'}{' · '}{when(q.created_at)}
        </span>
      </div>
      {edit ? (
        <div className="cqa-edit">
          <label>Frage{q.asker_name ? ` (von ${q.asker_name})` : ''}<textarea rows={2} value={question} onChange={e => setQuestion(e.target.value)} /></label>
          <label>Antwort von {c?.display_name?.split(' ')[0] ?? 'Creator'}<textarea rows={5} value={answer} onChange={e => setAnswer(e.target.value)} /></label>
        </div>
      ) : (
        <>
          <p className="cqa-q"><span>{q.asker_name ? `${q.asker_name} fragt` : 'Frage'}</span>{q.question}</p>
          {q.answer
            ? <div className="cqa-a"><span>Antwort von {c?.display_name?.split(' ')[0] ?? 'Creator'}</span><p>{q.answer}</p></div>
            : <p className="cqa-wait">Noch keine Antwort vom Creator.</p>}
        </>
      )}
      {err && <p className="cqa-err" role="alert">{err}</p>}
      <div className="cqa-actions">
        {q.status !== 'published' && (q.answer || edit) && (
          <button type="button" className="cqa-btn is-green" disabled={!!busy} onClick={() => patch({ status: 'published', ...edits }, 'pub')}><Check size={16} aria-hidden="true" />{busy === 'pub' ? 'Moment…' : 'Freigeben'}</button>
        )}
        {q.status === 'published' && edit && (
          <button type="button" className="cqa-btn is-green" disabled={!!busy} onClick={() => patch(edits, 'save')}><Check size={16} aria-hidden="true" />{busy === 'save' ? 'Moment…' : 'Speichern'}</button>
        )}
        {(q.status === 'answered' || q.status === 'published') && (
          <button type="button" className="cqa-btn is-red" disabled={!!busy} onClick={() => patch({ status: 'rejected' }, 'rej')}><X size={16} aria-hidden="true" />{q.status === 'published' ? 'Offline nehmen' : 'Ablehnen'}</button>
        )}
        {(q.answer || edit) && (
          <button type="button" className="cqa-btn" disabled={!!busy} onClick={() => { setEdit(v => !v); setQuestion(q.question); setAnswer(q.answer ?? ''); }}><PencilLine size={16} aria-hidden="true" />{edit ? 'Abbrechen' : 'Text korrigieren'}</button>
        )}
        {q.status === 'published' && pageHref && <a className="cqa-btn" href={pageHref} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />Ansehen</a>}
        <button type="button" className="cqa-btn is-ghost" disabled={!!busy} onClick={remove} aria-label="Löschen"><Trash2 size={16} aria-hidden="true" /></button>
      </div>
    </li>
  );
}

export default function CreatorQuestionsAdminClient({ initialQuestions = [], missing = false }) {
  const [questions, setQuestions] = useState(initialQuestions);
  const counts = Object.fromEntries(FILTERS.map(f => [f.id, questions.filter(q => q.status === f.id).length]));
  const [picked, setFilter] = useState(null);
  const filter = picked ?? (counts.answered > 0 ? 'answered' : counts.new > 0 ? 'new' : 'published');
  const list = questions.filter(q => q.status === filter);

  if (missing) {
    return <p className="cqa-empty" style={{ padding: 16, borderRadius: 12, background: '#FFF7ED', color: '#9A3412', fontSize: 14 }}>Die Tabelle für Fragen fehlt noch. Bitte <code>supabase/creator-fragen-packliste.sql</code> in Supabase ausführen.</p>;
  }

  return (
    <div className="cqa">
      <style>{CSS}</style>
      <div className="cqa-filters">
        {FILTERS.map(f => (
          <button key={f.id} type="button" className={`cqa-filter${filter === f.id ? ' is-on' : ''}`} onClick={() => setFilter(f.id)}>
            {f.label} <span>{counts[f.id]}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? <p className="cqa-empty">Hier ist gerade nichts.</p> : (
        <ul className="cqa-list">
          {list.map(q => (
            <Item key={q.id} q={q}
              onChange={u => setQuestions(qs => qs.map(x => (x.id === u.id ? { ...x, ...u } : x)))}
              onRemove={id => setQuestions(qs => qs.filter(x => x.id !== id))} />
          ))}
        </ul>
      )}
    </div>
  );
}

const CSS = `
.cqa-filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.cqa-filter{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;color:#475569;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}
.cqa-filter span{min-width:20px;padding:2px 6px;border-radius:999px;background:#F1F5F9;color:#0F172A;font-size:12px}
.cqa-filter.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.cqa-filter.is-on span{background:rgba(255,255,255,.2);color:#fff}
.cqa-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.cqa-item{padding:16px 18px;border-radius:14px;background:#fff;border:1px solid #E2E8F0}
.cqa-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:10px}
.cqa-pill{padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700}
.cqa-meta{color:#64748B;font-size:13px}
.cqa-meta a{color:#0369A1;font-weight:600;text-decoration:none}
.cqa-q{margin:0 0 10px;color:#0F172A;font-size:15.5px;font-weight:700;line-height:1.5;overflow-wrap:anywhere}
.cqa-q span,.cqa-a span{display:block;margin-bottom:2px;color:#64748B;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.cqa-a{padding:12px 14px;border-radius:12px;background:#F8FAFC;border:1px solid #EEF2F7}
.cqa-a p{margin:0;color:#334155;font-size:14.5px;line-height:1.6;white-space:pre-line;overflow-wrap:anywhere}
.cqa-wait{margin:0;color:#94A3B8;font-size:14px}
.cqa-edit{display:flex;flex-direction:column;gap:10px}
.cqa-edit label{display:flex;flex-direction:column;gap:4px;color:#0F172A;font-size:13px;font-weight:700}
.cqa-edit textarea{padding:10px 12px;border-radius:10px;border:1.5px solid #CBD5E1;font:inherit;font-size:15px;font-weight:400;line-height:1.5;resize:vertical}
.cqa-err{margin:10px 0 0;color:#B91C1C;font-size:13.5px}
.cqa-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.cqa-btn{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:10px;border:1.5px solid #E2E8F0;background:#fff;color:#0F172A;font-size:13.5px;font-weight:600;text-decoration:none;cursor:pointer;font-family:inherit}
.cqa-btn:disabled{opacity:.5;cursor:not-allowed}
.cqa-btn.is-green{background:#059669;border-color:#059669;color:#fff}
.cqa-btn.is-red{background:#fff;border-color:#FCA5A5;color:#B91C1C}
.cqa-btn.is-ghost{margin-left:auto;color:#94A3B8}
.cqa-empty{margin:0;color:#64748B;font-size:14px}
`;
