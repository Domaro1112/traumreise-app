'use client';

// Bequeme Eingabe für Blog-Abschnitte und FAQ statt rohem JSON.
// Intern bleibt es JSON (so wird es gespeichert) – bearbeitet wird aber in
// normalen Feldern, damit Anführungszeichen oder Zeilenumbrüche im Text
// nichts mehr kaputt machen können. Die JSON-Ansicht bleibt umschaltbar.

import { useMemo, useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Code2, LayoutList, AlertTriangle } from 'lucide-react';
import { LinkableField } from '@/components/admin/shared/LinkAssist';

/** Prüft JSON und liefert eine verständliche Fehlermeldung mit Zeile. */
export function jsonProblem(text, label) {
  const t = String(text ?? '').trim();
  if (!t) return null;
  try {
    const v = JSON.parse(t);
    if (!Array.isArray(v)) return `${label}: Der Inhalt muss eine Liste sein (beginnt mit „[“).`;
    return null;
  } catch (e) {
    const m = /position (\d+)/.exec(e.message);
    let where = '';
    if (m) {
      const pos = Number(m[1]);
      const before = t.slice(0, pos);
      const line = before.split('\n').length;
      where = ` in Zeile ${line}`;
    }
    return `${label}: Fehler im Format${where}. Häufige Ursache: ein gerades Anführungszeichen (") oder ein Zeilenumbruch mitten im Text. Tipp: in die Ansicht „Felder“ wechseln.`;
  }
}

