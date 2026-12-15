'use client';

// „Meine Videos“ im Creator-Bereich: Link zu Reel, TikTok oder YouTube einfügen,
// Titelbild hochladen, Reiseziel wählen → geht zur Prüfung an ApeAround.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Film, ImagePlus, Trash2, ExternalLink, Clock, CheckCircle2, XCircle, Info, Loader2 } from 'lucide-react';
import { parseVideoUrl, isTikTokShortLink, VIDEO_PLATFORMS, watchUrl, MAX_VIDEOS_PER_CREATOR } from '@/lib/creator-video';
import { uploadWithProgress } from '@/lib/upload-progress';
import UploadProgress from '@/components/creator/UploadProgress';

const STATUS = {
  submitted: { label: 'Wird geprüft', icon: Clock, cls: 'is-wait' },
  published: { label: 'Online', icon: CheckCircle2, cls: 'is-ok' },
  rejected:  { label: 'Nicht freigegeben', icon: XCircle, cls: 'is-no' },
  archived:  { label: 'Archiviert', icon: XCircle, cls: 'is-off' },
};

export default function CreatorVideosManager({ token, destinations = [], profileSlug }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState('');

  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [dest, setDest] = useState('');
  const [cover, setCover] = useState('');
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const fileRef = useRef(null);

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const res = await fetch(`/api/creator-hub/${token}/videos`, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Fehler');
        if (!off) setVideos(data.videos ?? []);
      } catch (e) {
        if (!off) setLoadErr(e.message || 'Videos konnten nicht geladen werden.');
      } finally {
        if (!off) setLoading(false);
      }
    })();
    return () => { off = true; };
  }, [token]);

  const detected = useMemo(() => (url.trim() ? parseVideoUrl(url) : null), [url]);
  const shortLink = !detected && url.trim() && isTikTokShortLink(url);
  const urlInvalid = url.trim().length > 8 && !detected && !shortLink;
  const destName = s => destinations.find(d => d.slug === s)?.name;
  const sortedDest = useMemo(() => [...destinations].sort((a, b) => a.name.localeCompare(b.name, 'de')), [destinations]);
  const full = videos.filter(v => v.status !== 'archived').length >= MAX_VIDEOS_PER_CREATOR;

  async function uploadCover(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setMsg({ type: 'err', text: 'Titelbild: nur JPG, PNG oder WebP.' }); return; }
    if (file.size > 5 * 1024 * 1024) { setMsg({ type: 'err', text: 'Titelbild ist zu groß (max. 5 MB).' }); return; }
    setMsg({ type: '', text: '' });
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('token', token);
      fd.append('targetType', 'videoCover');
      const res = await uploadWithProgress('/api/creator-media/upload', fd, setProgress);
      if (!res.ok) throw new Error(res.json.error ?? 'Upload fehlgeschlagen.');
      setCover(res.json.url);
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (saving || progress !== null) return;
    setSaving(true); setMsg({ type: '', text: '' });
    try {
      const res = await fetch(`/api/creator-hub/${token}/videos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, title, destination_slug: dest || null, cover_image_url: cover || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler beim Speichern.');
      setVideos(v => [data.video, ...v]);
      setUrl(''); setTitle(''); setDest(''); setCover('');
      setMsg({ type: 'ok', text: 'Danke! Dein Video wird geprüft und erscheint nach der Freigabe auf ApeAround. Wir schicken dir eine E-Mail.' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove(v) {
    const online = v.status === 'published';
    if (!confirm(online ? `„${v.title}“ von ApeAround entfernen? Das Video verschwindet dann von deinem Profil.` : `„${v.title}“ entfernen?`)) return;
    try {
      const res = await fetch(`/api/creator-hub/${token}/videos/${v.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Fehler beim Entfernen.');
      setVideos(list => list.filter(x => x.id !== v.id));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <section className="ch-card ch-pad cvm" aria-labelledby="cvm-h">
      <style>{CSS}</style>
      <div className="cvm-head">
        <span className="cvm-ic" aria-hidden="true"><Film size={20} /></span>
        <div className="cvm-stack">
          <h2 id="cvm-h" className="ch-h2">Meine Videos</h2>
          <p className="ch-muted">Zeig deine Reels, TikToks und YouTube-Videos auf deinem Profil und auf der passenden Reiseziel-Seite. Du lädst nichts neu hoch – Aufrufe und Likes zählen weiter bei dir.</p>
        </div>
      </div>

      <form className="cvm-form" onSubmit={submit} noValidate>
        <div className="cvm-field">
          <label htmlFor="cvm-url" className="cvm-label">Link zum Video</label>
          <input
            id="cvm-url" className="ch-input" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false}
            placeholder="https://www.instagram.com/reel/…" value={url} onChange={e => setUrl(e.target.value)}
            aria-describedby="cvm-url-hint" aria-invalid={urlInvalid || undefined} disabled={full}
          />
          <p id="cvm-url-hint" className={`cvm-hint${urlInvalid ? ' is-err' : detected || shortLink ? ' is-ok' : ''}`}>
            {detected
              ? `${VIDEO_PLATFORMS[detected.platform].label}-${detected.platform === 'youtube' ? (detected.orientation === 'portrait' ? 'Short' : 'Video') : detected.platform === 'instagram' ? 'Reel' : 'Video'} erkannt ✓`
              : shortLink ? 'TikTok-Kurzlink – wir prüfen ihn beim Speichern.'
              : urlInvalid ? 'Diesen Link erkennen wir nicht. Kopiere ihn über „Teilen → Link kopieren“ in der App.'
              : 'In der App auf „Teilen“ → „Link kopieren“ tippen und hier einfügen.'}
          </p>
        </div>

        <div className="cvm-grid">
          <div className="cvm-field">
            <label htmlFor="cvm-title" className="cvm-label">Titel</label>
            <input id="cvm-title" className="ch-input" maxLength={120} placeholder="z. B. Sonnenuntergang am Balos Beach" value={title} onChange={e => setTitle(e.target.value)} disabled={full} />
          </div>
          <div className="cvm-field">
            <label htmlFor="cvm-dest" className="cvm-label">Reiseziel <span className="cvm-opt">(optional)</span></label>
            <select id="cvm-dest" className="ch-select cvm-select" value={dest} onChange={e => setDest(e.target.value)} disabled={full}>
              <option value="">Kein bestimmtes Reiseziel</option>
              {sortedDest.map(d => <option key={d.slug} value={d.slug}>{d.name}{d.country ? ` (${d.country})` : ''}</option>)}
            </select>
          </div>
        </div>

        <div className="cvm-field">
          <span className="cvm-label">Titelbild <span className="cvm-opt">(empfohlen)</span></span>
          <div className="cvm-cover">
            <div className="cvm-thumb">
              {cover ? <img src={cover} alt="Gewähltes Titelbild" /> : <ImagePlus size={24} aria-hidden="true" />}
            </div>
            <div className="cvm-stack" style={{ gap: 10, flex: 1, minWidth: 0 }}>
              {progress !== null ? <UploadProgress percent={progress} compact /> : (
                <div className="cvm-row">
                  <button type="button" className="ch-btn ch-btn-ghost" onClick={() => fileRef.current?.click()} disabled={full}>{cover ? 'Anderes Bild' : 'Bild auswählen'}</button>
                  {cover && <button type="button" className="ch-link" onClick={() => setCover('')}>Entfernen</button>}
                </div>
              )}
              <p className="cvm-hint">Am besten ein Standbild aus deinem Video im Hochformat (JPG, max. 5 MB). Es wird gezeigt, bis jemand auf „Abspielen“ tippt.</p>
            </div>
            <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.webp" hidden onChange={e => uploadCover(e.target.files?.[0])} />
          </div>
        </div>

        <p className="ch-note"><Info size={16} aria-hidden="true" />Nur eigene Videos einreichen. Wir prüfen jedes Video, bevor es online geht. Werbung im Video bitte wie auf deinem Kanal kennzeichnen.</p>

        {msg.text && <p className={msg.type === 'err' ? 'ch-err' : 'cvm-ok'} role={msg.type === 'err' ? 'alert' : 'status'}>{msg.text}</p>}

        <button type="submit" className="ch-btn ch-btn-dark cvm-submit" disabled={full || saving || progress !== null || !title.trim() || !(detected || shortLink)}>
          {saving ? <><Loader2 size={18} className="cvm-spin" aria-hidden="true" />Wird gespeichert…</> : 'Zur Prüfung einreichen'}
        </button>
        {full && <p className="cvm-hint">Du hast die Höchstzahl von {MAX_VIDEOS_PER_CREATOR} Videos erreicht. Entferne ein älteres Video, um ein neues hinzuzufügen.</p>}
      </form>

      <div className="cvm-list-head">
        <h3 className="cvm-h3">Eingereichte Videos</h3>
        {videos.some(v => v.status === 'published') && profileSlug && (
          <a className="ch-link cvm-row" style={{ gap: 4 }} href={`/creator/${profileSlug}#videos`} target="_blank" rel="noopener noreferrer">Auf meinem Profil ansehen<ExternalLink size={14} aria-hidden="true" /></a>
        )}
      </div>
      {loading ? <p className="ch-muted">Wird geladen …</p>
        : loadErr ? <p className="ch-err">{loadErr}</p>
        : videos.length === 0 ? <p className="ch-muted">Noch keine Videos. Füge oben dein erstes Video hinzu.</p>
        : (
          <ul className="cvm-list">
            {videos.map(v => {
              const st = STATUS[v.status] ?? STATUS.submitted;
              const Icon = st.icon;
              return (
                <li key={v.id} className="cvm-item">
                  <div className="cvm-mini">{v.cover_image_url ? <img src={v.cover_image_url} alt="" loading="lazy" /> : <Film size={18} aria-hidden="true" />}</div>
                  <div className="cvm-stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
                    <span className="cvm-title">{v.title}</span>
                    <span className="cvm-meta">{VIDEO_PLATFORMS[v.platform]?.label}{v.destination_slug ? ` · ${destName(v.destination_slug) ?? v.destination_slug}` : ''}</span>
                    <span className={`cvm-pill ${st.cls}`}><Icon size={14} aria-hidden="true" />{st.label}</span>
                    {v.status === 'rejected' && v.rejection_reason && <span className="cvm-reason">Hinweis: {v.rejection_reason}</span>}
                  </div>
                  <div className="cvm-actions">
                    <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer" className="cvm-iconbtn" aria-label={`„${v.title}“ auf ${VIDEO_PLATFORMS[v.platform]?.label} öffnen`}><ExternalLink size={18} /></a>
                    <button type="button" className="cvm-iconbtn is-del" onClick={() => remove(v)} aria-label={`„${v.title}“ entfernen`}><Trash2 size={18} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
    </section>
  );
}

const CSS = `
.cvm{display:flex;flex-direction:column;gap:22px}
.cvm-head{display:flex;gap:14px;align-items:flex-start}
.cvm-ic{width:40px;height:40px;border-radius:12px;background:#FCE7F3;color:#BE185D;display:grid;place-items:center;flex-shrink:0}
.cvm-stack{display:flex;flex-direction:column;gap:6px}
.cvm-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cvm-form{display:flex;flex-direction:column;gap:18px;padding:20px;border-radius:14px;background:#F8FAFC;border:1px solid #E2E8F0}
.cvm-field{display:flex;flex-direction:column;gap:8px;min-width:0}
.cvm-field .ch-input{width:100%;flex:none}
.cvm-label{font-weight:600;font-size:14px;color:#0F172A}
.cvm-opt{font-weight:400;color:#64748B}
.cvm-hint{margin:0;font-size:13px;color:#64748B;line-height:1.5}
.cvm-hint.is-ok{color:#047857;font-weight:600}
.cvm-hint.is-err{color:#B91C1C}
.cvm-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px}
.cvm-select{width:100%;min-height:48px;font-size:16px;border-color:#CBD5E1;border-radius:12px}
.cvm-cover{display:flex;gap:16px;align-items:flex-start}
.cvm-thumb{width:84px;aspect-ratio:9/16;border-radius:12px;background:#fff;border:1.5px dashed #CBD5E1;display:grid;place-items:center;color:#94A3B8;overflow:hidden;flex-shrink:0}
.cvm-thumb img{width:100%;height:100%;object-fit:cover}
.cvm-ok{margin:0;color:#047857;font-size:14px;font-weight:600;line-height:1.5}
.cvm-submit{align-self:flex-start}
.cvm-spin{animation:cvm-spin 1s linear infinite}
@keyframes cvm-spin{to{transform:rotate(360deg)}}
.cvm-list-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cvm-h3{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:16px;font-weight:600}
.cvm-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.cvm-item{display:flex;gap:14px;align-items:center;padding:12px;border:1px solid #E2E8F0;border-radius:14px;background:#fff}
.cvm-mini{width:48px;height:64px;border-radius:10px;background:#F1F5F9;display:grid;place-items:center;color:#94A3B8;overflow:hidden;flex-shrink:0}
.cvm-mini img{width:100%;height:100%;object-fit:cover}
.cvm-title{font-weight:600;font-size:15px;line-height:1.35;color:#0F172A;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.cvm-meta{font-size:13px;color:#64748B}
.cvm-pill{align-self:flex-start;display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;border-radius:999px;padding:3px 9px}
.cvm-pill.is-wait{background:#FEF3C7;color:#92400E}.cvm-pill.is-ok{background:#D1FAE5;color:#065F46}
.cvm-pill.is-no{background:#FEE2E2;color:#991B1B}.cvm-pill.is-off{background:#F1F5F9;color:#475569}
.cvm-reason{font-size:13px;color:#991B1B;line-height:1.45}
.cvm-actions{display:flex;gap:6px;flex-shrink:0}
.cvm-iconbtn{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;border:1px solid #E2E8F0;background:#fff;color:#334155;cursor:pointer;text-decoration:none}
.cvm-iconbtn.is-del{color:#B91C1C}
@media (max-width:640px){
  .cvm-form{padding:16px;margin:0 -4px}
  .cvm-grid{grid-template-columns:1fr}
  .cvm-submit{align-self:stretch}
  .cvm-item{align-items:flex-start}
  .cvm-actions{flex-direction:column}
}
`;
