'use client';

// Story-Vorlagen für Creator: fertiges Bild (1080 × 1920) zu einem Reiseziel oder Thema,
// mit „Werbung“-Kennzeichnung und freier Fläche für den Link-Sticker.
// Bild herunterladen oder am Handy direkt an Instagram teilen, passenden Link kopieren.

import { useMemo, useState, useSyncExternalStore } from 'react';
import { Download, Share2, Copy, Check, Loader2, Info } from 'lucide-react';
import { STORY_THEMES, STORY_THEME_PATH } from '@/lib/creator-story';

const noop = () => () => {};
const canShareFiles = () => {
  try { return !!navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] }); }
  catch { return false; }
};

export default function StoryTemplates({ siteUrl, code, name, destinations = [] }) {
  const firstName = String(name || '').trim().split(/\s+/)[0] || '';
  const [choice, setChoice] = useState(destinations[0] ? `ziel:${destinations[0].slug}` : 'thema:reisefinder');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const shareFiles = useSyncExternalStore(noop, canShareFiles, () => false);

  const { imgUrl, pagePath, fileName } = useMemo(() => {
    const [kind, key] = choice.split(':');
    const p = new URLSearchParams();
    if (firstName) p.set('name', firstName);
    if (kind === 'thema') {
      p.set('typ', 'thema'); p.set('thema', key);
      return { imgUrl: `/api/creator-story?${p}`, pagePath: STORY_THEME_PATH[key] ?? '/', fileName: `apearound-story-${key}.png` };
    }
    p.set('typ', 'reiseziel'); p.set('slug', key);
    return { imgUrl: `/api/creator-story?${p}`, pagePath: `/reiseziele/${key}`, fileName: `apearound-story-${key}.png` };
  }, [choice, firstName]);

  const link = useMemo(() => {
    const u = new URL(pagePath, siteUrl); u.searchParams.set('ref', code); return u.toString();
  }, [pagePath, siteUrl, code]);

  async function getFile() {
    const res = await fetch(imgUrl);
    if (!res.ok) throw new Error('Bild konnte nicht erstellt werden.');
    const blob = await res.blob();
    return new File([blob], fileName, { type: 'image/png' });
  }

  async function download() {
    setBusy('dl'); setMsg('');
    try {
      const file = await getFile();
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { setMsg(e.message); } finally { setBusy(''); }
  }

  async function share() {
    setBusy('share'); setMsg('');
    try {
      const file = await getFile();
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e?.name !== 'AbortError') setMsg('Teilen hat nicht geklappt – lade das Bild stattdessen herunter.');
    } finally { setBusy(''); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(link); } catch {}
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="st">
      <style>{CSS}</style>
      <div className="st-head">
        <h2 className="ch-h2">Story-Vorlagen</h2>
        <p className="st-lead">Fertige Story-Bilder im ApeAround-Look – mit „Werbung“-Kennzeichnung und Platz für den Link-Sticker.</p>
      </div>

      <div className="st-grid">
        <div className="st-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={imgUrl} src={imgUrl} alt="Vorschau der Story-Vorlage" loading="lazy" />
        </div>

        <div className="st-side">
          <label className="st-label" htmlFor="st-choice">Motiv</label>
          <select id="st-choice" className="st-select" value={choice} onChange={e => setChoice(e.target.value)}>
            {destinations.length > 0 && (
              <optgroup label="Reiseziele">
                {destinations.map(d => <option key={d.slug} value={`ziel:${d.slug}`}>{d.name}</option>)}
              </optgroup>
            )}
            <optgroup label="Themen">
              {Object.entries(STORY_THEMES).map(([k, t]) => <option key={k} value={`thema:${k}`}>{t.title}</option>)}
            </optgroup>
          </select>

          <div className="st-actions">
            {shareFiles && (
              <button type="button" className="ch-btn ch-btn-dark" onClick={share} disabled={!!busy}>
                {busy === 'share' ? <Loader2 size={18} className="st-spin" aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
                In Story teilen
              </button>
            )}
            <button type="button" className={`ch-btn ${shareFiles ? 'ch-btn-ghost' : 'ch-btn-dark'}`} onClick={download} disabled={!!busy}>
              {busy === 'dl' ? <Loader2 size={18} className="st-spin" aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}
              Bild herunterladen
            </button>
          </div>

          <div className="st-linkbox">
            <span className="st-label">Passender Link für den Sticker</span>
            <div className="st-linkrow">
              <span className="st-link" title={link}>{link.replace(/^https?:\/\/(www\.)?/, '')}</span>
              <button type="button" className={`st-copy${copied ? ' is-done' : ''}`} onClick={copyLink} aria-label="Link kopieren">
                {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                <span>{copied ? 'Kopiert' : 'Kopieren'}</span>
              </button>
            </div>
          </div>

          <ol className="st-steps">
            <li>Bild teilen oder herunterladen und als Story hochladen.</li>
            <li>Link kopieren und in Instagram den <strong>Link-Sticker</strong> auf die freie Fläche unter dem Pfeil setzen.</li>
            <li>Die Kennzeichnung „Werbung“ bitte nicht verdecken.</li>
          </ol>
          {msg && <p className="ch-err">{msg}</p>}
          <p className="st-note"><Info size={15} aria-hidden="true" />Bilder der Reiseziele stammen von ApeAround und dürfen nur für Beiträge mit deinem ApeAround-Link genutzt werden.</p>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.st{display:flex;flex-direction:column;gap:16px}
.st-head{display:flex;flex-direction:column;gap:6px}
.st-lead{margin:0;font-size:14.5px;color:#475569;line-height:1.55}
.st-grid{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;align-items:start}
.st-preview{aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:linear-gradient(160deg,#0C1A2E,#1E3A5F);box-shadow:0 10px 30px rgba(15,23,42,.15)}
.st-preview img{width:100%;height:100%;object-fit:cover;display:block}
.st-side{display:flex;flex-direction:column;gap:14px;min-width:0}
.st-label{font-size:13px;font-weight:600;color:#334155}
.st-select{min-height:48px;padding:0 12px;border:1px solid #CBD5E1;border-radius:12px;font-size:16px;font-family:inherit;color:#0F172A;background:#fff}
.st-actions{display:flex;flex-wrap:wrap;gap:10px}
.st-linkbox{display:flex;flex-direction:column;gap:6px}
.st-linkrow{display:flex;align-items:center;gap:8px;border:1px solid #E2E8F0;border-radius:12px;padding:6px 6px 6px 14px;background:#F8FAFC}
.st-link{flex:1;min-width:0;font-size:14px;color:#0369A1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-copy{min-height:40px;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border-radius:10px;border:0;background:#0F172A;color:#fff;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer;flex-shrink:0}
.st-copy.is-done{background:#16A34A}
.st-steps{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:14px;color:#334155;line-height:1.5}
.st-note{display:flex;gap:8px;align-items:flex-start;margin:0;font-size:12.5px;color:#64748B;line-height:1.5}
.st-note svg{flex-shrink:0;margin-top:2px}
.st-spin{animation:st-rot 1s linear infinite}
@keyframes st-rot{to{transform:rotate(360deg)}}
@media (max-width:640px){
  .st-grid{grid-template-columns:1fr;gap:16px}
  .st-preview{width:62%;max-width:260px;margin:0 auto}
  .st-actions .ch-btn{flex:1}
}
`;
