'use client';

import { useMemo, useRef, useState } from 'react';
import { Check, ExternalLink, Save, RotateCcw, Heading2, Heading3, List, Eye, PencilLine } from 'lucide-react';
import { PLACEHOLDERS, fillPlaceholders, parseLegalContent } from '@/lib/legal-pages';

const HEADING_FONT = 'var(--font-heading, "Poppins", system-ui, sans-serif)';

function todayLabel() {
  return new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'long', year: 'numeric' });
}

// ── Vorschau im Stil der öffentlichen Seite ───────────────────────────────
function Preview({ title, stand, content, legal }) {
  const { intro, sections } = useMemo(() => parseLegalContent(fillPlaceholders(content, legal)), [content, legal]);
  return (
    <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '14px', padding: '22px 24px', maxHeight: '72vh', overflowY: 'auto' }}>
      <h1 style={{ fontFamily: HEADING_FONT, fontSize: '26px', fontWeight: 700, color: '#0F172A', margin: '0 0 8px' }}>{title}</h1>
      {stand && <p style={{ fontSize: '12px', color: '#94A3B8', margin: '0 0 18px' }}>Stand: {stand}</p>}
      {intro && <p style={{ fontSize: '14px', color: '#334155', lineHeight: 1.75, margin: '0 0 22px', whiteSpace: 'pre-line' }}>{intro}</p>}
      {sections.map((s, i) => (
        <section key={i} style={{ marginBottom: '22px' }}>
          {s.heading && <h2 style={{ fontFamily: HEADING_FONT, fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 8px' }}>{s.heading}</h2>}
          {s.blocks.map((b, j) => {
            if (typeof b === 'string') return <p key={j} style={{ fontSize: '14px', color: '#475569', lineHeight: 1.75, margin: '0 0 10px', whiteSpace: 'pre-line' }}>{b}</p>;
            if (b.sub) return <h3 key={j} style={{ fontFamily: HEADING_FONT, fontSize: '14.5px', fontWeight: 700, color: '#0F172A', margin: '14px 0 6px' }}>{b.sub}</h3>;
            if (b.list) return <ul key={j} style={{ margin: '0 0 10px', paddingLeft: '18px', fontSize: '14px', color: '#475569', lineHeight: 1.75 }}>{b.list.map((it, k) => <li key={k}>{it}</li>)}</ul>;
            return null;
          })}
        </section>
      ))}
    </div>
  );
}

// ── Editor für eine Seite ─────────────────────────────────────────────────
function Editor({ item, legal, onSaved }) {
  const [title, setTitle] = useState(item.title);
  const [stand, setStand] = useState(item.stand || legal.updated || '');
  const [content, setContent] = useState(item.content);
  const [saved, setSaved] = useState({ title: item.title, stand: item.stand || legal.updated || '', content: item.content });
  const [custom, setCustom] = useState(item.custom);
  const [state, setState] = useState({ busy: false, msg: '', err: '' });
  const [view, setView] = useState('edit'); // Handy: edit | preview
  const ref = useRef(null);
  const dirty = title !== saved.title || stand !== saved.stand || content !== saved.content;

  function insert(before, after = '') {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const lineStart = content.lastIndexOf('\n', a - 1) + 1;
    const isLinePrefix = after === '' && /^(## |### |- )$/.test(before);
    const next = isLinePrefix
      ? content.slice(0, lineStart) + before + content.slice(lineStart)
      : content.slice(0, a) + before + content.slice(a, b) + after + content.slice(b);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = (isLinePrefix ? a : b) + before.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function save() {
    setState({ busy: true, msg: '', err: '' });
    try {
      const res = await fetch('/api/admin/legal-pages', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: item.slug, title, stand, content }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Speichern fehlgeschlagen.');
      setSaved({ title, stand, content });
      setCustom(true);
      onSaved?.(item.slug, { title, stand, content, custom: true });
      setState({ busy: false, msg: 'Gespeichert – auf der Website innerhalb einer Minute sichtbar.', err: '' });
    } catch (e) {
      setState({ busy: false, msg: '', err: e.message });
    }
  }

  async function reset() {
    if (!window.confirm(`„${item.title}“ auf den Standardtext zurücksetzen? Deine eigene Fassung wird gelöscht.`)) return;
    setState({ busy: true, msg: '', err: '' });
    try {
      const res = await fetch(`/api/admin/legal-pages?slug=${encodeURIComponent(item.slug)}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Zurücksetzen fehlgeschlagen.');
      const def = { title: item.defaultTitle ?? item.title, stand: legal.updated || '', content: item.defaultContent };
      setTitle(def.title); setStand(def.stand); setContent(def.content); setSaved(def);
      setCustom(false);
      onSaved?.(item.slug, { ...def, custom: false });
      setState({ busy: false, msg: 'Standardtext wiederhergestellt.', err: '' });
    } catch (e) {
      setState({ busy: false, msg: '', err: e.message });
    }
  }

  const tool = { display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '8px', border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#334155', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
  const input = { width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #E2E8F0', fontSize: '14px', fontFamily: 'inherit', color: '#0F172A', background: '#FFFFFF', boxSizing: 'border-box' };

  return (
    <section style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', padding: '20px 22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: custom ? '#DCFCE7' : '#F1F5F9', color: custom ? '#15803D' : '#64748B' }}>
          {custom ? 'Eigene Fassung' : 'Standardtext'}
        </span>
        <a href={item.path} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12.5px', color: '#0EA5E9', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
          {item.path} ansehen <ExternalLink size={11} />
        </a>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {state.msg && !dirty && <span style={{ fontSize: '12px', color: '#15803D', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Check size={13} /> {state.msg}</span>}
          {custom && (
            <button type="button" onClick={reset} disabled={state.busy} style={{ ...tool, color: '#B91C1C', borderColor: '#FECACA' }}>
              <RotateCcw size={13} /> Auf Standard zurücksetzen
            </button>
          )}
          <button type="button" onClick={save} disabled={!dirty || state.busy}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', border: 'none', fontSize: '13px', fontWeight: 700,
              cursor: dirty ? 'pointer' : 'default', background: dirty ? 'linear-gradient(135deg,#0EA5E9,#06B6D4)' : '#F1F5F9', color: dirty ? '#FFFFFF' : '#94A3B8' }}>
            <Save size={14} /> {state.busy ? 'Speichert …' : 'Speichern'}
          </button>
        </div>
      </div>
      {state.err && <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#B91C1C' }}>{state.err}</p>}

      <div className="lp-fields">
        <label style={{ display: 'grid', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#334155' }}>
          Seitentitel
          <input value={title} onChange={e => setTitle(e.target.value)} style={input} />
        </label>
        <label style={{ display: 'grid', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#334155' }}>
          Stand
          <div style={{ display: 'flex', gap: '6px' }}>
            <input value={stand} onChange={e => setStand(e.target.value)} placeholder="z. B. 29. November 2026" style={input} />
            <button type="button" onClick={() => setStand(todayLabel())} style={{ ...tool, whiteSpace: 'nowrap' }}>Heute</button>
          </div>
        </label>
      </div>

      <div className="lp-switch">
        <button type="button" onClick={() => setView('edit')} style={{ ...tool, ...(view === 'edit' ? { background: '#0F172A', color: '#FFFFFF', borderColor: '#0F172A' } : {}) }}><PencilLine size={13} /> Bearbeiten</button>
        <button type="button" onClick={() => setView('preview')} style={{ ...tool, ...(view === 'preview' ? { background: '#0F172A', color: '#FFFFFF', borderColor: '#0F172A' } : {}) }}><Eye size={13} /> Vorschau</button>
      </div>

      <div className="lp-grid">
        <div className={`lp-col ${view === 'edit' ? 'is-active' : ''}`}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
            <button type="button" onClick={() => insert('## ')} style={tool} title="Neuer Abschnitt"><Heading2 size={13} /> Abschnitt</button>
            <button type="button" onClick={() => insert('### ')} style={tool} title="Zwischenüberschrift"><Heading3 size={13} /> Unterpunkt</button>
            <button type="button" onClick={() => insert('- ')} style={tool} title="Aufzählungspunkt"><List size={13} /> Aufzählung</button>
            <select
              value=""
              onChange={e => { if (e.target.value) insert(`{{${e.target.value}}}`); e.target.value = ''; }}
              style={{ ...tool, paddingRight: '8px' }}
            >
              <option value="">Platzhalter einfügen …</option>
              {PLACEHOLDERS.map(p => <option key={p.key} value={p.key}>{`{{${p.key}}}`} – {p.label}</option>)}
            </select>
          </div>
          <textarea
            ref={ref}
            value={content}
            onChange={e => setContent(e.target.value)}
            spellCheck
            style={{ width: '100%', minHeight: '62vh', padding: '14px 16px', borderRadius: '12px', border: '1.5px solid #E2E8F0', fontSize: '13.5px', lineHeight: 1.7, color: '#0F172A', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', boxSizing: 'border-box', resize: 'vertical' }}
          />
        </div>
        <div className={`lp-col ${view === 'preview' ? 'is-active' : ''}`}>
          <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Vorschau</p>
          <Preview title={title} stand={stand} content={content} legal={legal} />
        </div>
      </div>
    </section>
  );
}

export default function LegalPagesClient({ items, loadError, legal }) {
  const [active, setActive] = useState(items[0]?.slug);
  const [pages, setPages] = useState(items);
  const item = pages.find(i => i.slug === active) ?? pages[0];

  return (
    <div>
      {loadError && (
        <div style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: '12px', padding: '14px 16px', marginBottom: '18px', fontSize: '13px', color: '#991B1B', lineHeight: 1.6 }}>
          <strong>Die Tabelle für die Rechtstexte fehlt noch.</strong> Bitte die Datei <code>supabase/rechtstexte.sql</code> einmal im Supabase SQL Editor ausführen.
          Bis dahin zeigt die Website die Standardtexte, und Speichern funktioniert nicht.
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
        {pages.map(i => (
          <button key={i.slug} type="button" onClick={() => setActive(i.slug)}
            style={{ padding: '9px 16px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
              border: i.slug === active ? '1.5px solid #0EA5E9' : '1.5px solid #E2E8F0',
              background: i.slug === active ? '#F0F9FF' : '#FFFFFF', color: i.slug === active ? '#0284C7' : '#334155' }}>
            {i.title}{i.custom ? ' •' : ''}
          </button>
        ))}
      </div>

      <details style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: '#475569', lineHeight: 1.7 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#0F172A' }}>So funktioniert das Textformat</summary>
        <ul style={{ margin: '10px 0 0', paddingLeft: '18px' }}>
          <li><code>## Überschrift</code> beginnt einen neuen Abschnitt, <code>### Unterpunkt</code> eine Zwischenüberschrift.</li>
          <li><code>- Text</code> am Zeilenanfang wird zum Aufzählungspunkt.</li>
          <li>Eine Leerzeile trennt Absätze. Einfache Zeilenumbrüche (z. B. in der Anschrift) bleiben erhalten.</li>
          <li>Text vor der ersten Überschrift erscheint als Einleitung.</li>
          <li>Platzhalter wie <code>{'{{name}}'}</code> oder <code>{'{{email}}'}</code> werden automatisch mit deinen Anbieterangaben gefüllt. Ist ein Wert leer (z. B. Telefon), entfällt die ganze Zeile.</li>
        </ul>
      </details>

      {item && (
        <Editor
          key={item.slug}
          item={item}
          legal={legal}
          onSaved={(slug, values) => setPages(list => list.map(p => (p.slug === slug ? { ...p, ...values } : p)))}
        />
      )}

      <style>{`
        .lp-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
        .lp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
        .lp-switch { display: none; gap: 8px; margin-bottom: 12px; }
        @media (max-width: 1100px) {
          .lp-fields { grid-template-columns: 1fr; }
          .lp-grid { grid-template-columns: 1fr; }
          .lp-switch { display: flex; }
          .lp-col { display: none; }
          .lp-col.is-active { display: block; }
        }
      `}</style>
    </div>
  );
}
