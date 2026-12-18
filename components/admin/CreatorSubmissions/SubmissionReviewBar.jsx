'use client';

import { useState } from 'react';
import { FUNDING, visitedLabel, partyLabel, normalizeExperience } from '@/lib/creator-experience';

// Feste Prüfleiste unten in der Admin-Vorschau eines Creator-Beitrags:
// Status, Hinweise und Freigabe direkt auf der Seite.
const STATUS = {
  draft:     { label: 'Entwurf',        color: '#B45309', bg: '#FEF3C7' },
  submitted: { label: 'Zur Prüfung',    color: '#0369A1', bg: '#E0F2FE' },
  published: { label: 'Veröffentlicht', color: '#047857', bg: '#D1FAE5' },
  rejected:  { label: 'Abgelehnt',      color: '#B91C1C', bg: '#FEE2E2' },
  archived:  { label: 'Archiviert',     color: '#475569', bg: '#E2E8F0' },
};
const PUBLIC_PATH = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };

export default function SubmissionReviewBar({ review }) {
  const [status, setStatus] = useState(review.status);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState(review.rejectionReason || '');
  const [showLinks, setShowLinks] = useState(false);
  const [highlighted, setHighlighted] = useState(Boolean(review.highlightedAt));
  const st = STATUS[status] ?? STATUS.draft;
  const publicUrl = `/${PUBLIC_PATH[review.type] ?? 'reiseguides'}/${review.slug}`;

  async function change(next, extra = {}) {
    setError(''); setBusy(next);
    try {
      const res = await fetch(`/api/admin/creator-submissions/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next, ...extra }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Speichern fehlgeschlagen.');
      setStatus(json.submission?.status ?? next);
      if ((json.submission?.status ?? next) !== 'published') setHighlighted(false);
      setRejecting(false);
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }

  async function toggleHighlight() {
    setError(''); setBusy('hl');
    try {
      const res = await fetch(`/api/admin/creator-submissions/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ highlighted: !highlighted }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Speichern fehlgeschlagen.');
      setHighlighted(!highlighted);
    } catch (e) { setError(e.message); }
    finally { setBusy(''); }
  }

  function reject() {
    if (!reason.trim()) { setError('Bitte einen Grund angeben – der Creator sieht ihn.'); return; }
    change('rejected', { rejection_reason: reason.trim() });
  }

  const canPublish = status !== 'published' && status !== 'archived';
  const canReject = status === 'submitted';

  return (
    <div className="srb" role="region" aria-label="Beitrag prüfen">
      <div className="srb-in">
        <div className="srb-info">
          <span className="srb-st" style={{ color: st.color, background: st.bg }}>{st.label}</span>
          <span className="srb-txt">
            <b>Admin-Vorschau</b>{review.creatorName ? ` · von ${review.creatorName}` : ''}
            {review.submittedAt ? ` · eingereicht ${new Date(review.submittedAt).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' })}` : ''}
          </span>
        </div>

        {(() => {
          const e = normalizeExperience(review.experience);
          const sponsored = e?.funding === 'sponsored' || e?.funding === 'partly';
          return (
            <p className="srb-exp" style={{ flex: '1 1 100%', margin: 0, fontSize: '13px', color: !e ? '#FCA5A5' : sponsored ? '#FDE68A' : '#A7F3D0' }}>
              <b>Erlebt-Siegel:</b>{' '}
              {e ? [e.visited && `zuletzt dort ${visitedLabel(e.visited)}`, e.funding && FUNDING[e.funding], partyLabel(e)].filter(Boolean).join(' · ') : 'nicht angegeben'}
              {sponsored ? ' – wird als Werbung gekennzeichnet' : ''}
            </p>
          );
        })()}

        {(!review.profilePublished || review.partnerLinks.length > 0) && (
          <div className="srb-notes">
            {!review.profilePublished && (
              <p className="srb-note">Das Creator-Profil ist noch nicht freigegeben. Der Beitrag erscheint öffentlich erst, wenn auch das Profil veröffentlicht ist.</p>
            )}
            {review.partnerLinks.length > 0 && (
              <p className="srb-note">
                Enthält {review.partnerLinks.length} eigene{review.partnerLinks.length === 1 ? 'n Partnerlink' : ' Partnerlinks'} –{' '}
                <button type="button" className="srb-linkbtn" onClick={() => setShowLinks(v => !v)}>{showLinks ? 'ausblenden' : 'vor der Freigabe prüfen'}</button>
              </p>
            )}
            {showLinks && (
              <ul className="srb-links">
                {review.partnerLinks.map((l, i) => (
                  <li key={i}>{l.label ? `${l.label}: ` : ''}<a href={l.url} target="_blank" rel="noopener noreferrer nofollow">{l.url}</a></li>
                ))}
              </ul>
            )}
          </div>
        )}

        {rejecting && (
          <div className="srb-reject">
            <label htmlFor="srb-reason">Grund für die Ablehnung (der Creator sieht ihn)</label>
            <textarea id="srb-reason" value={reason} onChange={e => setReason(e.target.value)} rows={3} maxLength={600} placeholder="z. B. Bitte eigene Fotos verwenden und die Anreise ergänzen." />
          </div>
        )}

        {error && <p className="srb-err" role="alert">{error}</p>}
        {status === 'published' && !rejecting && <p className="srb-ok" role="status">✓ Veröffentlicht{highlighted ? ' · ★ Highlight ganz oben im Reiseblog' : ''}. <a href={publicUrl} target="_blank" rel="noopener noreferrer">Öffentliche Seite ansehen ↗</a></p>}

        <div className="srb-actions">
          <a href="/admin/creator-submissions" className="srb-btn srb-ghost">← Liste</a>
          {rejecting ? (
            <>
              <button type="button" className="srb-btn srb-ghost" onClick={() => { setRejecting(false); setError(''); }} disabled={!!busy}>Abbrechen</button>
              <button type="button" className="srb-btn srb-red" onClick={reject} disabled={!!busy}>{busy === 'rejected' ? '⟳ …' : 'Ablehnen'}</button>
            </>
          ) : (
            <>
              {canReject && <button type="button" className="srb-btn srb-redghost" onClick={() => { setRejecting(true); setError(''); }} disabled={!!busy}>Ablehnen</button>}
              {status === 'published' && <button type="button" className={`srb-btn ${highlighted ? 'srb-orange' : 'srb-ghost'}`} onClick={toggleHighlight} disabled={!!busy}>{busy === 'hl' ? '⟳ …' : highlighted ? '★ Highlight entfernen' : '☆ Als Highlight zeigen'}</button>}
              {status === 'published' && <button type="button" className="srb-btn srb-ghost" onClick={() => change('draft')} disabled={!!busy}>{busy === 'draft' ? '⟳ …' : 'Zurückziehen'}</button>}
              {canPublish && <button type="button" className="srb-btn srb-green" onClick={() => change('published')} disabled={!!busy}>{busy === 'published' ? '⟳ Veröffentlichen…' : 'Veröffentlichen'}</button>}
            </>
          )}
        </div>
      </div>
      <div className="srb-spacer" aria-hidden="true" />
      <style>{`
.srb-spacer{height:200px}
.srb .srb-in{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;width:min(980px,calc(100% - 24px));box-sizing:border-box;background:#0F172A;color:#E2E8F0;border-radius:18px;padding:12px 14px;box-shadow:0 12px 40px rgba(15,23,42,.35);display:flex;flex-wrap:wrap;gap:10px;align-items:center;max-height:calc(100vh - 100px);overflow-y:auto;font-family:system-ui,-apple-system,sans-serif}
.srb-info{display:flex;gap:10px;align-items:center;min-width:0;flex:1 1 300px}
.srb-st{flex-shrink:0;font-size:12px;font-weight:800;border-radius:999px;padding:4px 10px}
.srb-txt{font-size:13.5px;line-height:1.4;min-width:0}
.srb-notes{flex:1 1 100%;display:grid;gap:6px}
.srb-note{margin:0;font-size:13px;line-height:1.45;color:#FDE68A}
.srb-linkbtn{background:none;border:0;padding:0;color:#FDE68A;text-decoration:underline;font:inherit;cursor:pointer}
.srb-links{margin:0;padding-left:18px;font-size:12.5px;color:#CBD5E1;word-break:break-all}
.srb-links a{color:#7DD3FC}
.srb-reject{flex:1 1 100%;display:grid;gap:6px}
.srb-reject label{font-size:13px;font-weight:700}
.srb-reject textarea{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid #334155;background:#1E293B;color:#F8FAFC;padding:10px 12px;font-size:16px;font-family:inherit;resize:vertical}
.srb-err{flex:1 1 100%;margin:0;font-size:13px;font-weight:700;color:#FCA5A5}
.srb-ok{flex:1 1 100%;margin:0;font-size:13px;font-weight:700;color:#6EE7B7}
.srb-ok a{color:#6EE7B7}
.srb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
.srb-btn{min-height:44px;padding:0 16px;border-radius:12px;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;border:0;white-space:nowrap}
.srb-btn:disabled{opacity:.6;cursor:wait}
.srb-ghost{background:#1E293B;color:#E2E8F0;border:1px solid #334155}
.srb-green{background:#10B981;color:#FFFFFF}
.srb-red{background:#EF4444;color:#FFFFFF}
.srb-orange{background:#EA580C;color:#FFFFFF}
.srb-redghost{background:transparent;color:#FCA5A5;border:1px solid #7F1D1D}
@media (max-width:640px){
  .srb .srb-in{border-radius:16px;padding:10px 12px}
  .srb-actions{margin-left:0;width:100%}
  .srb-actions .srb-btn{flex:1 1 0;padding:0 10px}
}
      `}</style>
    </div>
  );
}