const S = {
  card: { border: '1.5px solid #E2E8F0', borderRadius: '12px', padding: '14px', marginBottom: '12px', background: '#FFFFFF' },
  head: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' },
  num: { fontSize: '12px', fontWeight: 700, color: '#64748B' },
  label: { display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', margin: '10px 0 4px' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #E2E8F0', fontSize: '16px', fontFamily: 'inherit', boxSizing: 'border-box', background: '#FFFFFF' },
  textarea: { width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #E2E8F0', fontSize: '15px', lineHeight: 1.6, fontFamily: 'inherit', boxSizing: 'border-box', minHeight: '140px', resize: 'vertical', background: '#FFFFFF' },
  iconBtn: { width: '34px', height: '34px', display: 'grid', placeItems: 'center', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', cursor: 'pointer' },
  del: { width: '34px', height: '34px', display: 'grid', placeItems: 'center', borderRadius: '8px', border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer' },
  add: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '10px', border: '1.5px dashed #94A3B8', background: '#F8FAFC', color: '#334155', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
  toggle: { display: 'inline-flex', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '12px' },
  tBtn: on => ({ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px', fontSize: '12.5px', fontWeight: 600, border: 'none', cursor: 'pointer', background: on ? '#0F172A' : '#FFFFFF', color: on ? '#FFFFFF' : '#475569' }),
  err: { display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '10px 12px', borderRadius: '10px', background: '#FEF2F2', border: '1.5px solid #FECACA', color: '#991B1B', fontSize: '13px', lineHeight: 1.5, marginBottom: '10px' },
  mono: { fontFamily: 'monospace', fontSize: '13px', minHeight: '320px' },
};

const slugify = s => String(s ?? '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// Welcher Schlüssel trägt Überschrift bzw. Text? (ältere Artikel nutzen title/body)
const headKey = s => (['heading', 'title', 'subtitle', 'label'].find(k => typeof s[k] === 'string') ?? 'heading');
const bodyKey = s => (['content', 'body'].find(k => typeof s[k] === 'string') ?? 'content');

function ModeToggle({ mode, setMode, canFields }) {
  return (
    <div style={S.toggle} role="tablist" aria-label="Ansicht">
      <button type="button" role="tab" aria-selected={mode === 'fields'} disabled={!canFields} onClick={() => setMode('fields')} style={{ ...S.tBtn(mode === 'fields'), opacity: canFields ? 1 : 0.5 }}>
        <LayoutList size={13} /> Felder
      </button>
      <button type="button" role="tab" aria-selected={mode === 'json'} onClick={() => setMode('json')} style={S.tBtn(mode === 'json')}>
        <Code2 size={13} /> JSON
      </button>
    </div>
  );
}

function useParsed(value) {
  return useMemo(() => {
    const t = String(value ?? '').trim();
    if (!t) return { list: [], ok: true };
    try {
      const v = JSON.parse(t);
      return Array.isArray(v) ? { list: v, ok: true } : { list: [], ok: false };
    } catch {
      return { list: [], ok: false };
    }
  }, [value]);
}

function move(list, i, d) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const n = [...list];
  [n[i], n[j]] = [n[j], n[i]];
  return n;
}

// ── Inhaltsbereiche ─────────────────────────────────────────────────────────
export function SectionsEditor({ value, onChange, currentPath, placeholder, hotelLinks = false, articleImage = '', articlePlace = '' }) {
  const { list, ok } = useParsed(value);
  const [mode, setMode] = useState(ok ? 'fields' : 'json');
  const problem = jsonProblem(value, 'Inhaltsbereiche');
  const emit = arr => onChange(JSON.stringify(arr, null, 2));

  const update = (i, patch) => emit(list.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const setHeading = (i, v) => {
    const s = list[i];
    const patch = { [headKey(s)]: v };
    // ID nur automatisch setzen, solange sie noch nicht festgelegt war
    if (!s.id || s.id === slugify(s[headKey(s)])) patch.id = slugify(v) || s.id;
    update(i, patch);
  };

  return (
    <div>
      <ModeToggle mode={mode} setMode={setMode} canFields={ok} />
      {problem && <div style={S.err} role="alert"><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />{problem}</div>}

      {mode === 'json' || !ok ? (
        <LinkableField jsonMode currentPath={currentPath} value={value} onChange={onChange}
          style={{ ...S.textarea, ...S.mono }} placeholder={placeholder} />
      ) : (
        <div>
          {list.map((s, i) => {
            const hk = headKey(s), bk = bodyKey(s);
            return (
              <div key={i} style={S.card}>
                <div style={S.head}>
                  <span style={S.num}>Abschnitt {i + 1}</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button type="button" style={S.iconBtn} onClick={() => emit(move(list, i, -1))} disabled={i === 0} aria-label="Nach oben"><ChevronUp size={15} /></button>
                    <button type="button" style={S.iconBtn} onClick={() => emit(move(list, i, 1))} disabled={i === list.length - 1} aria-label="Nach unten"><ChevronDown size={15} /></button>
                    <button type="button" style={S.del} onClick={() => { if (confirm(`Abschnitt ${i + 1} löschen?`)) emit(list.filter((_, idx) => idx !== i)); }} aria-label="Abschnitt löschen"><Trash2 size={14} /></button>
                  </div>
                </div>

                <label style={S.label}>Überschrift</label>
                <input type="text" value={s[hk] ?? ''} onChange={e => setHeading(i, e.target.value)} style={S.input} placeholder="z. B. Die schönsten Strände" />

                <label style={S.label}>Text <span style={{ fontWeight: 400, color: '#94A3B8' }}>– Text markieren, um intern {hotelLinks ? 'oder ein Hotel ' : ''}zu verlinken</span></label>
                <LinkableField hotelLinks={hotelLinks} articleImage={articleImage} articlePlace={articlePlace} currentPath={currentPath} value={s[bk] ?? ''} onChange={v => update(i, { [bk]: v })} style={S.textarea} placeholder="Absätze mit einer Leerzeile trennen." />

                <label style={S.label}>Highlights <span style={{ fontWeight: 400, color: '#94A3B8' }}>– optional, ein Punkt pro Zeile</span></label>
                <textarea
                  value={(Array.isArray(s.highlights) ? s.highlights : []).join('\n')}
                  onChange={e => update(i, { highlights: e.target.value.split('\n') })}
                  onBlur={e => update(i, { highlights: e.target.value.split('\n').map(x => x.trim()).filter(Boolean) })}
                  style={{ ...S.textarea, minHeight: '70px' }}
                />

                <label style={S.label}>Tipp-Box <span style={{ fontWeight: 400, color: '#94A3B8' }}>– optional</span></label>
                <LinkableField hotelLinks={hotelLinks} articleImage={articleImage} articlePlace={articlePlace} currentPath={currentPath} value={s.tip ?? ''} onChange={v => update(i, { tip: v || undefined })} style={{ ...S.textarea, minHeight: '70px' }} />
              </div>
            );
          })}
          <button type="button" style={S.add} onClick={() => emit([...list, { id: `abschnitt-${list.length + 1}`, heading: '', content: '', highlights: [] }])}>
            <Plus size={14} /> Abschnitt hinzufügen
          </button>
        </div>
      )}
    </div>
  );
}

// ── FAQ ────────────────────────────────────────────────────────────────────
export function FaqJsonEditor({ value, onChange, currentPath, placeholder }) {
  const { list, ok } = useParsed(value);
  const [mode, setMode] = useState(ok ? 'fields' : 'json');
  const problem = jsonProblem(value, 'FAQ');
  const emit = arr => onChange(JSON.stringify(arr, null, 2));
  const update = (i, patch) => emit(list.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));

  return (
    <div>
      <ModeToggle mode={mode} setMode={setMode} canFields={ok} />
      {problem && <div style={S.err} role="alert"><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />{problem}</div>}

      {mode === 'json' || !ok ? (
        <LinkableField jsonMode currentPath={currentPath} value={value} onChange={onChange}
          style={{ ...S.textarea, ...S.mono, minHeight: '160px' }} placeholder={placeholder} />
      ) : (
        <div>
          {list.map((q, i) => (
            <div key={i} style={S.card}>
              <div style={S.head}>
                <span style={S.num}>Frage {i + 1}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" style={S.iconBtn} onClick={() => emit(move(list, i, -1))} disabled={i === 0} aria-label="Nach oben"><ChevronUp size={15} /></button>
                  <button type="button" style={S.iconBtn} onClick={() => emit(move(list, i, 1))} disabled={i === list.length - 1} aria-label="Nach unten"><ChevronDown size={15} /></button>
                  <button type="button" style={S.del} onClick={() => emit(list.filter((_, idx) => idx !== i))} aria-label="Frage löschen"><Trash2 size={14} /></button>
                </div>
              </div>
              <label style={S.label}>Frage</label>
              <input type="text" value={q.question ?? ''} onChange={e => update(i, { question: e.target.value })} style={S.input} />
              <label style={S.label}>Antwort</label>
              <LinkableField currentPath={currentPath} value={q.answer ?? ''} onChange={v => update(i, { answer: v })} style={{ ...S.textarea, minHeight: '90px' }} />
            </div>
          ))}
          <button type="button" style={S.add} onClick={() => emit([...list, { question: '', answer: '' }])}>
            <Plus size={14} /> Frage hinzufügen
          </button>
        </div>
      )}
    </div>
  );
}
