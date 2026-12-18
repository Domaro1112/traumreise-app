'use client';

// Bausteine für das Creator-Profil-Formular:
//   TravelProfileEditor – Reisestil-Steckbrief (Budget, Tempo, mit wem, Unterkunft)
//   PackingListEditor   – „Das packe ich ein“: Produkte aus „Koffer & Gepäck“ mit Begründung

import { useMemo, useState } from 'react';
import { TRAVEL_PROFILE_FIELDS, PACKING_MAX, PACKING_NOTE_MAX } from '@/lib/creator-extras';
import { LUGGAGE_SECTIONS } from '@/lib/luggage-config';

export function TravelProfileEditor({ value = {}, onChange }) {
  const toggle = (key, id) => {
    const f = TRAVEL_PROFILE_FIELDS[key];
    if (f.multi) {
      const cur = Array.isArray(value[key]) ? value[key] : [];
      const next = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id].slice(-f.max);
      onChange({ ...value, [key]: next });
    } else {
      onChange({ ...value, [key]: value[key] === id ? undefined : id });
    }
  };
  return (
    <div className="pxe">
      <style>{CSS}</style>
      {Object.entries(TRAVEL_PROFILE_FIELDS).map(([key, f]) => (
        <fieldset key={key} className="pxe-set">
          <legend className="pxe-legend">{f.label}{f.multi && <span> · bis zu {f.max}</span>}</legend>
          <div className="pxe-chips">
            {f.options.map(o => {
              const on = f.multi ? (value[key] ?? []).includes(o.id) : value[key] === o.id;
              return (
                <button key={o.id} type="button" className={`pxe-chip${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(key, o.id)}>
                  {o.icon && <b>{o.icon}</b>}{o.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export function PackingListEditor({ products = [], value = [], onChange }) {
  const [picking, setPicking] = useState(false);
  const [section, setSection] = useState('alle');
  const byId = useMemo(() => new Map(products.map(p => [p.id, p])), [products]);
  const chosen = value.filter(v => byId.has(v.product_id));
  const chosenIds = new Set(chosen.map(v => v.product_id));
  const sections = LUGGAGE_SECTIONS.filter(s => products.some(p => p.section === s.id));
  const pool = products.filter(p => !chosenIds.has(p.id) && (section === 'alle' || p.section === section));
  const full = chosen.length >= PACKING_MAX;

  const add = id => { onChange([...chosen, { product_id: id, note: '' }]); if (chosen.length + 1 >= PACKING_MAX) setPicking(false); };
  const remove = id => onChange(chosen.filter(v => v.product_id !== id));
  const setNote = (id, note) => onChange(chosen.map(v => (v.product_id === id ? { ...v, note } : v)));
  const move = (i, d) => { const n = [...chosen]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };

  if (!products.length) return <p className="pxe-empty">Gerade sind keine Produkte verfügbar.</p>;

  return (
    <div className="pxe">
      <style>{CSS}</style>
      {chosen.length > 0 && (
        <ol className="pxe-list">
          {chosen.map((v, i) => {
            const p = byId.get(v.product_id);
            return (
              <li key={v.product_id} className="pxe-item">
                <div className="pxe-item-top">
                  <span className="pxe-thumb">{p.image_url ? <img src={p.image_url} alt="" /> : '🧳'}</span>
                  <span className="pxe-name">{p.name}</span>
                  <span className="pxe-tools">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Nach oben">↑</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === chosen.length - 1} aria-label="Nach unten">↓</button>
                    <button type="button" className="is-del" onClick={() => remove(v.product_id)} aria-label={`${p.name} entfernen`}>✕</button>
                  </span>
                </div>
                <label className="pxe-note">
                  <span>Warum ist es dabei? <em>(empfohlen)</em></span>
                  <input value={v.note ?? ''} maxLength={PACKING_NOTE_MAX} onChange={e => setNote(v.product_id, e.target.value)} placeholder="z. B. Seit drei Reisen dabei – passt in jedes Handgepäckfach" />
                </label>
              </li>
            );
          })}
        </ol>
      )}

      {picking ? (
        <div className="pxe-picker">
          <div className="pxe-tabs">
            {[{ id: 'alle', label: 'Alle' }, ...sections].map(s => (
              <button key={s.id} type="button" className={`pxe-tab${section === s.id ? ' is-on' : ''}`} onClick={() => setSection(s.id)}>{s.label}</button>
            ))}
          </div>
          {pool.length === 0 ? <p className="pxe-empty">Alle Produkte dieses Bereichs sind schon auf deiner Liste.</p> : (
            <div className="pxe-grid">
              {pool.map(p => (
                <button key={p.id} type="button" className="pxe-prod" onClick={() => add(p.id)} disabled={full}>
                  <span className="pxe-prod-img">{p.image_url ? <img src={p.image_url} alt="" loading="lazy" /> : '🧳'}</span>
                  <span className="pxe-prod-name">{p.name}</span>
                  <span className="pxe-prod-add">+ Hinzufügen</span>
                </button>
              ))}
            </div>
          )}
          <button type="button" className="pxe-done" onClick={() => setPicking(false)}>Fertig</button>
        </div>
      ) : (
        <button type="button" className="pxe-add" onClick={() => setPicking(true)} disabled={full}>
          {full ? `Höchstens ${PACKING_MAX} Produkte` : chosen.length ? '+ Weiteres Produkt hinzufügen' : '+ Produkte auswählen'}
        </button>
      )}
    </div>
  );
}

const CSS = `
.pxe{display:flex;flex-direction:column;gap:14px}
.pxe-set{margin:0;padding:0;border:0;min-width:0}
.pxe-legend{padding:0;margin:0 0 8px;font-size:13px;font-weight:700;color:#374151}
.pxe-legend span{color:#94A3B8;font-weight:500}
.pxe-chips{display:flex;flex-wrap:wrap;gap:8px}
.pxe-chip{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:0 14px;border-radius:999px;border:1.5px solid #E2E8F0;background:#F8FAFF;color:#334155;font-size:14.5px;font-weight:600;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pxe-chip b{color:#0369A1;font-weight:800}
.pxe-chip.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.pxe-chip.is-on b{color:#7DD3FC}
.pxe-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.pxe-item{padding:12px 14px;border-radius:14px;border:1.5px solid #E2E8F0;background:#F8FAFC;display:flex;flex-direction:column;gap:10px}
.pxe-item-top{display:flex;align-items:center;gap:10px;min-width:0}
.pxe-thumb{flex-shrink:0;width:44px;height:44px;border-radius:10px;background:#fff;border:1px solid #E2E8F0;display:grid;place-items:center;overflow:hidden;font-size:20px}
.pxe-thumb img{width:100%;height:100%;object-fit:contain}
.pxe-name{flex:1;min-width:0;font-size:14.5px;font-weight:700;color:#0F172A;line-height:1.35;overflow-wrap:break-word;hyphens:auto}
.pxe-tools{flex-shrink:0;display:flex;gap:4px}
.pxe-tools button{width:34px;height:34px;border-radius:9px;border:1px solid #E2E8F0;background:#fff;color:#475569;font-size:15px;cursor:pointer;font-family:inherit}
.pxe-tools button:disabled{opacity:.35;cursor:default}
.pxe-tools .is-del{color:#EF4444}
.pxe-note{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600;color:#374151}
.pxe-note em{color:#94A3B8;font-style:normal;font-weight:500}
.pxe-note input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1.5px solid #E2E8F0;background:#fff;color:#0F172A;font-size:16px;font-family:inherit;outline:none}
.pxe-note input:focus{border-color:#0EA5E9}
.pxe-add,.pxe-done{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;padding:0 18px;border-radius:12px;border:2px dashed #CBD5E1;background:transparent;color:#0EA5E9;font-size:14.5px;font-weight:700;cursor:pointer;font-family:inherit}
.pxe-add:disabled{color:#94A3B8;cursor:default}
.pxe-done{border-style:solid;border-color:#0F172A;background:#0F172A;color:#fff}
.pxe-picker{display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:14px;background:#F0F9FF;border:1.5px solid #BAE6FD}
.pxe-tabs{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.pxe-tabs::-webkit-scrollbar{display:none}
.pxe-tab{flex-shrink:0;min-height:36px;padding:0 12px;border-radius:999px;border:1.5px solid #BAE6FD;background:#fff;color:#0369A1;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}
.pxe-tab.is-on{background:#0369A1;border-color:#0369A1;color:#fff}
.pxe-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.pxe-prod{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;border:1.5px solid #E2E8F0;background:#fff;text-align:left;cursor:pointer;font-family:inherit;min-width:0}
.pxe-prod:hover:not(:disabled){border-color:#0EA5E9}
.pxe-prod:disabled{opacity:.5;cursor:default}
.pxe-prod-img{aspect-ratio:4/3;border-radius:8px;background:#F8FAFC;display:grid;place-items:center;overflow:hidden;font-size:26px}
.pxe-prod-img img{width:100%;height:100%;object-fit:contain}
.pxe-prod-name{font-size:13px;font-weight:700;color:#0F172A;line-height:1.35;overflow-wrap:anywhere}
.pxe-prod-add{margin-top:auto;font-size:12.5px;font-weight:700;color:#0EA5E9}
.pxe-empty{margin:0;color:#64748B;font-size:14px}
@media (max-width:420px){
  .pxe-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .pxe-item{padding:12px}
  .pxe-item-top{flex-wrap:wrap}
  .pxe-name{flex-basis:calc(100% - 54px)}
  .pxe-tools{width:100%;justify-content:flex-end}
}
`;
