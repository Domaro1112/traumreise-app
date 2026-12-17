'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, ExternalLink, X, Save, MapPin } from 'lucide-react';
import ImageUploader from '@/components/admin/media/ImageUploader';
import { PARK_FEATURES, PARK_COUNTRIES, PARK_PROVIDERS, providerById } from '@/lib/ferienparks-config';
import { MAP_COUNTRIES, projectPoint, mapViewFor } from '@/lib/ferienparks-map';

const EMPTY = { id: null, name: '', slug: '', provider: 'centerparcs', country: 'DE', region: '', place: '', lat: '', lng: '', summary: '', highlights: '', features: [], booking_url: '', image_url: '', image_is_example: true, badge: '', sort_order: 0, is_active: true };
const slugify = s => String(s || 'park').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'park';

const inp = { width: '100%', padding: '10px 12px', border: '1.5px solid #E2E8F0', borderRadius: '10px', fontSize: '14px', color: '#0F172A', background: '#FFFFFF', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' };
const lbl = { display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' };
const hint = { fontSize: '12px', color: '#94A3B8', display: 'block', marginTop: '5px', lineHeight: 1.45 };
const btn = (bg, color, border = 'none') => ({ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '40px', padding: '0 14px', borderRadius: '10px', border, background: bg, color, fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' });
const iconBtn = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '9px', border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#475569', cursor: 'pointer' };

// Liest Breiten- und Längengrad aus einem Google-Maps-Link oder aus „51.19, 8.70“
function parseLatLng(text) {
  const s = String(text ?? '');
  const m = /@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/.exec(s) || /[?&](?:q|ll|query)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/.exec(s)
    || /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/.exec(s) || /^\s*(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{1,3}[.,]\d+)\s*$/.exec(s);
  if (!m) return null;
  return { lat: Number(m[1].replace(',', '.')), lng: Number(m[2].replace(',', '.')) };
}

function MiniMap({ lat, lng }) {
  const ok = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && lat !== '' && lng !== '';
  const p = ok ? projectPoint(Number(lat), Number(lng)) : null;
  // Ausschnitt wächst mit, wenn der Park weiter weg liegt (z. B. Italien oder Spanien)
  const view = mapViewFor(ok ? [{ lat: Number(lat), lng: Number(lng) }] : []);
  const inside = p && p.x >= view.x && p.x <= view.x + view.w && p.y >= view.y && p.y <= view.y + view.h;
  return (
    <svg viewBox={view.viewBox} style={{ width: '100%', maxWidth: '220px', borderRadius: '12px', background: '#E0F2FE', border: '1px solid #BAE6FD', display: 'block' }} aria-label="Lage auf der Karte">
      {MAP_COUNTRIES.map(c => <path key={c.code} d={c.d} fill={['DE', 'NL', 'BE'].includes(c.code) ? '#FFFFFF' : '#F1F5F9'} stroke="#94A3B8" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
      {inside && <g transform={`translate(${p.x} ${p.y}) scale(${view.k})`}><circle r="16" fill="#F97316" opacity="0.25" /><circle r="8" fill="#F97316" stroke="#FFFFFF" strokeWidth="3" /></g>}
    </svg>
  );
}

export default function FerienparksAdminClient({ initialParks }) {
  const [parks, setParks] = useState(initialParks ?? []);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [geoText, setGeoText] = useState('');
  const [geoNote, setGeoNote] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleFeature = id => setForm(f => ({ ...f, features: f.features.includes(id) ? f.features.filter(x => x !== id) : [...f.features, id] }));
  const openNew = () => {
    const max = Math.max(0, ...parks.map(p => p.sort_order ?? 0));
    setError(''); setGeoText(''); setGeoNote(''); setForm({ ...EMPTY, sort_order: max + 10 });
  };
  const openEdit = p => {
    setError(''); setGeoText(''); setGeoNote('');
    setForm({ ...EMPTY, ...p, highlights: (p.highlights ?? []).join('\n'), features: p.features ?? [], region: p.region ?? '', place: p.place ?? '', summary: p.summary ?? '', booking_url: p.booking_url ?? '', image_url: p.image_url ?? '', badge: p.badge ?? '', image_is_example: p.image_is_example !== false });
  };

  const applyGeo = value => {
    setGeoText(value);
    const r = parseLatLng(value);
    if (r) { setForm(f => ({ ...f, lat: String(r.lat), lng: String(r.lng) })); setGeoNote(`✓ Lage übernommen: ${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}`); }
    else setGeoNote(value.trim() ? 'In diesem Text steht keine Lage. In Google Maps auf den Ort tippen und den Link aus der Adresszeile kopieren.' : '');
  };

  const call = async (url, method, body) => {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? 'Fehler beim Speichern.');
    return json;
  };

  const save = async () => {
    setSaving(true); setError('');
    try {
      const json = form.id ? await call(`/api/admin/ferienparks/${form.id}`, 'PATCH', form) : await call('/api/admin/ferienparks', 'POST', form);
      setParks(list => (form.id ? list.map(p => (p.id === json.park.id ? json.park : p)) : [...list, json.park]));
      setForm(null);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const patch = async (p, changes) => {
    try {
      const json = await call(`/api/admin/ferienparks/${p.id}`, 'PATCH', changes);
      setParks(list => list.map(x => (x.id === p.id ? json.park : x)));
    } catch (e) { alert(e.message); }
  };

  const remove = async p => {
    if (!confirm(`„${p.name}“ wirklich löschen? Das lässt sich nicht rückgängig machen.`)) return;
    try { await call(`/api/admin/ferienparks/${p.id}`, 'DELETE'); setParks(list => list.filter(x => x.id !== p.id)); }
    catch (e) { alert(e.message); }
  };

  const move = async (list, i, dir) => {
    const a = list[i], b = list[i + dir];
    if (!a || !b) return;
    const sa = a.sort_order ?? 0, sb = b.sort_order ?? 0;
    const [na, nb] = sa === sb ? [sb + dir, sa] : [sb, sa];
    await patch(a, { sort_order: na });
    await patch(b, { sort_order: nb });
  };

  const highlightList = form ? String(form.highlights ?? '').split(/\n/).map(x => x.trim()).filter(Boolean) : [];

  return (
    <div>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <button type="button" onClick={openNew} style={btn('linear-gradient(135deg,#0EA5E9,#06B6D4)', '#FFFFFF')}>
          <Plus size={15} strokeWidth={2.4} /> Park hinzufügen
        </button>
        <a href="/ferienparks" target="_blank" rel="noopener" style={{ ...btn('#FFFFFF', '#334155', '1.5px solid #E2E8F0'), textDecoration: 'none' }}>
          <ExternalLink size={14} /> Seite ansehen
        </a>
      </div>

      {PARK_COUNTRIES.map(c => {
        const list = parks.filter(p => p.country === c.id).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        return (
          <section key={c.id} style={{ marginBottom: '22px', background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F5F9', fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>
              {c.flag} {c.label} <span style={{ color: '#94A3B8', fontWeight: 600, fontSize: '13px' }}>· {list.length}</span>
            </div>
            {list.length === 0 ? (
              <p style={{ margin: 0, padding: '14px 16px', fontSize: '13px', color: '#94A3B8' }}>Noch keine Parks in diesem Land.</p>
            ) : list.map((p, i) => {
              const prov = providerById(p.provider);
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderTop: i ? '1px solid #F1F5F9' : 'none', opacity: p.is_active ? 1 : 0.55, flexWrap: 'wrap' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {p.image_url ? <img src={p.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <MapPin size={20} color="#94A3B8" />}
                  </div>
                  <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: '#0F172A' }}>{p.name} {!p.is_active && <span style={{ fontSize: '11px', color: '#B45309', fontWeight: 700 }}>· ausgeblendet</span>}</div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                      <span style={{ color: prov.color, fontWeight: 700 }}>{prov.name}</span> · {[p.place, p.region].filter(Boolean).join(', ')} · {(p.features ?? []).length} Merkmale{p.booking_url ? '' : ' · Link: Startseite des Anbieters'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button type="button" aria-label="Nach oben" onClick={() => move(list, i, -1)} disabled={i === 0} style={{ ...iconBtn, opacity: i === 0 ? 0.4 : 1 }}><ArrowUp size={15} /></button>
                    <button type="button" aria-label="Nach unten" onClick={() => move(list, i, 1)} disabled={i === list.length - 1} style={{ ...iconBtn, opacity: i === list.length - 1 ? 0.4 : 1 }}><ArrowDown size={15} /></button>
                    <button type="button" aria-label={p.is_active ? 'Ausblenden' : 'Einblenden'} onClick={() => patch(p, { is_active: !p.is_active })} style={iconBtn}>{p.is_active ? <Eye size={15} /> : <EyeOff size={15} />}</button>
                    <button type="button" aria-label="Bearbeiten" onClick={() => openEdit(p)} style={iconBtn}><Pencil size={15} /></button>
                    <button type="button" aria-label="Löschen" onClick={() => remove(p)} style={{ ...iconBtn, color: '#DC2626', borderColor: '#FECACA' }}><Trash2 size={15} /></button>
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}

      {form && (
        <div role="dialog" aria-modal="true" aria-label="Park bearbeiten" onClick={() => !saving && setForm(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 12px', overflowY: 'auto' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#FFFFFF', borderRadius: '18px', width: '100%', maxWidth: '680px', padding: '22px', boxShadow: '0 24px 70px rgba(15,23,42,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>{form.id ? 'Park bearbeiten' : 'Neuer Park'}</h3>
              <button type="button" aria-label="Schließen" onClick={() => setForm(null)} style={iconBtn}><X size={16} /></button>
            </div>
            <div style={{ display: 'grid', gap: '14px' }}>
              <label><span style={lbl}>Name des Parks *</span>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="z. B. Center Parcs Park Hochsauerland" style={inp} maxLength={120} />
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <label><span style={lbl}>Anbieter *</span>
                  <select value={form.provider} onChange={e => set('provider', e.target.value)} style={inp}>
                    {PARK_PROVIDERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
                <label><span style={lbl}>Land *</span>
                  <select value={form.country} onChange={e => set('country', e.target.value)} style={inp}>
                    {PARK_COUNTRIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <label><span style={lbl}>Ort</span>
                  <input value={form.place} onChange={e => set('place', e.target.value)} placeholder="z. B. Medebach" style={inp} maxLength={80} />
                </label>
                <label><span style={lbl}>Region</span>
                  <input value={form.region} onChange={e => set('region', e.target.value)} placeholder="z. B. Sauerland" style={inp} maxLength={60} />
                </label>
              </div>

              <div>
                <span style={lbl}>Lage auf der Karte *</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '14px', alignItems: 'start' }} className="fp-admin-geo">
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <input value={geoText} onChange={e => applyGeo(e.target.value)} placeholder="Google-Maps-Link einfügen – die Lage wird übernommen" style={inp} />
                    {geoNote && <span style={{ ...hint, marginTop: 0, color: geoNote.startsWith('✓') ? '#047857' : '#B45309', fontWeight: 600 }}>{geoNote}</span>}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <input value={form.lat} onChange={e => set('lat', e.target.value)} placeholder="Breitengrad, z. B. 51.19" style={inp} inputMode="decimal" aria-label="Breitengrad" />
                      <input value={form.lng} onChange={e => set('lng', e.target.value)} placeholder="Längengrad, z. B. 8.70" style={inp} inputMode="decimal" aria-label="Längengrad" />
                    </div>
                    <span style={{ ...hint, marginTop: 0 }}>Die Lage bestimmt den Punkt auf der Karte und die geschätzte Fahrzeit für die Besucher.</span>
                  </div>
                  <MiniMap lat={form.lat} lng={form.lng} />
                </div>
              </div>

              <label><span style={lbl}>Kurzbeschreibung</span>
                <textarea value={form.summary} onChange={e => set('summary', e.target.value)} rows={3} maxLength={320} placeholder="Ein bis zwei Sätze: Lage und was den Park besonders macht." style={{ ...inp, resize: 'vertical' }} />
              </label>
              <label><span style={lbl}>Highlights (eins pro Zeile, max. 4)</span>
                <textarea value={form.highlights} onChange={e => set('highlights', e.target.value)} rows={3} placeholder={'Aqua Mundo mit Wildwasserbahn\nStrand zu Fuß erreichbar'} style={{ ...inp, resize: 'vertical' }} />
                {highlightList.length > 0 && (
                  <span style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                    {highlightList.map((h, i) => (
                      <span key={i} style={{ padding: '4px 9px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, background: h.length > 70 || i >= 4 ? '#FEF2F2' : '#F0F9FF', color: h.length > 70 || i >= 4 ? '#DC2626' : '#0369A1' }}>
                        {h}{h.length > 70 ? ` (${h.length}/70)` : ''}{i >= 4 ? ' (zu viele)' : ''}
                      </span>
                    ))}
                  </span>
                )}
              </label>

              <div>
                <span style={lbl}>Ausstattung</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {PARK_FEATURES.map(f => {
                    const on = form.features.includes(f.id);
                    return (
                      <button key={f.id} type="button" onClick={() => toggleFeature(f.id)} aria-pressed={on} title={f.hint}
                        style={{ minHeight: '38px', padding: '0 13px', borderRadius: '999px', border: on ? '1.5px solid #0EA5E9' : '1.5px solid #E2E8F0', background: on ? '#E0F2FE' : '#FFFFFF', color: on ? '#0369A1' : '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                        {on ? '✓ ' : ''}{f.label}
                      </button>
                    );
                  })}
                </div>
                <span style={hint}>Nur ankreuzen, was du sicher weißt – Besucher filtern danach. „Badeparadies“ heißt Erlebnisbad mit Rutschen, „Hallenbad“ ein normales Schwimmbad.</span>
              </div>

              <label><span style={lbl}>Link zum Park</span>
                <input value={form.booking_url} onChange={e => set('booking_url', e.target.value)} placeholder={`z. B. die Parkseite auf ${providerById(form.provider).home.replace(/^https:\/\/(www\.)?|\/$/g, '')}`} style={inp} />
                <span style={hint}>Leer lassen = Startseite von {providerById(form.provider).name}. Sobald dein Partnerprogramm freigeschaltet ist und die ID unter Monetarisierung steht, wird der Link automatisch zum Partnerlink.</span>
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <label><span style={lbl}>Schild auf der Karte</span>
                  <input value={form.badge} onChange={e => set('badge', e.target.value)} placeholder="z. B. Neu renoviert" style={inp} maxLength={32} />
                </label>
                <label><span style={lbl}>Kurzname für die Adresse</span>
                  <input value={form.slug} onChange={e => set('slug', e.target.value)} placeholder={slugify(form.name)} style={inp} maxLength={80} />
                </label>
              </div>

              <div>
                <span style={lbl}>Bild</span>
                <ImageUploader
                  value={form.image_url}
                  onChange={url => set('image_url', url ?? '')}
                  onDelete={() => set('image_url', '')}
                  slug={slugify(form.slug || form.name)}
                  context="ferienpark"
                  type="cover"
                  label="Bild des Parks"
                  altDefault={form.name}
                  showAlt={false}
                />
                <input value={form.image_url} onChange={e => set('image_url', e.target.value)} placeholder="… oder Adresse eines eigenen Bildes einfügen (https://…)" style={{ ...inp, marginTop: '8px', fontSize: '13px' }} />
                <span style={hint}>Bilder der Anbieter nur nutzen, wenn du sie über das Partnerprogramm oder mit Erlaubnis bekommst. Ohne Bild zeigt die Karte eine Illustration passend zur Lage (Meer, See, Berge oder Wald).</span>
              </div>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: '#334155', fontWeight: 600, minHeight: '40px' }}>
                <input type="checkbox" checked={form.image_is_example} onChange={e => set('image_is_example', e.target.checked)} style={{ width: '18px', height: '18px', marginTop: '1px', flexShrink: 0 }} />
                <span>Hinweis „Beispielbild“ auf dem Bild zeigen<span style={{ display: 'block', fontSize: '12px', color: '#94A3B8', fontWeight: 400, marginTop: '2px' }}>Anlassen, wenn das Bild nicht genau diesen Park zeigt (z. B. KI-Bild).</span></span>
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
            <style>{`@media (max-width: 560px) { .fp-admin-geo { grid-template-columns: 1fr !important; } }`}</style>
          </div>
        </div>
      )}
    </div>
  );
}
