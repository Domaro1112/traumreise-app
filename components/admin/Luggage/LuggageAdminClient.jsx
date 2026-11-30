'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, ExternalLink, X, Save } from 'lucide-react';
import ImageUploader from '@/components/admin/media/ImageUploader';
import { LUGGAGE_SECTIONS, normalizeAmazonUrl, isAmazonShortLink, isAmazonPageUrl } from '@/lib/luggage-config';

const EMPTY = { id: null, section: 'handgepaeck', name: '', description: '', facts: '', badge: '', amazon_url: '', image_url: '', sort_order: 0, is_active: true, image_is_example: true };
const slugify = s => String(s || 'produkt').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'produkt';

const inp = { width: '100%', padding: '10px 12px', border: '1.5px solid #E2E8F0', borderRadius: '10px', fontSize: '14px', color: '#0F172A', background: '#FFFFFF', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' };
const lbl = { display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' };
const btn = (bg, color, border = 'none') => ({ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '40px', padding: '0 14px', borderRadius: '10px', border, background: bg, color, fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' });
const iconBtn = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '9px', border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#475569', cursor: 'pointer' };

export default function LuggageAdminClient({ initialProducts }) {
  const [products, setProducts] = useState(initialProducts ?? []);
  const [form, setForm] = useState(null); // null = geschlossen
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imgNote, setImgNote] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const openNew = (section = 'handgepaeck') => {
    const max = Math.max(0, ...products.filter(p => p.section === section).map(p => p.sort_order ?? 0));
    setError(''); setImgNote(''); setForm({ ...EMPTY, section, sort_order: max + 10 });
  };
  const openEdit = p => { setError(''); setImgNote(''); setForm({ ...p, facts: (p.facts ?? []).join(', '), description: p.description ?? '', badge: p.badge ?? '', image_url: p.image_url ?? '', image_is_example: p.image_is_example !== false }); };

  const call = async (url, method, body) => {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? 'Fehler beim Speichern.');
    return json;
  };

  // Wird ein Amazon-Produktlink ins Bildfeld eingefügt, landet er automatisch im Feld „Amazon-Link“
  const setImageUrl = value => {
    if (isAmazonPageUrl(value)) {
      setForm(f => ({ ...f, image_url: '', amazon_url: f.amazon_url && !isAmazonShortLink(f.amazon_url) && !normalizeAmazonUrl(f.amazon_url).error ? f.amazon_url : value.trim() }));
      setImgNote('Das war ein Amazon-Produktlink, kein Bild. Er steht jetzt oben im Feld „Amazon-Link“.');
      return;
    }
    setImgNote('');
    set('image_url', value);
  };

  const amazonCheck = (() => {
    const v = (form?.amazon_url ?? '').trim();
    if (!v) return null;
    if (isAmazonShortLink(v)) return { ok: true, text: 'Kurzlink erkannt – wird beim Speichern in den Produktlink umgewandelt.' };
    const r = normalizeAmazonUrl(v);
    return r.error ? { ok: false, text: r.error } : { ok: true, text: `Wird gespeichert als ${r.url.replace('https://www.', '')}` };
  })();

  const save = async () => {
    setSaving(true); setError('');
    try {
      const body = { ...form, facts: form.facts };
      const json = form.id ? await call(`/api/admin/luggage/${form.id}`, 'PATCH', body) : await call('/api/admin/luggage', 'POST', body);
      setProducts(list => (form.id ? list.map(p => (p.id === json.product.id ? json.product : p)) : [...list, json.product]));
      setForm(null);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const patch = async (p, changes) => {
    try {
      const json = await call(`/api/admin/luggage/${p.id}`, 'PATCH', changes);
      setProducts(list => list.map(x => (x.id === p.id ? json.product : x)));
    } catch (e) { alert(e.message); }
  };

  const remove = async p => {
    if (!confirm(`„${p.name}“ wirklich löschen? Das lässt sich nicht rückgängig machen.`)) return;
    try { await call(`/api/admin/luggage/${p.id}`, 'DELETE'); setProducts(list => list.filter(x => x.id !== p.id)); }
    catch (e) { alert(e.message); }
  };

  // Reihenfolge innerhalb eines Bereichs tauschen
  const move = async (list, i, dir) => {
    const a = list[i], b = list[i + dir];
    if (!a || !b) return;
    const sa = a.sort_order ?? 0, sb = b.sort_order ?? 0;
    const [na, nb] = sa === sb ? [sb + dir, sa] : [sb, sa];
    await patch(a, { sort_order: na });
    await patch(b, { sort_order: nb });
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <button type="button" onClick={() => openNew()} style={btn('linear-gradient(135deg,#0EA5E9,#06B6D4)', '#FFFFFF')}>
          <Plus size={15} strokeWidth={2.4} /> Produkt hinzufügen
        </button>
        <a href="/koffer-gepaeck" target="_blank" rel="noopener" style={{ ...btn('#FFFFFF', '#334155', '1.5px solid #E2E8F0'), textDecoration: 'none' }}>
          <ExternalLink size={14} /> Seite ansehen
        </a>
      </div>

      {LUGGAGE_SECTIONS.map(s => {
        const list = products.filter(p => p.section === s.id).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        return (
          <section key={s.id} style={{ marginBottom: '22px', background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '14px 16px', borderBottom: '1px solid #F1F5F9', flexWrap: 'wrap' }}>
              <div style={{ fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>{s.label} <span style={{ color: '#94A3B8', fontWeight: 600, fontSize: '13px' }}>· {list.length}</span></div>
              <button type="button" onClick={() => openNew(s.id)} style={btn('#F0F9FF', '#0369A1')}><Plus size={14} /> Hinzufügen</button>
            </div>
            {list.length === 0 ? (
              <p style={{ margin: 0, padding: '14px 16px', fontSize: '13px', color: '#94A3B8' }}>Noch keine Produkte – dieser Bereich ist auf der Seite ausgeblendet.</p>
            ) : list.map((p, i) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderTop: i ? '1px solid #F1F5F9' : 'none', opacity: p.is_active ? 1 : 0.55, flexWrap: 'wrap' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {p.image_url ? <img src={p.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: '10px', color: '#94A3B8' }}>Kein Bild</span>}
                </div>
                <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: '#0F172A' }}>{p.name} {!p.is_active && <span style={{ fontSize: '11px', color: '#B45309', fontWeight: 700 }}>· ausgeblendet</span>}</div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px', wordBreak: 'break-all' }}>{p.badge ? `${p.badge} · ` : ''}{p.amazon_url}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" aria-label="Nach oben" onClick={() => move(list, i, -1)} disabled={i === 0} style={{ ...iconBtn, opacity: i === 0 ? 0.4 : 1 }}><ArrowUp size={15} /></button>
                  <button type="button" aria-label="Nach unten" onClick={() => move(list, i, 1)} disabled={i === list.length - 1} style={{ ...iconBtn, opacity: i === list.length - 1 ? 0.4 : 1 }}><ArrowDown size={15} /></button>
                  <button type="button" aria-label={p.is_active ? 'Ausblenden' : 'Einblenden'} onClick={() => patch(p, { is_active: !p.is_active })} style={iconBtn}>{p.is_active ? <Eye size={15} /> : <EyeOff size={15} />}</button>
                  <button type="button" aria-label="Bearbeiten" onClick={() => openEdit(p)} style={iconBtn}><Pencil size={15} /></button>
                  <button type="button" aria-label="Löschen" onClick={() => remove(p)} style={{ ...iconBtn, color: '#DC2626', borderColor: '#FECACA' }}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </section>
        );
      })}

      {form && (
        <div role="dialog" aria-modal="true" aria-label="Produkt bearbeiten" onClick={() => !saving && setForm(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 12px', overflowY: 'auto' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#FFFFFF', borderRadius: '18px', width: '100%', maxWidth: '640px', padding: '22px', boxShadow: '0 24px 70px rgba(15,23,42,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>{form.id ? 'Produkt bearbeiten' : 'Neues Produkt'}</h3>
              <button type="button" aria-label="Schließen" onClick={() => setForm(null)} style={iconBtn}><X size={16} /></button>
            </div>
            <div style={{ display: 'grid', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <label><span style={lbl}>Bereich</span>
                  <select value={form.section} onChange={e => set('section', e.target.value)} style={inp}>
                    {LUGGAGE_SECTIONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </label>
                <label><span style={lbl}>Schild auf der Karte</span>
                  <input value={form.badge} onChange={e => set('badge', e.target.value)} placeholder="z. B. Für Handgepäck" style={inp} maxLength={40} />
                </label>
              </div>
              <label><span style={lbl}>Produktname *</span>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="z. B. Leichter Hartschalen-Trolley S" style={inp} maxLength={120} />
              </label>
              <label><span style={lbl}>Amazon-Link *</span>
                <input value={form.amazon_url} onChange={e => set('amazon_url', e.target.value)} placeholder="https://www.amazon.de/dp/B0…" style={inp} />
                <span style={{ fontSize: '12px', color: amazonCheck ? (amazonCheck.ok ? '#047857' : '#DC2626') : '#94A3B8', display: 'block', marginTop: '5px', fontWeight: amazonCheck ? 600 : 400, wordBreak: 'break-word' }}>
                  {amazonCheck ? `${amazonCheck.ok ? '✓' : '!'} ${amazonCheck.text}` : 'Link aus SiteStripe (kurz oder lang) oder aus der Adresszeile der Produktseite. Dein Partner-Tag kommt beim Klick automatisch dazu.'}
                </span>
              </label>
              <label><span style={lbl}>Kurzbeschreibung</span>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} maxLength={400} placeholder="Für wen ist das Produkt ideal? Ein bis zwei Sätze." style={{ ...inp, resize: 'vertical' }} />
              </label>
              <label><span style={lbl}>Eckdaten (mit Komma getrennt, max. 5)</span>
                <input value={form.facts} onChange={e => set('facts', e.target.value)} placeholder="ca. 40 l, 4 Rollen, TSA-Schloss" style={inp} />
                {(() => {
                  const facts = String(form.facts ?? '').split(/[\n,]/).map(f => f.trim()).filter(Boolean);
                  if (!facts.length) return <span style={{ fontSize: '12px', color: '#94A3B8', display: 'block', marginTop: '5px' }}>Kurze Stichworte wirken am besten, z. B. „bis 50 kg“ oder „LCD-Anzeige“.</span>;
                  return (
                    <span style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                      {facts.map((f, i) => (
                        <span key={i} style={{ padding: '4px 9px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, background: f.length > 80 || i >= 5 ? '#FEF2F2' : '#F0F9FF', color: f.length > 80 || i >= 5 ? '#DC2626' : '#0369A1' }}>
                          {f}{f.length > 80 ? ` (${f.length}/80 Zeichen)` : ''}{i >= 5 ? ' (zu viele)' : ''}
                        </span>
                      ))}
                    </span>
                  );
                })()}
              </label>
              <div>
                <span style={lbl}>Produktbild</span>
                <ImageUploader
                  value={form.image_url}
                  onChange={url => set('image_url', url ?? '')}
                  onDelete={() => set('image_url', '')}
                  slug={slugify(form.name)}
                  context="luggage"
                  type="cover"
                  label="Produktbild"
                  altDefault={form.name}
                  showAlt={false}
                />
                <input value={form.image_url} onChange={e => setImageUrl(e.target.value)} placeholder="… oder Adresse eines eigenen Bildes einfügen (https://…)" style={{ ...inp, marginTop: '8px', fontSize: '13px' }} />
                {imgNote && <span style={{ fontSize: '12.5px', color: '#B45309', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '8px', padding: '7px 10px', display: 'block', marginTop: '6px', fontWeight: 600 }}>{imgNote}</span>}
                <span style={{ fontSize: '12px', color: '#94A3B8', display: 'block', marginTop: '5px' }}>Hier nur ein Bild, kein Amazon-Link. Lade ein eigenes Foto hoch – Bilder von der Amazon-Produktseite bitte nicht herunterladen. Ohne Bild zeigt die Karte ein Koffer-Symbol.</span>
              </div>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: '#334155', fontWeight: 600, minHeight: '40px' }}>
                <input type="checkbox" checked={form.image_is_example} onChange={e => set('image_is_example', e.target.checked)} style={{ width: '18px', height: '18px', marginTop: '1px', flexShrink: 0 }} />
                <span>Hinweis „Beispielbild“ auf dem Bild zeigen<span style={{ display: 'block', fontSize: '12px', color: '#94A3B8', fontWeight: 400, marginTop: '2px' }}>Anlassen, wenn das Bild nicht genau dieses Produkt zeigt (z. B. KI-Bild).</span></span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#334155', fontWeight: 600, minHeight: '40px' }}>
                <input type="checkbox" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} style={{ width: '18px', height: '18px' }} />
                Auf der Seite anzeigen
              </label>
            </div>
            {error && <p style={{ margin: '14px 0 0', color: '#DC2626', fontSize: '13.5px', fontWeight: 600 }}>{error}</p>}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '18px', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setForm(null)} style={btn('#F1F5F9', '#475569')}>Abbrechen</button>
              <button type="button" onClick={save} disabled={saving} style={{ ...btn('linear-gradient(135deg,#0EA5E9,#06B6D4)', '#FFFFFF'), opacity: saving ? 0.7 : 1 }}>
                <Save size={15} /> {saving ? 'Speichere…' : 'Speichern'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
