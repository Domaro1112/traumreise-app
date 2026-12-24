'use client';

// „Frag …“: freigegebene Fragen und Antworten eines Creators + Formular für eine
// neue Frage. Antworten erscheinen erst nach Antwort des Creators und Freigabe.

import { useRef, useState } from 'react';
import { MessageCircleQuestion, Send, ChevronDown, CheckCircle2, Loader2, ShieldCheck, PenLine, MessageSquareReply, Globe2 } from 'lucide-react';
import { QUESTION_MAX, QUESTION_MIN, NAME_MAX } from '@/lib/creator-questions';

const SHOW = 4;

function Avatar({ src, name, size = 34 }) {
  const letter = String(name ?? '?').trim().slice(0, 1).toUpperCase();
  return src
    ? <img src={src} alt={name ? `Profilbild von ${name}` : 'Profilbild'} width={size} height={size} className="cq-ava" style={{ width: size, height: size }} />
    : <span className="cq-ava cq-ava-empty" style={{ width: size, height: size }} aria-hidden="true">{letter}</span>;
}

export default function CreatorQuestions({
  creatorSlug, creatorName, creatorImage, questions = [], submissionId = null,
  compact = false, examples = [], places = [],
}) {
  const first = String(creatorName ?? '').trim().split(/\s+/)[0] || 'dem Creator';
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(questions.length === 0);
  const [question, setQuestion] = useState('');
  const [name, setName] = useState('');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  const shown = all ? questions : questions.slice(0, SHOW);
  const len = question.trim().length;
  const fieldId = `cq-q-${submissionId ?? 'p'}`;

  // „Beliebte Themen“: Klick schreibt eine Frage ins Fragefeld – „Ziel: Frage“,
  // damit es bei jedem Zielnamen passt (ohne Artikel). Ziel zufällig aus den Lieblingszielen.
  const pool = [...new Set((places ?? []).map(p => String(p ?? '').trim()).filter(Boolean))];
  const lastPlace = useRef('');
  const TOPICS = [
    ['Geheimtipps', 'Was ist dein Geheimtipp dort?', 'Was ist dein Geheimtipp für einen Kurztrip?'],
    ['Beste Reisezeit', 'Wann ist die beste Reisezeit?', 'Wann ist die beste Reisezeit für deine Lieblingsziele?'],
    ['Mit Kindern', 'Ist das auch mit kleinen Kindern gut machbar?', 'Welches deiner Ziele ist mit kleinen Kindern gut machbar?'],
    ['Unterkünfte', 'Welche Unterkunft kannst du empfehlen?', 'Welche Unterkunft hat dir zuletzt richtig gut gefallen?'],
    ['Anreise', 'Wie reist man am besten an – mit Auto oder Bahn?', 'Reist du lieber mit Auto oder Bahn – und warum?'],
    ['Budget', 'Mit welchem Budget sollte man rechnen?', 'Mit welchem Budget planst du einen Kurztrip?'],
  ];
  function topicText(withPlace, fallback) {
    if (!pool.length) return fallback;
    const choices = pool.length > 1 ? pool.filter(p => p !== lastPlace.current) : pool;
    const where = choices[Math.floor(Math.random() * choices.length)];
    lastPlace.current = where;
    return `${where}: ${withPlace}`;
  }
  function pickTopic(text) {
    setQuestion(text);
    setDone(false);
    setOpen(true);
    setErr('');
    requestAnimationFrame(() => {
      const el = document.getElementById(fieldId);
      if (!el) return;
      el.focus({ preventScroll: true });
      el.setSelectionRange(text.length, text.length);
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    if (len < QUESTION_MIN) { setErr(`Bitte schreib deine Frage etwas ausführlicher (mindestens ${QUESTION_MIN} Zeichen).`); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/creator-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creator: creatorSlug, submission_id: submissionId, question, name, ape_hp: hp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Die Frage konnte nicht gesendet werden.');
      setDone(true); setQuestion(''); setName('');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`cq${compact ? ' is-compact' : ''}${questions.length ? '' : ' is-empty'}`}>
      <style>{CSS}</style>

      {questions.length > 0 && (
        <div className="cq-list">
          <ul>
            {shown.map(q => (
              <li key={q.id} className="cq-item">
                <p className="cq-q">
                  <span className="cq-qmark" aria-hidden="true">F</span>
                  <span className="cq-qtext">
                    <span className="cq-qlabel">{q.asker_name ? `${q.asker_name} fragt` : 'Frage'}</span>
                    {q.question}
                  </span>
                </p>
                <div className="cq-a">
                  <span className="cq-ahead"><Avatar src={creatorImage} name={first} size={30} /><span className="cq-alabel">{first} antwortet</span></span>
                  <p>{q.answer}</p>
                </div>
              </li>
            ))}
          </ul>
          {questions.length > SHOW && !all && (
            <button type="button" className="cq-more" onClick={() => setAll(true)}>
              Alle {questions.length} Fragen anzeigen<ChevronDown size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="cq-ask">
        <div className="cq-ask-head">
          <span className="cq-ask-ic" aria-hidden="true"><MessageCircleQuestion size={22} /></span>
          <div>
            <p className="cq-ask-h">Deine Frage an {first}</p>
            <p className="cq-ask-sub">{questions.length ? `${first} beantwortet Fragen persönlich.` : `Noch keine Fragen – stell ${first} die erste!`}</p>
          </div>
        </div>

        {done ? (
          <div className="cq-done" role="status">
            <CheckCircle2 size={22} aria-hidden="true" />
            <div>
              <p className="cq-done-h">Danke, deine Frage ist angekommen!</p>
              <p>{first} bekommt sie direkt. Sobald {first} geantwortet hat, erscheint die Antwort hier auf der Seite.</p>
              <button type="button" className="cq-link" onClick={() => { setDone(false); setOpen(true); }}>Noch eine Frage stellen</button>
            </div>
          </div>
        ) : !open ? (
          <button type="button" className="cq-btn" onClick={() => setOpen(true)}>Frage stellen<Send size={16} aria-hidden="true" /></button>
        ) : (
          <form className="cq-form" onSubmit={submit} noValidate>
            {examples.length > 0 && !question && (
              <div className="cq-examples" aria-label="Beispiele">
                {examples.slice(0, 3).map(x => (
                  <button key={x} type="button" className="cq-ex" onClick={() => setQuestion(x)}>{x}</button>
                ))}
              </div>
            )}
            <label className="cq-label" htmlFor={`cq-q-${submissionId ?? 'p'}`}>Deine Frage</label>
            <textarea
              id={`cq-q-${submissionId ?? 'p'}`} className="cq-input cq-textarea" rows={3} maxLength={QUESTION_MAX}
              placeholder={`z. B. Ist das auch mit kleinen Kindern machbar?`}
              value={question} onChange={e => setQuestion(e.target.value)} required
            />
            <div className="cq-row">
              <div className="cq-field">
                <label className="cq-label" htmlFor={`cq-n-${submissionId ?? 'p'}`}>Vorname <span className="cq-opt">(optional)</span></label>
                <input id={`cq-n-${submissionId ?? 'p'}`} className="cq-input" maxLength={NAME_MAX} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} placeholder="wird bei der Frage gezeigt" />
              </div>
              <span className={`cq-count${len > QUESTION_MAX - 30 ? ' is-warn' : ''}`} aria-live="polite">{len}/{QUESTION_MAX}</span>
            </div>
            {/* Spam-Schutz: nur Bots füllen dieses Feld aus */}
            <div className="cq-hp" aria-hidden="true">
              <label>Bitte leer lassen<input tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} /></label>
            </div>
            <p className="cq-hint"><ShieldCheck size={15} aria-hidden="true" />Deine Frage wird mit der Antwort öffentlich gezeigt. Bitte keine E-Mail-Adresse, Telefonnummer oder andere persönliche Daten hineinschreiben.</p>
            {err && <p className="cq-err" role="alert">{err}</p>}
            <button type="submit" className="cq-btn" disabled={busy || len < QUESTION_MIN}>
              {busy ? <><Loader2 size={16} className="cq-spin" aria-hidden="true" />Wird gesendet…</> : <>Frage senden<Send size={16} aria-hidden="true" /></>}
            </button>
          </form>
        )}
      </div>

      {!compact && questions.length === 0 && (
        <aside className="cq-side" aria-label={`So funktioniert „Frag ${first}“`}>
          <div className="cq-side-top">
            <Avatar src={creatorImage} name={first} size={64} />
            <div>
              <p className="cq-side-h">{first} antwortet persönlich</p>
              <p className="cq-side-sub">Echte Erfahrungen statt Prospekt-Texte – frag, was du vor deiner Reise wissen willst.</p>
            </div>
          </div>
          <ol className="cq-steps">
            <li><span className="cq-step-ic"><PenLine size={18} aria-hidden="true" /></span><span><b>Frage stellen</b>Kurz und konkret – zu Zielen, Reisezeit, Unterkünften oder Ausflügen.</span></li>
            <li><span className="cq-step-ic"><MessageSquareReply size={18} aria-hidden="true" /></span><span><b>{first} antwortet</b>Du brauchst kein Konto und hinterlässt keine Kontaktdaten.</span></li>
            <li><span className="cq-step-ic"><Globe2 size={18} aria-hidden="true" /></span><span><b>Antwort erscheint hier</b>So hilft sie auch allen anderen, die dieselbe Frage haben.</span></li>
          </ol>
          <div className="cq-topics">
            <span className="cq-topics-lab">Beliebte Themen – antippen und Frage anpassen</span>
            {TOPICS.map(([label, withPlace, fallback]) => (
              <button key={label} type="button" className="cq-topic" onClick={() => pickTopic(topicText(withPlace, fallback))} aria-label={`Frage zum Thema ${label} vorbereiten`}>{label}</button>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

const CSS = `
.cq{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:28px;align-items:start}
.cq.is-empty,.cq.is-compact{grid-template-columns:minmax(0,1fr)}
.cq.is-empty:not(.is-compact){grid-template-columns:minmax(0,640px) minmax(0,1fr);align-items:stretch}
.cq-side{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:22px;padding:28px;border-radius:22px;background:linear-gradient(150deg,#0C4A6E 0%,#0369A1 55%,#0EA5E9 100%);color:#fff;box-shadow:0 18px 40px rgba(3,105,161,.22)}
.cq-side::after{content:'?';position:absolute;right:-6px;bottom:-60px;font:800 240px/1 var(--font-heading,Poppins),sans-serif;color:rgba(255,255,255,.08);pointer-events:none}
.cq-side-top{display:flex;align-items:center;gap:16px}
.cq-side-top .cq-ava{border:3px solid #fff;box-shadow:0 8px 20px rgba(0,0,0,.2);flex-shrink:0}
.cq-side-h{margin:0;font:700 20px/1.25 var(--font-heading,Poppins),sans-serif}
.cq-side-sub{margin:4px 0 0;color:#E0F2FE;font-size:14.5px;line-height:1.5}
.cq-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;position:relative;z-index:1}
.cq-steps li{display:flex;gap:14px;align-items:flex-start}
.cq-step-ic{flex-shrink:0;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3)}
.cq-steps b{display:block;font:700 15.5px/1.3 var(--font-heading,Poppins),sans-serif;margin-bottom:2px}
.cq-steps li > span:last-child{color:#E0F2FE;font-size:14px;line-height:1.5}
.cq-topics{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-top:auto;position:relative;z-index:1}
.cq-topics-lab{width:100%;color:#BAE6FD;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.cq-topic{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);color:#fff;font-size:13px;font-weight:600;line-height:1.3;font-family:inherit;cursor:pointer;transition:background .2s,transform .2s}
.cq-topic:hover{background:#fff;color:#0369A1;transform:translateY(-1px)}
.cq-topic:focus-visible{outline:3px solid #FDE68A;outline-offset:2px}
.cq.is-empty .cq-ask{max-width:640px}
.cq-list ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px}
.cq-item{padding:20px 22px;border-radius:20px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 6px 22px rgba(15,23,42,.05)}
.cq-q{display:flex;gap:12px;margin:0 0 14px;color:#0F172A;font:700 16.5px/1.45 var(--font-heading,Poppins),sans-serif;overflow-wrap:anywhere}
.cq-qmark{flex-shrink:0;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#E0F2FE;color:#0369A1;font:800 14px/1 var(--font-heading,Poppins),sans-serif}
.cq-qtext{display:flex;flex-direction:column;gap:3px;min-width:0}
.cq-qlabel,.cq-alabel{font:700 11.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748B}
.cq-a{display:flex;flex-direction:column;gap:8px;margin-left:46px;padding:14px 16px;border-radius:16px;background:#F8FAFC;border:1px solid #EEF2F7}
.cq-ahead{display:flex;align-items:center;gap:10px}
.cq-a p{margin:0;color:#334155;font-size:15.5px;line-height:1.65;white-space:pre-line;overflow-wrap:anywhere}
.cq-ava{flex-shrink:0;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #0EA5E9}
.cq-ava-empty{display:grid;place-items:center;background:#0369A1;color:#fff;font:800 14px/1 var(--font-heading,Poppins),sans-serif}
.cq-alabel{color:#0369A1}
.cq-more{display:inline-flex;align-items:center;gap:6px;margin-top:14px;min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid #CBD5E1;background:#fff;color:#0F172A;font:700 14px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer}
.cq-more:hover{border-color:#0369A1;color:#0369A1}
.cq-ask{padding:22px;border-radius:22px;background:linear-gradient(160deg,#F0F9FF 0%,#FFFFFF 70%);border:1px solid #BAE6FD;box-shadow:0 10px 30px rgba(14,165,233,.10)}
.cq-ask-head{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}
.cq-ask-ic{flex-shrink:0;display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:#0369A1;color:#fff}
.cq-ask-h{margin:0 0 3px;color:#0F172A;font:800 18px/1.3 var(--font-heading,Poppins),sans-serif}
.cq-ask-sub{margin:0;color:#475569;font-size:14px;line-height:1.5}
.cq-form{display:flex;flex-direction:column;gap:10px}
.cq-examples{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:4px}
.cq-ex{padding:8px 12px;border-radius:999px;border:1px dashed #7DD3FC;background:#fff;color:#0369A1;font-size:13.5px;line-height:1.35;text-align:left;cursor:pointer;font-family:inherit}
.cq-ex:hover{border-style:solid;background:#F0F9FF}
.cq-label{color:#0F172A;font:700 13.5px/1.3 var(--font-heading,Poppins),sans-serif}
.cq-opt{color:#94A3B8;font-weight:500}
.cq-input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1.5px solid #CBD5E1;background:#fff;color:#0F172A;font-size:16px;line-height:1.5;font-family:inherit;outline:none;-webkit-appearance:none;appearance:none}
.cq-input:focus{border-color:#0EA5E9;box-shadow:0 0 0 3px rgba(14,165,233,.18)}
.cq-textarea{resize:vertical;min-height:96px}
.cq-row{display:flex;align-items:flex-end;gap:12px}
.cq-field{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.cq-count{flex-shrink:0;padding-bottom:12px;color:#94A3B8;font-size:12.5px;font-variant-numeric:tabular-nums}
.cq-count.is-warn{color:#B45309;font-weight:700}
.cq-hp{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
.cq-hint{display:flex;gap:8px;margin:2px 0 0;color:#64748B;font-size:12.5px;line-height:1.5}
.cq-hint svg{flex-shrink:0;margin-top:1px;color:#0369A1}
.cq-err{margin:0;padding:10px 12px;border-radius:10px;background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;font-size:14px;line-height:1.5}
.cq-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 22px;border:0;border-radius:14px;background:#0F172A;color:#fff;font:700 15px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;transition:background .2s,transform .2s;-webkit-tap-highlight-color:transparent}
.cq-btn:hover:not(:disabled){background:#0369A1}
.cq-btn:disabled{opacity:.55;cursor:not-allowed}
.cq-form .cq-btn{width:100%;margin-top:4px}
.cq-spin{animation:cqspin 1s linear infinite}
@keyframes cqspin{to{transform:rotate(360deg)}}
.cq-done{display:flex;gap:12px;padding:16px;border-radius:14px;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46}
.cq-done svg{flex-shrink:0;color:#059669}
.cq-done p{margin:0 0 6px;font-size:14.5px;line-height:1.55}
.cq-done-h{font:800 15.5px/1.35 var(--font-heading,Poppins),sans-serif!important}
.cq-link{padding:6px 0;border:0;background:none;color:#047857;font:700 14px/1.2 var(--font-heading,Poppins),sans-serif;text-decoration:underline;cursor:pointer}
@media (max-width:900px){
  .cq,.cq.is-empty:not(.is-compact){grid-template-columns:minmax(0,1fr);gap:20px}
  .cq-side{display:none}
}
@media (max-width:600px){
  .cq-item{padding:16px;border-radius:18px}
  .cq-q{font-size:15.5px;gap:10px}
  .cq-a{margin-left:0;padding:12px 14px}
  .cq-a p{font-size:15px}
  .cq-ask > .cq-btn{width:100%}
  .cq-ask{padding:18px;border-radius:20px}
  .cq-row{flex-direction:column;align-items:stretch;gap:4px}
  .cq-count{padding-bottom:0;text-align:right}
  .cq-more{width:100%;justify-content:center}
}
`;
