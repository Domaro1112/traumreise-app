'use client';

// Admin: von Creatorn eingereichte Videos prüfen und freigeben.

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Film } from 'lucide-react';
import { VIDEO_PLATFORMS, watchUrl } from '@/lib/creator-video';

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
    setRejectId(null); setReason('');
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
                <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer" title="Original ansehen" style={{ width: '54px', height: '72px', borderRadius: '10px', overflow: 'hidden', background: '#F1F5F9', display: 'grid', placeItems: 'center', color: '#94A3B8', flexShrink: 0 }}>
                  {v.cover_image_url ? <img src={v.cover_image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Film size={20} />}
                </a>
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
                  <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer" style={{ ...btn('#0369A1', '#EFF6FF'), display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none' }}>Ansehen<ExternalLink size={13} /></a>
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
