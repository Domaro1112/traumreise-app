'use client';

import { presenceInfo } from '@/lib/creator-presence';

// Aktivität eines Creator-Beitrags für den Admin:
// zuletzt bearbeitet (farbig), angelegt am, zuletzt im Creator-Hub.
const DAY = 86_400_000;
const TZ = { timeZone: 'Europe/Berlin' };

function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('de-DE', { ...TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
}
function fmtDateTime(ts) {
  return new Date(ts).toLocaleString('de-DE', { ...TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' Uhr';
}
function relative(ts, now) {
  const diff = Math.max(0, now - new Date(ts).getTime());
  const min = Math.round(diff / 60_000);
  if (min < 2) return 'gerade eben';
  if (min < 60) return `vor ${min} Min.`;
  const h = Math.round(diff / 3_600_000);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.round(diff / DAY);
  return d === 1 ? 'gestern' : `vor ${d} Tagen`;
}

// Grün: arbeitet dran · Gelb: Erinnerung sinnvoll · Grau: eingeschlafen
function tone(ts, now, status) {
  if (status === 'published' || status === 'archived') return { color: '#475569', bg: '#F1F5F9', dot: '#94A3B8', hint: '' };
  const days = (now - new Date(ts).getTime()) / DAY;
  if (days <= 3)  return { color: '#047857', bg: '#ECFDF5', dot: '#10B981', hint: 'arbeitet daran' };
  if (days <= 14) return { color: '#B45309', bg: '#FFFBEB', dot: '#F59E0B', hint: 'Erinnerung sinnvoll' };
  return { color: '#475569', bg: '#F1F5F9', dot: '#94A3B8', hint: 'länger nichts passiert' };
}

export default function SubmissionActivity({ s, now = Date.now() }) {
  const edited = s.updated_at || s.created_at;
  if (!edited) return null;
  const t = tone(edited, now, s.status);
  const seenAt = s.creator_profiles?.hub_last_seen_at;
  const presence = s.creator_profiles && 'hub_last_seen_at' in s.creator_profiles ? presenceInfo(seenAt, now) : null;

  return (
    <div className="sa">
      <style>{`
        .sa { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-top: 8px; font-size: 12px; line-height: 1.4; }
        .sa-chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; font-weight: 600; }
        .sa-dot { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 7px; }
        .sa-meta { color: #94A3B8; }
        .sa-meta b { color: #64748B; font-weight: 600; }
        @media (max-width: 560px) { .sa { flex-direction: column; align-items: flex-start; } }
      `}</style>
      <span className="sa-chip" style={{ color: t.color, background: t.bg }} title={`${fmtDateTime(edited)}${t.hint ? ` – ${t.hint}` : ''}`}>
        <span className="sa-dot" style={{ background: t.dot }} aria-hidden="true" />
        Zuletzt bearbeitet {relative(edited, now)} · {fmtDateTime(edited)}
      </span>
      {s.created_at && <span className="sa-meta">Angelegt: <b>{fmtDate(s.created_at)}</b></span>}
      {presence && (
        <span className="sa-meta" title={presence.title}>
          Creator-Hub: <b style={presence.online ? { color: '#047857' } : undefined}>{presence.online ? '● Gerade online' : presence.label.replace(/^Zuletzt /, '')}</b>
        </span>
      )}
    </div>
  );
}
