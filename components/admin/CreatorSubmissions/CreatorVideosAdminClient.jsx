'use client';

// Admin: von Creatorn eingereichte Videos prüfen und freigeben.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Film, Eye, X, Check } from 'lucide-react';
import { VIDEO_PLATFORMS, watchUrl, embedUrl } from '@/lib/creator-video';

// Prüffenster: Video direkt im Admin abspielen, Angaben und Titelbild prüfen, freigeben oder ablehnen
function VideoReview({ video, destName, busy, onClose, onPublish, onReject, onOffline }) {
  const p = VIDEO_PLATFORMS[video.platform] ?? { label: video.platform };
  const src = embedUrl(video.platform, video.video_id);
  const vertical = video.orientation !== 'landscape';
  const c = video.creator_profiles;
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return (
    <div className="vr-overlay" role="dialog" aria-modal="true" aria-label={`Video prüfen: ${video.title}`} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="vr-box">
        <div className="vr-head">
          <span className="vr-h">Video prüfen</span>
          <button type="button" className="vr-x" onClick={onClose} aria-label="Schließen"><X size={20} /></button>
        </div>
        <div className={`vr-body${vertical ? ' is-vertical' : ''}`}>
          <div className={`vr-frame${vertical ? ' is-vertical' : ''}`}>
            {src ? (
              <iframe src={src} title={`${video.title} (${p.label})`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            ) : <span className="vr-noframe">Keine Vorschau möglich</span>}
          </div>
          <div className="vr-info">
            <span className="vr-plat">🎬 {p.label}</span>
            <p className="vr-title">{video.title}</p>
            <dl className="vr-dl">
              {c?.display_name && <><dt>Creator</dt><dd><Link href={`/admin/creator-profiles/${c.id}`}>{c.display_name}</Link></dd></>}
              <dt>Reiseziel</dt><dd>{video.destination_slug ? destName(video.destination_slug) : <span className="vr-warn">keins zugeordnet</span>}</dd>
              {video.submitted_at && <><dt>Eingereicht</dt><dd>{new Date(video.submitted_at).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' })}</dd></>}
            </dl>
            <div className="vr-cover">
              <span className="vr-label">Titelbild (sehen Besucher vor dem Abspielen)</span>
              {video.cover_image_url
                ? <img src={video.cover_image_url} alt="" className={vertical ? 'is-vertical' : ''} />
                : <span className="vr-warn">Kein eigenes Titelbild – auf der Website erscheint ein Platzhalter.</span>}
            </div>
            <ul className="vr-check">
              <li><Check size={15} aria-hidden="true" />Eigener Inhalt des Creators</li>
              <li><Check size={15} aria-hidden="true" />Klarer Reisebezug, passt zum Reiseziel</li>
              <li><Check size={15} aria-hidden="true" />Werbung im Video gekennzeichnet</li>
            </ul>
            <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className="vr-orig">Original auf {p.label} öffnen<ExternalLink size={14} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="vr-actions">
          {video.status !== 'published' && <button type="button" className="vr-btn is-green" disabled={!!busy} onClick={onPublish}>Freigeben</button>}
          {video.status === 'submitted' && <button type="button" className="vr-btn is-red" disabled={!!busy} onClick={onReject}>Ablehnen</button>}
          {video.status === 'published' && <button type="button" className="vr-btn" disabled={!!busy} onClick={onOffline}>Offline nehmen</button>}
          <button type="button" className="vr-btn" onClick={onClose}>Schließen</button>
        </div>
      </div>
      <style>{`
.vr-overlay{position:fixed;inset:0;z-index:120;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.vr-box{background:#fff;border-radius:20px;width:min(920px,100%);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,sans-serif}
.vr-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #E2E8F0}
.vr-h{font-size:17px;font-weight:800;color:#0F172A}
.vr-x{width:40px;height:40px;border-radius:10px;border:0;background:#F1F5F9;color:#334155;display:grid;place-items:center;cursor:pointer}
.vr-body{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:20px;padding:18px;overflow-y:auto}
.vr-body.is-vertical{grid-template-columns:minmax(0,320px) minmax(0,1fr)}
.vr-frame{position:relative;width:100%;aspect-ratio:16/9;background:#0F172A;border-radius:14px;overflow:hidden}
.vr-frame.is-vertical{aspect-ratio:9/16;height:min(62dvh,560px);width:auto;max-width:100%;margin:0 auto;flex-shrink:0;justify-self:center}
.vr-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.vr-noframe{position:absolute;inset:0;display:grid;place-items:center;color:#94A3B8;font-size:14px}
.vr-info{display:flex;flex-direction:column;gap:12px;min-width:0}
.vr-plat{align-self:flex-start;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#FCE7F3;color:#BE185D}
.vr-title{margin:0;font-size:18px;font-weight:800;color:#0F172A;line-height:1.3;overflow-wrap:anywhere}
.vr-dl{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin:0;font-size:14px}
.vr-dl dt{color:#64748B}.vr-dl dd{margin:0;color:#0F172A;font-weight:600}
.vr-dl a{color:#0284C7;text-decoration:none}
.vr-label{display:block;font-size:12.5px;font-weight:700;color:#475569;margin-bottom:6px}
.vr-cover img{display:block;width:160px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:#F1F5F9}
.vr-cover img.is-vertical{width:96px;aspect-ratio:9/16}
.vr-warn{color:#B45309;font-size:13.5px;font-weight:600}
.vr-check{list-style:none;margin:0;padding:12px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;display:grid;gap:6px;font-size:13.5px;color:#334155}
.vr-check li{display:flex;gap:8px;align-items:center}
.vr-check svg{color:#059669;flex-shrink:0}
.vr-orig{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:700;color:#0284C7;text-decoration:none}
.vr-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:12px 18px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #E2E8F0;background:#fff}
.vr-btn{min-height:44px;padding:0 18px;border-radius:12px;border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer}
.vr-btn.is-green{background:#059669;border-color:#059669;color:#fff}
.vr-btn.is-red{background:#fff;border-color:#FCA5A5;color:#DC2626}
.vr-btn:disabled{opacity:.6;cursor:wait}
@media (max-width:720px){
  .vr-overlay{padding:0;align-items:stretch}
  .vr-box{border-radius:0;max-height:100dvh;height:100dvh}
  .vr-body,.vr-body.is-vertical{display:flex;flex-direction:column;padding:14px}
  .vr-frame.is-vertical{height:min(56dvh,520px)}
  .vr-actions .vr-btn{flex:1 1 0}
}
      `}</style>
    </div>
  );
}

const STATUS_META = {
  submitted: { label: 'Zur Prüfung',    color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)' },
  published: { label: 'Online',         color: '#059669', bg: 'rgba(5,150,105,0.12)' },
  rejected:  { label: 'Abgelehnt',      color: '#EF4444', bg: 'rgba(239,68,68,0.10)' },
  archived:  { label: 'Archiviert',     color: '#64748B', bg: 'rgba(100,116,139,0.10)' },
};

const btn = (color, bg) => ({
  padding: '7px 13px', borderRadius: '20px', border: 'none', minHeight: '34px',
  fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', background: bg, color,
});

export default function CreatorVideosAdminClient({ initialVideos, destinations = [] }) {
  const [videos, setVideos] = useState(initialVideos);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(null);
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');
  const [reviewId, setReviewId] = useState(null);
  const reviewing = videos.find(v => v.id === reviewId) ?? null;

  const destName = s => destinations.find(d => d.slug === s)?.name ?? s;
  const list = videos.filter(v => filter === 'all' || v.status === filter);

  async function patch(id, body) {
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/creator-videos/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler');
      setVideos(prev => prev.map(v => (v.id === id ? { ...v, ...data.video } : v)));
    } catch (e) { alert(e.message); } finally { setBusy(null); }
  }

  async function del(v) {
    if (!confirm(`„${v.title}“ endgültig löschen?`)) return;
    setBusy(v.id);
    try {
      const res = await fetch(`/api/admin/creator-videos/${v.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Fehler');
      setVideos(prev => prev.filter(x => x.id !== v.id));
    } catch (e) { alert(e.message); } finally { setBusy(null); }
  }

  async function confirmReject() {
    if (!reason.trim()) { alert('Bitte kurz begründen – der Creator sieht den Hinweis.'); return; }
    await patch(rejectId, { status: 'rejected', rejection_reason: reason });
    setRejectId(null); setReason(''); setReviewId(null);
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {['all', 'submitted', 'published', 'rejected', 'archived'].map(s => (
          <button key={s} type="button" onClick={() => setFilter(s)} style={{ padding: '7px 12px', borderRadius: '10px', border: 'none', fontSize: '12px', fontWeight: filter === s ? 700 : 500, cursor: 'pointer', fontFamily: 'inherit', background: filter === s ? '#0EA5E9' : '#F1F5F9', color: filter === s ? '#FFFFFF' : '#64748B' }}>
            {s === 'all' ? `Alle (${videos.length})` : `${STATUS_META[s].label} (${videos.filter(v => v.status === s).length})`}
          </button>
        ))}
      </div>

      {reviewing && !rejectId && (
        <VideoReview
          video={reviewing}
          destName={destName}
          busy={busy}
          onClose={() => setReviewId(null)}
          onPublish={async () => { await patch(reviewing.id, { status: 'published' }); setReviewId(null); }}
          onReject={() => { setRejectId(reviewing.id); setReason(''); }}
          onOffline={async () => { await patch(reviewing.id, { status: 'archived' }); setReviewId(null); }}
        />
      )}

      {rejectId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '440px', width: '100%' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>Video ablehnen</h3>
            <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 14px' }}>Der Hinweis wird dem Creator per E-Mail und im Creator-Bereich angezeigt.</p>
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={4} placeholder="z. B. Bitte nur Videos mit Reisebezug einreichen …"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #E2E8F0', fontSize: '16px', boxSizing: 'border-box', fontFamily: 'inherit', marginBottom: '14px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={confirmReject} style={{ ...btn('#FFFFFF', '#EF4444'), borderRadius: '10px', padding: '10px 18px' }}>Ablehnen</button>
              <button type="button" onClick={() => { setRejectId(null); setReason(''); }} style={{ ...btn('#64748B', '#F1F5F9'), borderRadius: '10px', padding: '10px 18px' }}>Abbrechen</button>
            </div>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', background: '#F8FAFC', borderRadius: '16px', border: '1px solid #E2E8F0', color: '#94A3B8', fontSize: '14px' }}>
          {videos.length === 0 ? 'Noch keine Videos eingereicht.' : 'Keine Videos für diesen Filter.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {list.map(v => {
            const st = STATUS_META[v.status] ?? STATUS_META.submitted;
            const c = v.creator_profiles;
            return (
              <div key={v.id} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap', padding: '12px 14px', borderRadius: '14px', background: '#FFFFFF', border: v.status === 'submitted' ? '1.5px solid rgba(14,165,233,0.35)' : '1.5px solid #E2E8F0', opacity: busy === v.id ? 0.6 : 1 }}>
                <button type="button" onClick={() => setReviewId(v.id)} title="Ansehen & prüfen" aria-label={`Video „${v.title}“ ansehen und prüfen`} style={{ padding: 0, border: 0, cursor: 'pointer', width: '54px', height: '72px', borderRadius: '10px', overflow: 'hidden', background: '#F1F5F9', display: 'grid', placeItems: 'center', color: '#94A3B8', flexShrink: 0 }}>
                  {v.cover_image_url ? <img src={v.cover_image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Film size={20} />}
                </button>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '20px', background: '#FCE7F3', color: '#BE185D' }}>🎬 {VIDEO_PLATFORMS[v.platform]?.label ?? v.platform}</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '20px', background: st.bg, color: st.color }}>{st.label}</span>
                  </div>
                  <p style={{ margin: '0 0 2px', fontWeight: 700, fontSize: '14px', color: '#0F172A' }}>{v.title}</p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px', color: '#94A3B8' }}>
                    {c?.display_name && <Link href={`/admin/creator-profiles/${c.id}`} style={{ color: '#0EA5E9', fontWeight: 600, textDecoration: 'none' }}>{c.display_name}</Link>}
                    {v.destination_slug && <span>📍 {destName(v.destination_slug)}</span>}
                    {v.submitted_at && <span>Eingereicht: {new Date(v.submitted_at).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' })}</span>}
                    {!v.cover_image_url && <span style={{ color: '#D97706' }}>ohne Titelbild</span>}
                  </div>
                  {v.status === 'rejected' && v.rejection_reason && <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#EF4444' }}>Grund: {v.rejection_reason}</p>}
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" onClick={() => setReviewId(v.id)} style={{ ...btn('#0369A1', '#E0F2FE'), display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Eye size={14} aria-hidden="true" />Ansehen &amp; prüfen</button>
                  {v.status !== 'published' && <button type="button" disabled={!!busy} onClick={() => patch(v.id, { status: 'published' })} style={btn('#059669', '#ECFDF5')}>Freigeben</button>}
                  {v.status === 'submitted' && <button type="button" disabled={!!busy} onClick={() => { setRejectId(v.id); setReason(''); }} style={btn('#EF4444', 'rgba(239,68,68,0.08)')}>Ablehnen</button>}
                  {v.status === 'published' && <button type="button" disabled={!!busy} onClick={() => patch(v.id, { status: 'archived' })} style={btn('#64748B', '#F1F5F9')}>Offline nehmen</button>}
                  <button type="button" disabled={!!busy} onClick={() => del(v)} aria-label="Löschen" style={{ ...btn('#EF4444', 'rgba(239,68,68,0.08)'), width: '34px', padding: 0 }}>×</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
