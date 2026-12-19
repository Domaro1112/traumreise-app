'use client';

// Ideen & Feedback im Creator-Bereich: Formular (mit optionalem Screenshot) und
// Liste der eigenen Einsendungen mit Status und Antwort.

import { useEffect, useRef, useState } from 'react';
import { Lightbulb, Wrench, Bug, Heart, ImagePlus, X, Send, Loader2, MessageSquareReply } from 'lucide-react';
import { FEEDBACK_KINDS, FEEDBACK_STATUS, FEEDBACK_MAX, SCREENSHOT_MAX_BYTES, validateFeedback, kindOf } from '@/lib/creator-feedback';

const ICONS = { idea: Lightbulb, improvement: Wrench, problem: Bug, praise: Heart };
const HINTS = {
  idea: 'Was würdest du dir im Creator-Bereich oder auf ApeAround wünschen?',
  improvement: 'Was könnte einfacher, schneller oder schöner sein?',
  problem: 'Was hat nicht funktioniert? Wo warst du gerade, und was hast du erwartet?',
  praise: 'Was gefällt dir? Wir freuen uns auch über ein kurzes Danke.',
};
const day = d => new Date(d).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });

export default function CreatorFeedback({ token }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [kind, setKind] = useState('idea');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    let off = false;
    fetch(`/api/creator-hub/${token}/feedback`, { cache: 'no-store' }).then(r => r.json())
      .then(d => { if (!off) { setItems(d.items ?? []); setMissing(!!d.missing); } })
      .catch(() => {}).finally(() => { if (!off) setLoading(false); });
    return () => { off = true; };
  }, [token]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function pick(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setErr('Bitte wähle ein JPG-, PNG- oder WebP-Bild.'); return; }
    if (f.size > SCREENSHOT_MAX_BYTES) { setErr('Der Screenshot ist zu groß (höchstens 6 MB).'); return; }
    setErr('');
    if (preview) URL.revokeObjectURL(preview);
    setFile(f); setPreview(URL.createObjectURL(f));
  }

  function clearFile() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null); setPreview('');
  }

  async function submit(e) {
    e.preventDefault();
    setOk('');
    const v = validateFeedback({ kind, message });
    if (v) { setErr(v); return; }
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      fd.set('kind', kind); fd.set('message', message.trim());
      if (file) fd.set('screenshot', file);
      const res = await fetch(`/api/creator-hub/${token}/feedback`, { method: 'POST', body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Das hat leider nicht geklappt.');
      setItems(list => [d.item, ...list]);
      setMessage(''); clearFile();
      setOk('Danke! Deine Nachricht ist angekommen. Du siehst hier unten, sobald sich etwas tut.');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ch-stack cfb" style={{ gap: 18 }}>
      <style>{CSS}</style>

      <form className="ch-card ch-pad cfb-form" onSubmit={submit} noValidate>
        <fieldset className="cfb-kinds">
          <legend className="cfb-label">Worum geht es?</legend>
          {FEEDBACK_KINDS.map(k => {
            const Icon = ICONS[k.key];
            return (
              <label key={k.key} className={`cfb-kind${kind === k.key ? ' is-on' : ''}`}>
                <input type="radio" name="cfb-kind" value={k.key} checked={kind === k.key} onChange={() => setKind(k.key)} />
                <Icon size={18} aria-hidden="true" />{k.label}
              </label>
            );
          })}
        </fieldset>

        <label htmlFor="cfb-msg" className="cfb-label">Deine Nachricht</label>
        <textarea
          id="cfb-msg" className="cfb-text" rows={5} maxLength={FEEDBACK_MAX}
          placeholder={HINTS[kind]} value={message}
          onChange={e => { setMessage(e.target.value); if (err) setErr(''); if (ok) setOk(''); }}
        />
        <div className="cfb-count">{message.length}/{FEEDBACK_MAX}</div>

        <div className="cfb-shot">
          {preview ? (
            <div className="cfb-prev">
              <img src={preview} alt="Ausgewählter Screenshot" />
              <button type="button" className="cfb-x" onClick={clearFile} aria-label="Screenshot entfernen"><X size={16} aria-hidden="true" /></button>
            </div>
          ) : (
            <button type="button" className="cfb-add" onClick={() => fileRef.current?.click()}>
              <ImagePlus size={18} aria-hidden="true" />Screenshot anhängen <span>(optional)</span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} hidden />
        </div>

        {err && <p className="cfb-err" role="alert">{err}</p>}
        {ok && <p className="cfb-ok" role="status">{ok}</p>}

        <button type="submit" className="ch-btn ch-btn-dark cfb-send" disabled={busy || missing}>
          {busy ? <Loader2 size={17} className="cfb-spin" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
          {busy ? 'Wird gesendet …' : 'Absenden'}
        </button>
        <p className="cfb-note">Deine Nachricht geht direkt an das ApeAround-Team und ist nicht öffentlich. Bitte keine Passwörter oder Bankdaten in Screenshots.</p>
      </form>

      <section className="ch-stack" style={{ gap: 10 }}>
        <h2 className="ch-h2" style={{ margin: 0 }}>Deine Einsendungen</h2>
        {loading ? (
          <p className="ch-muted">Wird geladen …</p>
        ) : items.length === 0 ? (
          <p className="ch-muted">Noch nichts geschickt. Jede Idee hilft uns, den Creator-Bereich besser zu machen.</p>
        ) : items.map(it => {
          const st = FEEDBACK_STATUS[it.status] ?? FEEDBACK_STATUS.new;
          const Icon = ICONS[it.kind] ?? Lightbulb;
          return (
            <article key={it.id} className="ch-card cfb-item">
              <div className="cfb-item-top">
                <span className="cfb-item-kind"><Icon size={15} aria-hidden="true" />{kindOf(it.kind).label}</span>
                <span className="cfb-badge" style={{ color: st.color, background: st.bg }}>{st.label}</span>
                <span className="cfb-date">{day(it.created_at)}</span>
              </div>
              <p className="cfb-item-msg">{it.message}</p>
              {it.screenshot_url && <a href={it.screenshot_url} target="_blank" rel="noopener noreferrer" className="cfb-item-shot"><img src={it.screenshot_url} alt="Dein Screenshot" loading="lazy" /></a>}
              {it.admin_reply && (
                <div className="cfb-reply">
                  <span className="cfb-reply-h"><MessageSquareReply size={15} aria-hidden="true" />Antwort von ApeAround</span>
                  <p>{it.admin_reply}</p>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}

const CSS = `
.cfb-form{display:flex;flex-direction:column;gap:10px}
.cfb-label{display:block;margin:0 0 2px;font-size:14px;font-weight:700;color:#0F172A}
.cfb-kinds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 8px;padding:0;border:0}
.cfb-kinds legend{margin-bottom:8px}
.cfb-kind{display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 8px;border-radius:12px;border:1.5px solid #E2E8F0;background:#fff;color:#334155;font-size:14px;font-weight:600;cursor:pointer;transition:border-color .2s,background .2s}
.cfb-kind input{position:absolute;opacity:0;width:1px;height:1px}
.cfb-kind:has(input:focus-visible){outline:3px solid #38BDF8;outline-offset:2px}
.cfb-kind.is-on{border-color:#0EA5E9;background:#F0F9FF;color:#0369A1}
.cfb-text{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1.5px solid #CBD5E1;font:inherit;font-size:16px;line-height:1.55;resize:vertical;min-height:120px;color:#0F172A}
.cfb-text:focus{outline:0;border-color:#0EA5E9;box-shadow:0 0 0 4px rgba(14,165,233,.15)}
.cfb-count{align-self:flex-end;margin-top:-4px;font-size:12px;color:#94A3B8}
.cfb-add{display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:12px;border:1.5px dashed #94A3B8;background:#F8FAFC;color:#334155;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.cfb-add span{color:#94A3B8;font-weight:500}
.cfb-prev{position:relative;display:inline-block}
.cfb-prev img{display:block;max-width:220px;max-height:160px;border-radius:10px;border:1px solid #E2E8F0;object-fit:cover}
.cfb-x{position:absolute;top:6px;right:6px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:0;background:rgba(15,23,42,.75);color:#fff;cursor:pointer}
.cfb-err{margin:0;padding:10px 12px;border-radius:10px;background:#FEF2F2;color:#B91C1C;font-size:14px}
.cfb-ok{margin:0;padding:10px 12px;border-radius:10px;background:#ECFDF5;color:#047857;font-size:14px}
.cfb-send{align-self:flex-start;display:inline-flex;align-items:center;gap:8px}
.cfb-note{margin:0;font-size:12.5px;color:#94A3B8;line-height:1.5}
.cfb-spin{animation:cfb-spin 1s linear infinite}
@keyframes cfb-spin{to{transform:rotate(360deg)}}
.cfb-item{padding:16px 18px;display:flex;flex-direction:column;gap:8px}
.cfb-item-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.cfb-item-kind{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#334155}
.cfb-badge{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700}
.cfb-date{margin-left:auto;font-size:12.5px;color:#94A3B8}
.cfb-item-msg{margin:0;font-size:14.5px;color:#334155;line-height:1.6;white-space:pre-line;overflow-wrap:anywhere}
.cfb-item-shot img{display:block;max-width:160px;max-height:110px;border-radius:8px;border:1px solid #E2E8F0;object-fit:cover}
.cfb-reply{padding:12px 14px;border-radius:12px;background:#F0F9FF;border:1px solid #BAE6FD}
.cfb-reply-h{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#0369A1;text-transform:uppercase;letter-spacing:.05em}
.cfb-reply p{margin:6px 0 0;font-size:14.5px;color:#0F172A;line-height:1.6;white-space:pre-line}
@media (max-width:640px){
  .cfb-kinds{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cfb-send{align-self:stretch;justify-content:center}
}
`;
