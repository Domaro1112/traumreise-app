'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, ChevronRight } from 'lucide-react';

function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${min} Min.`;
  const h = Math.round(min / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.round(h / 24);
  return d === 1 ? 'gestern' : `vor ${d} Tagen`;
}

export default function AdminNotificationBell({ notifications, align = 'right' }) {
  const { total = 0, sources = [], items = [], markAllSeen } = notifications ?? {};
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const active = sources.filter(s => s.count > 0);
  const labelOf = key => sources.find(s => s.key === key)?.label ?? '';
  const hasSince = active.some(s => s.kind === 'since');

  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-label={total > 0 ? `${total} neue Benachrichtigungen` : 'Benachrichtigungen'}
        aria-expanded={open}
        className={total > 0 ? 'admin-bell admin-bell-active' : 'admin-bell'}
        style={{
          position: 'relative', background: total > 0 ? '#FFF7ED' : 'none',
          border: total > 0 ? '1.5px solid #FDBA74' : '1.5px solid #E2E8F0',
          borderRadius: '8px', cursor: 'pointer', padding: '6px 8px',
          color: total > 0 ? '#EA580C' : '#94A3B8', display: 'flex', alignItems: 'center',
        }}
      >
        <Bell size={16} strokeWidth={2.2} />
        {total > 0 && (
          <span style={{
            position: 'absolute', top: '-7px', right: '-7px', minWidth: '19px', height: '19px', padding: '0 5px',
            borderRadius: '10px', background: '#EF4444', color: '#FFFFFF', fontSize: '11px', fontWeight: 800,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 2px #FFFFFF',
          }}>
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>

      {open && (
        <div role="dialog" aria-label="Benachrichtigungen" className="admin-bell-pop" style={{
          position: 'absolute', ...(align === 'left' ? { left: 0 } : { right: 0 }), top: 'calc(100% + 8px)', width: 'min(360px, calc(100vw - 24px))',
          background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '14px',
          boxShadow: '0 16px 40px rgba(15,23,42,0.16)', zIndex: 60, overflow: 'hidden',
        }}>
          <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9' }}>
            <strong style={{ fontSize: '14px', color: '#0F172A' }}>{total > 0 ? `${total} Neuigkeiten` : 'Alles erledigt'}</strong>
            {hasSince && (
              <button type="button" onClick={markAllSeen} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: '#0284C7', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                <CheckCheck size={13} /> Als gesehen markieren
              </button>
            )}
          </div>

          {active.length === 0 ? (
            <p style={{ margin: 0, padding: '18px 16px', fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>
              Keine neuen Anfragen, Bewerbungen oder Abonnenten. Neue Einträge erscheinen hier automatisch.
            </p>
          ) : (
            <>
              <div style={{ padding: '6px 6px 2px' }}>
                {active.map(s => (
                  <Link key={s.key} href={s.href} onClick={() => setOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 10px', borderRadius: '10px', textDecoration: 'none', color: '#0F172A' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                    <span style={{ minWidth: '24px', height: '22px', padding: '0 6px', borderRadius: '11px', background: s.kind === 'todo' ? '#FEE2E2' : '#E0F2FE', color: s.kind === 'todo' ? '#B91C1C' : '#0369A1', fontSize: '12px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      {s.count}
                    </span>
                    <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 600 }}>{s.count === 1 ? s.one : s.many}</span>
                    <ChevronRight size={14} color="#94A3B8" />
                  </Link>
                ))}
              </div>
              {items.length > 0 && (
                <div style={{ borderTop: '1px solid #F1F5F9', padding: '8px 6px 8px', maxHeight: '260px', overflowY: 'auto' }}>
                  <p style={{ margin: '2px 10px 6px', fontSize: '11px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Zuletzt eingegangen</p>
                  {items.map((it, i) => (
                    <Link key={i} href={it.href} onClick={() => setOpen(false)}
                      style={{ display: 'block', padding: '7px 10px', borderRadius: '8px', textDecoration: 'none' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                      <span style={{ display: 'block', fontSize: '13px', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.title}</span>
                      <span style={{ fontSize: '11.5px', color: '#94A3B8' }}>{labelOf(it.source)} · {ago(it.at)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
      <style>{`
        @keyframes admin-bell-ring { 0%,100% { transform: rotate(0) } 10%,30% { transform: rotate(-12deg) } 20%,40% { transform: rotate(12deg) } 50% { transform: rotate(0) } }
        .admin-bell-active svg { animation: admin-bell-ring 2.4s ease-in-out 3; transform-origin: 50% 10%; }
        @media (prefers-reduced-motion: reduce) { .admin-bell-active svg { animation: none; } }
      `}</style>
    </div>
  );
}
