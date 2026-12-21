'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Eye, Power, PowerOff, Lightbulb, Plus, Clock, EyeOff, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '16px', padding: 'clamp(16px,3vw,22px)', marginBottom: '16px' };
const h2 = { margin: '0 0 4px', fontSize: '17px', fontWeight: 800, color: '#0F172A' };
const hint = { margin: '0 0 14px', fontSize: '13px', color: '#64748B', lineHeight: 1.55 };

const MODES = [
  { id: 'off', label: 'Aus', icon: PowerOff, text: 'Nur der bisherige Reisefinder. Keine Kosten.' },
  { id: 'preview', label: 'Vorschau', icon: Eye, text: 'KI nur für dich (eingeloggt im Admin). Besucher sehen den bisherigen Finder.' },
  { id: 'on', label: 'An', icon: Power, text: 'KI für alle Besucher, bis das Monatslimit erreicht ist.' },
];

const STATUS_LABEL = { new: 'Neu', later: 'Später', ignored: 'Ignoriert', created: 'Angelegt' };

export default function KiFinderAdminClient() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState('');
  const [threshold, setThreshold] = useState('');
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/ki-finder', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Laden fehlgeschlagen.');
      setData(json);
      if (json.settings) {
        setLimit(String(json.settings.monthlyLimit));
        setThreshold(String(json.settings.ideaThreshold));
      }
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function save(patch, okText) {
    setBusy(true); setError(''); setMsg('');
    try {
      const res = await fetch('/api/admin/ki-finder', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Speichern fehlgeschlagen.');
      setMsg(okText); await load();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  async function ideaAction(key, action) {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/admin/ki-finder/ideas', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, action }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Speichern fehlgeschlagen.');
      await load();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  if (!data && !error) return <p style={{ color: '#64748B', fontSize: '14px' }}>Lädt …</p>;
  if (data?.missing) {
    return (
      <div style={{ padding: '16px 18px', borderRadius: '12px', background: '#FFFBEB', border: '1.5px solid #FDE68A', color: '#92400E', fontSize: '14px' }}>
        Bitte zuerst <code>supabase/ki-reisefinder.sql</code> in Supabase ausführen.
      </div>
    );
  }

  const s = data?.settings ?? {};
  const u = data?.usage ?? {};
  const pct = s.monthlyLimit ? Math.min(100, Math.round((u.requests / s.monthlyLimit) * 100)) : 100;
  const now = Date.now();
  const isOpen = i => i.times >= s.ideaThreshold && (i.status === 'new' || (i.status === 'later' && i.snooze_until && new Date(i.snooze_until).getTime() < now));
  const ideas = (data?.ideas ?? []).filter(i => showAll || i.status === 'new' || i.status === 'later');
  const openCount = (data?.ideas ?? []).filter(isOpen).length;

  return (
    <div style={{ maxWidth: '920px' }}>
      {error && <div role="alert" style={{ padding: '12px 14px', borderRadius: '12px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: '14px', marginBottom: '14px' }}>{error}</div>}
      {msg && <div style={{ padding: '12px 14px', borderRadius: '12px', background: '#F0FDF4', border: '1px solid #BBF7D0', color: '#166534', fontSize: '14px', marginBottom: '14px' }}>{msg}</div>}

      {!data?.hasKey && (
        <div style={{ ...card, background: '#FFFBEB', border: '1.5px solid #FDE68A', color: '#92400E', display: 'flex', gap: '10px' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '14px', lineHeight: 1.6 }}>
            <strong>Noch kein API-Schlüssel hinterlegt.</strong> Trage in Vercel unter Settings → Environment Variables <code>ANTHROPIC_API_KEY</code> ein und stelle die Seite neu bereit. Bis dahin bleibt die KI aus.
          </div>
        </div>
      )}

      <section style={card} aria-label="Schalter">
        <h2 style={h2}><Bot size={16} style={{ verticalAlign: '-2px', marginRight: '6px' }} />Schalter</h2>
        <p style={hint}>Modell: {data?.model}. Texte werden persönlich geschrieben, Ziele, Kosten und Reisedaten kommen weiter aus der geprüften Liste.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: '10px' }}>
          {MODES.map(m => {
            const active = s.mode === m.id;
            const Icon = m.icon;
            return (
              <button key={m.id} type="button" disabled={busy || active || (m.id !== 'off' && !data?.hasKey)}
                onClick={() => {
                  if (m.id === 'on' && !window.confirm('KI für alle Besucher einschalten? Vorher bitte den Datenschutz-Text ergänzen.')) return;
                  save({ mode: m.id }, `Modus „${m.label}“ gespeichert.`);
                }}
                style={{ textAlign: 'left', minHeight: '48px', padding: '14px', borderRadius: '14px', cursor: active ? 'default' : 'pointer', fontFamily: 'inherit',
                  border: `2px solid ${active ? '#0EA5E9' : '#E2E8F0'}`, background: active ? '#F0F9FF' : '#FFFFFF',
                  opacity: (m.id !== 'off' && !data?.hasKey) ? 0.5 : 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 800, color: active ? '#0369A1' : '#0F172A' }}>
                  <Icon size={16} /> {m.label} {active && <CheckCircle2 size={15} color="#0EA5E9" style={{ marginLeft: 'auto' }} />}
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '4px', lineHeight: 1.5 }}>{m.text}</div>
              </button>
            );
          })}
        </div>
      </section>

      <section style={card} aria-label="Nutzung">
        <h2 style={h2}>Nutzung diesen Monat</h2>
        <p style={hint}>Gezählt wird jede Anfrage an die KI. Ist das Limit erreicht, läuft bis Monatsende der bisherige Finder.</p>
        <div style={{ height: '10px', borderRadius: '6px', background: '#F1F5F9', overflow: 'hidden', marginBottom: '8px' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: pct >= 90 ? '#EF4444' : '#0EA5E9' }} />
        </div>
        <div style={{ fontSize: '14px', color: '#0F172A', fontWeight: 700, marginBottom: '12px' }}>{u.requests ?? 0} von {s.monthlyLimit} Anfragen</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,150px),1fr))', gap: '8px', fontSize: '13px', color: '#334155' }}>
          <Stat label="Erfolgreich" value={u.ok} />
          <Stat label="Freitext ignoriert" value={u.offtopic} />
          <Stat label="Rückfall (Fehler)" value={u.fallback} />
          <Stat label="Begrenzt" value={u.limited} />
          <Stat label="Tokens (ein/aus)" value={`${fmt(u.inputTokens)} / ${fmt(u.outputTokens)}`} />
          <Stat label="Ø Antwortzeit" value={u.avgMs ? `${(u.avgMs / 1000).toFixed(1)} s` : '–'} />
        </div>
        {u.lastErrors?.length > 0 && (
          <details style={{ marginTop: '12px', fontSize: '12.5px', color: '#64748B' }}>
            <summary style={{ cursor: 'pointer', minHeight: '32px' }}>Letzte Rückfälle</summary>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
              {u.lastErrors.map((e, i) => <li key={i}>{new Date(e.at).toLocaleString('de-DE')}: {e.reason}</li>)}
            </ul>
          </details>
        )}
        <form onSubmit={e => { e.preventDefault(); save({ monthlyLimit: limit, ideaThreshold: threshold }, 'Gespeichert.'); }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #F1F5F9' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
            Monatslimit (Anfragen)
            <input type="number" inputMode="numeric" min={0} max={100000} value={limit} onChange={e => setLimit(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
            Hinweis ab … Vorschlägen
            <input type="number" inputMode="numeric" min={1} max={100} value={threshold} onChange={e => setThreshold(e.target.value)} style={inputStyle} />
          </label>
          <button type="submit" disabled={busy} style={btnPrimary}>Speichern</button>
        </form>
      </section>

      <section style={card} aria-label="Reiseziel-Ideen">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <h2 style={h2}><Lightbulb size={16} style={{ verticalAlign: '-2px', marginRight: '6px' }} />Reiseziel-Ideen {openCount > 0 && <span style={{ marginLeft: '6px', padding: '2px 8px', borderRadius: '10px', background: '#FEE2E2', color: '#B91C1C', fontSize: '12px' }}>{openCount} zu erledigen</span>}</h2>
          <label style={{ fontSize: '13px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', minHeight: '40px' }}>
            <input type="checkbox" checked={showAll} onChange={e => setShowAll(e.target.checked)} /> Auch ignorierte und angelegte zeigen
          </label>
        </div>
        <p style={hint}>Überraschungsziele, die die KI vorschlägt und die es bei uns noch nicht gibt. Ab {s.ideaThreshold} Vorschlägen erscheint ein Hinweis in der Glocke.</p>
        {ideas.length === 0 && <p style={{ fontSize: '14px', color: '#94A3B8', margin: 0 }}>Noch keine Ideen.</p>}
        <div style={{ display: 'grid', gap: '10px' }}>
          {ideas.map(i => (
            <div key={i.key} style={{ padding: '14px', borderRadius: '14px', border: `1.5px solid ${isOpen(i) ? '#FCA5A5' : '#E2E8F0'}`, background: isOpen(i) ? '#FFF7F7' : '#FFFFFF' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '15px', color: '#0F172A' }}>{i.destination}</strong>
                <span style={{ fontSize: '13px', color: '#64748B' }}>{i.country}</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#0369A1', background: '#E0F2FE', padding: '2px 8px', borderRadius: '10px' }}>{i.times}× vorgeschlagen</span>
                <span style={{ fontSize: '12px', color: '#94A3B8' }}>{STATUS_LABEL[i.status]}{i.status === 'later' && i.snooze_until ? ` bis ${new Date(i.snooze_until).toLocaleDateString('de-DE')}` : ''}</span>
              </div>
              {i.last_reason && <p style={{ margin: '6px 0 10px', fontSize: '13px', color: '#475569', lineHeight: 1.55, overflowWrap: 'anywhere' }}>{i.last_reason}</p>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {i.status !== 'created' && (
                  <Link href="/admin/reiseziele/neu" onClick={() => ideaAction(i.key, 'created')} style={{ ...btnSmall, background: '#0EA5E9', color: '#FFFFFF', border: '1px solid #0EA5E9' }}>
                    <Plus size={14} /> Reiseziel anlegen
                  </Link>
                )}
                {i.status !== 'later' && i.status !== 'created' && (
                  <button type="button" disabled={busy} onClick={() => ideaAction(i.key, 'later')} style={btnSmall}><Clock size={14} /> Später (30 Tage)</button>
                )}
                {i.status !== 'ignored' && i.status !== 'created' && (
                  <button type="button" disabled={busy} onClick={() => ideaAction(i.key, 'ignored')} style={btnSmall}><EyeOff size={14} /> Ignorieren</button>
                )}
                {(i.status === 'ignored' || i.status === 'created') && (
                  <button type="button" disabled={busy} onClick={() => ideaAction(i.key, 'new')} style={btnSmall}><RotateCcw size={14} /> Zurücksetzen</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ padding: '10px 12px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #F1F5F9' }}>
      <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>{label}</div>
      <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{value ?? 0}</div>
    </div>
  );
}

const fmt = n => (Number(n) || 0).toLocaleString('de-DE');
const inputStyle = { display: 'block', marginTop: '6px', width: '170px', maxWidth: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #E2E8F0', fontSize: '16px', fontFamily: 'inherit' };
const btnPrimary = { minHeight: '44px', padding: '10px 18px', borderRadius: '12px', border: 'none', background: '#0EA5E9', color: '#FFFFFF', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' };
const btnSmall = { display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '40px', padding: '8px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#334155', fontSize: '13px', fontWeight: 600, cursor: 'pointer', textDecoration: 'none', fontFamily: 'inherit' };
