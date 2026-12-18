'use client';

// „Fragen an dich“ im Creator-Bereich: Besucherfragen beantworten.
// Antworten gehen zur Prüfung an ApeAround und erscheinen danach öffentlich.

import { useState } from 'react';
import { MessageCircleQuestion, Send, ExternalLink, Clock, CheckCircle2, XCircle, Loader2, Info, PencilLine } from 'lucide-react';
import { ANSWER_MAX, ANSWER_MIN, QUESTION_STATUS } from '@/lib/creator-questions';

const CONTENT_PATH = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };
const FILTERS = [
  { id: 'new',       label: 'Offen' },
  { id: 'answered',  label: 'Wird geprüft' },
  { id: 'published', label: 'Online' },
  { id: 'rejected',  label: 'Nicht freigegeben' },
];
const ICON = { new: MessageCircleQuestion, answered: Clock, published: CheckCircle2, rejected: XCircle };
const date = d => (d ? new Date(d).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'short' }) : '');

function QuestionCard({ q, token, profileSlug, onSaved }) {
  const [editing, setEditing] = useState(q.status === 'new');
  const [answer, setAnswer] = useState(q.answer ?? '');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const st = QUESTION_STATUS[q.status] ?? QUESTION_STATUS.new;
  const Icon = ICON[q.status] ?? MessageCircleQuestion;
  const sub = q.creator_submissions;
  const subHref = sub?.slug && CONTENT_PATH[sub.type] ? `/${CONTENT_PATH[sub.type]}/${sub.slug}#fragen` : null;
  const len = answer.trim().length;

  async function send(body, kind) {
    setBusy(kind); setErr('');
    try {
      const res = await fetch(`/api/creator-hub/${token}/questions`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: q.id, ...body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Fehler beim Speichern.');
      onSaved(data.question ?? { ...q, status: 'dismissed' });
      setEditing(false);
    } catch (e) { setErr(e.message); } finally { setBusy(''); }
  }

  return (
    <li className={`cqm-item is-${q.status}`}>
      <div className="cqm-top">
        <span className={`cqm-pill is-${st.tone}`}><Icon size={14} aria-hidden="true" />{st.label}</span>
        <span className="cqm-meta">{q.asker_name ? `${q.asker_name} · ` : ''}{date(q.created_at)}</span>
      </div>
      <p className="cqm-q">„{q.question}“</p>
      <p className="cqm-ctx">
        {sub?.title
          ? <>Zu deinem Beitrag {subHref ? <a href={subHref} target="_blank" rel="noopener noreferrer">{sub.title}<ExternalLink size={13} aria-hidden="true" /></a> : <strong>{sub.title}</strong>}</>
          : <>Auf deinem {profileSlug ? <a href={`/creator/${profileSlug}#fragen`} target="_blank" rel="noopener noreferrer">Profil<ExternalLink size={13} aria-hidden="true" /></a> : 'Profil'}</>}
      </p>

      {editing ? (
        <div className="cqm-form">
          <label className="cqm-label" htmlFor={`cqm-a-${q.id}`}>Deine Antwort</label>
          <textarea
            id={`cqm-a-${q.id}`} className="ch-input cqm-ta" rows={4} maxLength={ANSWER_MAX}
            placeholder="Antworte persönlich, so wie du es einer Freundin erzählen würdest. 2–5 Sätze reichen meistens."
            value={answer} onChange={e => setAnswer(e.target.value)}
          />
          <div className="cqm-row">
            <span className={`cqm-count${len > ANSWER_MAX - 100 ? ' is-warn' : ''}`}>{len}/{ANSWER_MAX}</span>
          </div>
          {err && <p className="ch-err" role="alert">{err}</p>}
          <div className="cqm-actions">
            <button type="button" className="ch-btn ch-btn-dark" disabled={!!busy || len < ANSWER_MIN} onClick={() => send({ answer }, 'answer')}>
              {busy === 'answer' ? <><Loader2 size={16} className="cqm-spin" aria-hidden="true" />Wird gesendet…</> : <><Send size={16} aria-hidden="true" />{q.status === 'new' ? 'Antwort senden' : 'Änderung senden'}</>}
            </button>
            {q.status === 'new' ? (
              <button type="button" className="ch-btn ch-btn-ghost" disabled={!!busy} onClick={() => { if (confirm('Diese Frage überspringen? Sie wird nicht beantwortet und verschwindet aus deiner Liste.')) send({ action: 'dismiss' }, 'dismiss'); }}>
                {busy === 'dismiss' ? 'Moment…' : 'Überspringen'}
              </button>
            ) : (
              <button type="button" className="ch-btn ch-btn-ghost" disabled={!!busy} onClick={() => { setAnswer(q.answer ?? ''); setEditing(false); setErr(''); }}>Abbrechen</button>
            )}
          </div>
        </div>
      ) : (
        <>
          {q.answer && (
            <div className="cqm-answer">
              <span className="cqm-label">Deine Antwort</span>
              <p>{q.answer}</p>
            </div>
          )}
          {q.status === 'rejected' && <p className="cqm-note">Diese Antwort haben wir nicht veröffentlicht. Du kannst sie überarbeiten und erneut senden.</p>}
          {q.status === 'answered' && <p className="cqm-note">Wir prüfen deine Antwort kurz. Danach erscheint sie öffentlich.</p>}
          <button type="button" className="ch-link cqm-edit" onClick={() => setEditing(true)}><PencilLine size={15} aria-hidden="true" />Antwort ändern</button>
          {q.status === 'published' && <p className="cqm-hint">Eine geänderte Antwort prüfen wir erneut. Bis dahin ist die Frage nicht sichtbar.</p>}
        </>
      )}
    </li>
  );
}

export default function CreatorQuestionsManager({ token, profileSlug, firstName = '', questions, setQuestions, loading, loadErr, missing }) {
  const counts = Object.fromEntries(FILTERS.map(f => [f.id, questions.filter(q => q.status === f.id).length]));
  // Erst nach dem Laden entscheiden, welcher Filter vorne steht (offene Fragen zuerst)
  const [picked, setFilter] = useState(null);
  const filter = picked ?? (counts.new > 0 ? 'new' : counts.answered > 0 ? 'answered' : counts.published > 0 ? 'published' : 'new');
  const list = questions.filter(q => q.status === filter);
  const onSaved = updated => setQuestions(qs => (updated.status === 'dismissed' ? qs.filter(x => x.id !== updated.id) : qs.map(x => (x.id === updated.id ? { ...x, ...updated } : x))));

  return (
    <section className="ch-card ch-pad cqm" aria-labelledby="cqm-h" id="fragen">
      <style>{CSS}</style>
      <div className="cqm-head">
        <span className="cqm-ic" aria-hidden="true"><MessageCircleQuestion size={20} /></span>
        <div className="cqm-stack">
          <h2 id="cqm-h" className="ch-h2">Fragen an dich</h2>
          <p className="ch-muted">Besucher stellen dir auf deinem Profil und unter deinen Beiträgen Fragen. Deine Antworten erscheinen nach kurzer Prüfung öffentlich – das hilft anderen Reisenden und bei Google.</p>
        </div>
      </div>

      <div className="cqm-filters" role="tablist" aria-label="Fragen filtern">
        {FILTERS.map(f => (
          <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className={`cqm-filter${filter === f.id ? ' is-on' : ''}`} onClick={() => setFilter(f.id)}>
            {f.label}{counts[f.id] > 0 && <span className={`cqm-num${f.id === 'new' ? ' is-hot' : ''}`}>{counts[f.id]}</span>}
          </button>
        ))}
      </div>

      {loading ? <p className="ch-muted">Wird geladen …</p>
        : loadErr ? <p className="ch-err">{loadErr}</p>
        : missing ? <p className="ch-muted">Fragen sind bald verfügbar.</p>
        : list.length === 0 ? (
          <p className="cqm-empty">
            {filter === 'new'
              ? <>Gerade keine offenen Fragen. Teile gern den Link zu deinem Profil – Besucher finden dort den Knopf „Frag {firstName || '…'}“.{profileSlug && <> <a href={`/creator/${profileSlug}#fragen`} target="_blank" rel="noopener noreferrer">Ansehen<ExternalLink size={13} aria-hidden="true" /></a></>}</>
              : 'Hier ist gerade nichts.'}
          </p>
        ) : (
          <ul className="cqm-list">
            {list.map(q => <QuestionCard key={q.id} q={q} token={token} profileSlug={profileSlug} onSaved={onSaved} />)}
          </ul>
        )}

      <p className="ch-note"><Info size={16} aria-hidden="true" />Antworte nur, was du selbst erlebt hast oder sicher weißt. Werbung und Links in Antworten veröffentlichen wir nicht.</p>
    </section>
  );
}

const CSS = `
.cqm{display:flex;flex-direction:column;gap:18px;scroll-margin-top:90px}
.cqm-head{display:flex;gap:14px;align-items:flex-start}
.cqm-ic{flex-shrink:0;display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#E0F2FE;color:#0369A1}
.cqm-stack{display:flex;flex-direction:column;gap:6px;min-width:0}
.cqm-filters{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -4px;padding:2px 4px}
.cqm-filters::-webkit-scrollbar{display:none}
.cqm-filter{flex-shrink:0;display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;color:#475569;font-size:14px;font-weight:600;line-height:1;font-family:inherit;cursor:pointer}
.cqm-filter.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.cqm-num{min-width:20px;height:20px;padding:0 6px;border-radius:999px;display:inline-grid;place-items:center;background:#E2E8F0;color:#0F172A;font-size:12px;font-weight:700}
.cqm-filter.is-on .cqm-num{background:rgba(255,255,255,.2);color:#fff}
.cqm-num.is-hot{background:#0EA5E9;color:#fff}
.cqm-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.cqm-item{padding:18px;border-radius:16px;border:1px solid #E2E8F0;background:#fff}
.cqm-item.is-new{border-color:#7DD3FC;background:#F8FCFF;box-shadow:0 0 0 3px rgba(14,165,233,.08)}
.cqm-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.cqm-pill{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;font-size:12.5px;font-weight:700}
.cqm-pill.is-sky{background:#E0F2FE;color:#0369A1}
.cqm-pill.is-amber{background:#FEF3C7;color:#92400E}
.cqm-pill.is-green{background:#D1FAE5;color:#065F46}
.cqm-pill.is-red{background:#FEE2E2;color:#B91C1C}
.cqm-pill.is-gray{background:#F1F5F9;color:#475569}
.cqm-meta{color:#94A3B8;font-size:13px}
.cqm-q{margin:0 0 6px;color:#0F172A;font-size:16.5px;font-weight:700;line-height:1.5;overflow-wrap:anywhere}
.cqm-ctx{margin:0 0 12px;color:#64748B;font-size:13.5px;line-height:1.5}
.cqm-ctx a,.cqm-empty a{display:inline-flex;align-items:center;gap:3px;color:#0369A1;font-weight:600;text-decoration:none}
.cqm-ctx a:hover,.cqm-empty a:hover{text-decoration:underline}
.cqm-form{display:flex;flex-direction:column;gap:8px}
.cqm-label{color:#0F172A;font-size:13.5px;font-weight:700}
.cqm-ta{min-height:110px;resize:vertical;font-size:16px;line-height:1.55}
.cqm-row{display:flex;justify-content:flex-end}
.cqm-count{color:#94A3B8;font-size:12.5px;font-variant-numeric:tabular-nums}
.cqm-count.is-warn{color:#B45309;font-weight:700}
.cqm-actions{display:flex;gap:10px;flex-wrap:wrap}
.cqm-actions .ch-btn{display:inline-flex;align-items:center;gap:8px}
.cqm-spin{animation:cqmspin 1s linear infinite}
@keyframes cqmspin{to{transform:rotate(360deg)}}
.cqm-answer{padding:12px 14px;border-radius:12px;background:#F8FAFC;border:1px solid #EEF2F7;display:flex;flex-direction:column;gap:4px}
.cqm-answer p{margin:0;color:#334155;font-size:15px;line-height:1.6;white-space:pre-line;overflow-wrap:anywhere}
.cqm-note{margin:10px 0 0;color:#92400E;font-size:13.5px;line-height:1.5}
.cqm-hint{margin:4px 0 0;color:#94A3B8;font-size:12.5px;line-height:1.5}
.cqm-edit{display:inline-flex;align-items:center;gap:6px;margin-top:10px;min-height:36px}
.cqm-empty{margin:0;padding:18px;border-radius:14px;background:#F8FAFC;color:#64748B;font-size:14.5px;line-height:1.6}
@media (max-width:600px){
  .cqm-item{padding:14px}
  .cqm-q{font-size:15.5px}
  .cqm-actions .ch-btn{flex:1;justify-content:center}
}
`;
