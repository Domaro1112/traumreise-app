'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CreatorGalleryUploader from '@/components/creator/CreatorGalleryUploader';
import CreatorImageUploader   from '@/components/creator/CreatorImageUploader';
import ImageRightsConsent     from '@/components/creator/ImageRightsConsent';
import PartnerLinksConsent    from '@/components/creator/PartnerLinksConsent';
import CreatorBadge           from '@/components/creator/CreatorBadge';
import { MAX_PARTNER_LINKS, MAX_LABEL, isValidPartnerUrl, partnerNameFromUrl } from '@/lib/creator-partner-links';
import { FUNDING, PARTY, MONTHS, normalizeExperience, experienceComplete } from '@/lib/creator-experience';

const TYPE_META = {
  guide: { label: 'Reiseguide', color: '#7C3AED', bg: 'rgba(124,58,237,0.10)', emoji: '📖' },
  tip:   { label: 'Reisetipp',  color: '#0EA5E9', bg: 'rgba(14,165,233,0.10)', emoji: '💡' },
  route: { label: 'Reiseroute', color: '#059669', bg: 'rgba(5,150,105,0.10)',  emoji: '🗺️' },
};

// Kurze Erklärung der drei Beitragsarten (Auswahl und Formular im Creator-Hub)
const TYPE_HINT = {
  guide: 'Ausführlicher Bericht über eine ganze Region, Stadt oder Reise – mit Zwischenüberschriften wie Anreise, Highlights und Geheimtipp.',
  tip:   'Ein einzelner, kurzer Tipp zu genau einer Sache – z. B. ein Strand, ein Restaurant, ein Aussichtspunkt oder ein praktischer Hinweis.',
  route: 'Eine Strecke mit Start, Ziel und Etappen – z. B. ein Roadtrip, eine Radtour oder eine Wanderung.',
};

const STATUS_META = {
  draft:     { label: 'Entwurf',        color: '#D97706', bg: 'rgba(245,158,11,0.12)'  },
  submitted: { label: 'Zur Prüfung',    color: '#0EA5E9', bg: 'rgba(14,165,233,0.12)'  },
  published: { label: 'Veröffentlicht', color: '#059669', bg: 'rgba(5,150,105,0.12)'   },
  rejected:  { label: 'Abgelehnt',      color: '#EF4444', bg: 'rgba(239,68,68,0.10)'   },
  archived:  { label: 'Archiviert',     color: '#64748B', bg: 'rgba(100,116,139,0.10)' },
};

function StatusBadge({ status }) {
  const m = STATUS_META[status] ?? STATUS_META.draft;
  return (
    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '20px', background: m.bg, color: m.color }}>
      {m.label}
    </span>
  );
}

function TypeBadge({ type }) {
  const m = TYPE_META[type] ?? TYPE_META.guide;
  return (
    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '20px', background: m.bg, color: m.color }}>
      {m.emoji} {m.label}
    </span>
  );
}

function inp(extra = {}) {
  return {
    width: '100%', padding: '10px 14px', borderRadius: '10px',
    border: '1.5px solid #E2E8F0', fontSize: '14px', color: '#0F172A',
    background: '#FFFFFF', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'inherit', ...extra,
  };
}

function Label({ children, hint }) {
  return (
    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
      {children}
      {hint && <span style={{ fontWeight: 400, color: '#94A3B8', marginLeft: '6px' }}>{hint}</span>}
    </label>
  );
}

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <Label hint={hint}>{label}</Label>
      {children}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <p style={{ fontSize: '11px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 16px' }}>
      {children}
    </p>
  );
}

// Eigene Partnerlinks (z. B. GetYourGuide, CJ) – erscheinen im Beitrag als „Anzeige“
function PartnerLinksEditor({ links, onChange, consent, locked = false }) {
  const update = (i, patch) => onChange(links.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '10px', padding: '10px 14px', fontSize: '12.5px', color: '#78350F', lineHeight: 1.55, marginBottom: '14px' }}>
        Hier kannst du <strong>eigene Partnerlinks</strong> eintragen, z. B. von GetYourGuide, Booking.com oder CJ – etwa für eine Tour oder Unterkunft, die du im Beitrag empfiehlst.
        Sie erscheinen unter deinem Beitrag im Kasten „Empfehlungen von dir“ und werden dort automatisch als <strong>Anzeige</strong> gekennzeichnet.
        Bitte nur Links zu Angeboten, die zum Beitrag passen. Wir prüfen sie vor der Veröffentlichung.
      </div>
      {consent}
      {links.map((l, i) => {
        const bad = l.url && !isValidPartnerUrl(l.url);
        return (
          <div key={i} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '12px', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#64748B' }}>
                Link {i + 1}{l.url && !bad ? ` · ${partnerNameFromUrl(l.url)}` : ''}
              </span>
              <button type="button" onClick={() => onChange(links.filter((_, idx) => idx !== i))}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#EF4444', fontSize: '12px', fontWeight: 600, fontFamily: 'inherit' }}>
                Entfernen
              </button>
            </div>
            <input type="text" value={l.label} maxLength={MAX_LABEL} onChange={e => update(i, { label: e.target.value })}
              placeholder="Text des Buttons, z. B. Weinprobe in Remich buchen" style={inp({ marginBottom: '8px' })} />
            <input type="url" value={l.url} onChange={e => update(i, { url: e.target.value })}
              placeholder="https://… (dein Partnerlink)" style={inp(bad ? { borderColor: '#FCA5A5' } : {})} />
            {bad && <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#DC2626' }}>Bitte einen vollständigen Link mit https:// eintragen.</p>}
          </div>
        );
      })}
      {!locked && links.length < MAX_PARTNER_LINKS && (
        <button type="button" onClick={() => onChange([...links, { label: '', url: '' }])}
          style={{ padding: '9px 18px', borderRadius: '10px', border: '1.5px dashed #CBD5E1', background: 'transparent', color: '#64748B', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', width: '100%' }}>
          + Partnerlink hinzufügen
        </button>
      )}
    </div>
  );
}

// ── Erlebt-Siegel: wann, wie bezahlt, mit wem ───────────────────────────────
function Pill({ on, onClick, children, tone = 'sky' }) {
  const c = tone === 'amber' ? { b: '#F59E0B', bg: '#FFFBEB', fg: '#92400E' } : { b: '#0EA5E9', bg: '#F0F9FF', fg: '#0369A1' };
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      style={{ minHeight: '40px', padding: '0 14px', borderRadius: '999px', border: `1.5px solid ${on ? c.b : '#E2E8F0'}`, background: on ? c.bg : '#FFFFFF', color: on ? c.fg : '#475569', fontSize: '13.5px', fontWeight: on ? 700 : 600, cursor: 'pointer', fontFamily: 'inherit' }}>
      {children}
    </button>
  );
}

function ExperienceEditor({ value, onChange, missing }) {
  const e = value ?? {};
  const set = patch => onChange({ ...e, ...patch });
  const [year, month] = String(e.visited ?? '').split('-');
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => String(thisYear - i));
  const setVisited = (y, m) => set({ visited: y && m ? `${y}-${m}` : (y || m ? `${y ?? ''}-${m ?? ''}` : null) });
  const selStyle = inp({ minHeight: '44px' });
  return (
    <div style={{ background: '#F8FAFC', border: `1.5px solid ${missing ? '#FCA5A5' : '#E2E8F0'}`, borderRadius: '14px', padding: '16px', marginBottom: '22px' }}>
      <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#475569', lineHeight: 1.55 }}>
        Erscheint als <b>Erlebt-Siegel</b> an deinem Beitrag – so sehen Leser, wie aktuell und unabhängig dein Tipp ist. Pflicht beim Einreichen: Reisezeit und Finanzierung.
      </p>
      <Label>Wann warst du zuletzt dort? *</Label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: '10px', marginBottom: '16px' }}>
        <select aria-label="Monat" value={month ?? ''} onChange={ev => setVisited(year, ev.target.value)} style={selStyle}>
          <option value="">Monat</option>
          {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, '0')}>{m}</option>)}
        </select>
        <select aria-label="Jahr" value={year ?? ''} onChange={ev => setVisited(ev.target.value, month)} style={selStyle}>
          <option value="">Jahr</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <Label>Wer hat die Reise bezahlt? *</Label>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {Object.entries(FUNDING).map(([k, l]) => (
          <Pill key={k} on={e.funding === k} onClick={() => set({ funding: k })} tone={k === 'self' ? 'sky' : 'amber'}>{l}</Pill>
        ))}
      </div>
      {(e.funding === 'sponsored' || e.funding === 'partly') && (
        <p style={{ margin: '-6px 0 16px', fontSize: '12.5px', color: '#92400E', lineHeight: 1.5 }}>
          Danke für deine Ehrlichkeit. Der Beitrag wird dann für Leser als unterstützte bzw. gesponserte Reise gekennzeichnet.
        </p>
      )}
      <Label>Mit wem warst du unterwegs?</Label>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {Object.entries(PARTY).map(([k, l]) => (
          <Pill key={k} on={e.party === k} onClick={() => set({ party: e.party === k ? null : k, kids: k === 'family' ? (e.kids ?? null) : null })}>{l}</Pill>
        ))}
      </div>
      {e.party === 'family' && (
        <div style={{ marginTop: '12px', maxWidth: '220px' }}>
          <select aria-label="Anzahl Kinder" value={e.kids ?? ''} onChange={ev => set({ kids: ev.target.value ? Number(ev.target.value) : null })} style={selStyle}>
            <option value="">Wie viele Kinder? (optional)</option>
            {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n === 1 ? '1 Kind' : `${n} Kinder`}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}

const EMPTY_FORM = {
  title: '', excerpt: '', destination: '', country: '', category: '',
  tagsRaw: '', images: [], content: '',
  tipText: '', tipUrl: '',
  routeStart: '', routeEnd: '', routeDuration: '', routeTravelType: '',
  stops: [],
  partnerLinks: [],
  experience: { visited: null, funding: null, party: null, kids: null },
};

function formFromSubmission(s) {
  if (!s) return EMPTY_FORM;
  return {
    title:          s.title ?? '',
    excerpt:        s.excerpt ?? '',
    destination:    s.destination ?? '',
    country:        s.country ?? '',
    category:       s.category ?? '',
    tagsRaw:        (s.tags ?? []).join(', '),
    images:         Array.isArray(s.images) ? s.images : [],
    content:        s.content ?? '',
    tipText:        s.tip_data?.text ?? '',
    tipUrl:         s.tip_data?.url ?? '',
    routeStart:     s.route_data?.start ?? '',
    routeEnd:       s.route_data?.end ?? '',
    routeDuration:  s.route_data?.duration ?? '',
    routeTravelType:s.route_data?.travel_type ?? '',
    stops:          s.route_data?.stops ?? [],
    partnerLinks:   Array.isArray(s.partner_links) ? s.partner_links.map(l => ({ label: l.label ?? '', url: l.url ?? '' })) : [],
    experience:     s.experience ?? { visited: null, funding: null, party: null, kids: null },
  };
}

function buildPayload(form, type) {
  const tags   = form.tagsRaw.split(',').map(t => t.trim()).filter(Boolean);
  const images = Array.isArray(form.images) ? form.images.filter(Boolean) : [];
  const base = {
    title:       form.title,
    excerpt:     form.excerpt || null,
    destination: form.destination || null,
    country:     form.country || null,
    category:    form.category || null,
    tags,
    images,
    partner_links: (form.partnerLinks ?? []).filter(l => String(l.url ?? '').trim()),
    experience: normalizeExperience(form.experience),
  };
  if (type === 'guide') return { ...base, content: form.content || null };
  if (type === 'tip')   return { ...base, tip_data: { text: form.tipText, url: form.tipUrl || null } };
  if (type === 'route') return {
    ...base,
    route_data: {
      start:       form.routeStart || null,
      end:         form.routeEnd || null,
      duration:    form.routeDuration || null,
      travel_type: form.routeTravelType || null,
      stops:       form.stops,
    },
  };
  return base;
}

// Automatisches Zwischenspeichern: so lange nach der letzten Änderung warten
const AUTOSAVE_DELAY_MS = 12000;
// Nur Entwürfe und abgelehnte Beiträge werden automatisch gespeichert (Status bleibt unverändert)
const AUTOSAVE_STATUSES = ['draft', 'rejected'];

const timeLabel = d => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

// Hinweis unter den Buttons: Stand des automatischen Speicherns
function AutoSaveNote({ auto, isNew }) {
  const { state, at } = auto;
  let text, color = '#64748B', icon = null;
  if (state === 'saving') { text = 'Wird gespeichert …'; }
  else if (state === 'saved' && at) { text = `Automatisch gespeichert um ${timeLabel(at)} Uhr`; color = '#059669'; icon = '✓ '; }
  else if (state === 'pending') { text = at ? `Zuletzt gespeichert um ${timeLabel(at)} Uhr · neue Änderungen werden gleich gespeichert` : 'Deine Änderungen werden gleich automatisch gespeichert.'; }
  else if (state === 'error') { text = 'Automatisches Speichern hat gerade nicht geklappt. Bitte tippe auf „Als Entwurf speichern“.'; color = '#DC2626'; }
  else if (state === 'needs-title') { text = 'Gib einen Titel ein – danach wird dein Beitrag automatisch als Entwurf gespeichert.'; color = '#D97706'; }
  else { text = isNew ? 'Sobald du einen Titel eingibst, wird dein Beitrag automatisch als Entwurf gespeichert.' : 'Deine Änderungen werden automatisch gespeichert.'; }
  return (
    <div aria-live="polite" style={{ margin: '10px 0 0', fontSize: '12.5px', lineHeight: 1.5 }}>
      <p style={{ margin: 0, color }}>{icon}{text}</p>
      {isNew && (
        <p style={{ margin: '2px 0 0', color: '#94A3B8' }}>Nach dem ersten Speichern kannst du Bilder hinzufügen.</p>
      )}
    </div>
  );
}

export default function CreatorHub({ profile, initialSubmissions, token, embedded = false, imageRightsAcceptedAt = null, partnerLinksAcceptedAt = null }) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [activeTab, setActiveTab]     = useState('content');
  const [editingId, setEditingId]     = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState('');
  const [successMsg, setSuccessMsg]   = useState('');
  const [expMissing, setExpMissing]   = useState(false);
  const [rightsAt, setRightsAt]       = useState(imageRightsAcceptedAt);
  const [partnerAt, setPartnerAt]     = useState(partnerLinksAcceptedAt);

  // ── Automatisches Zwischenspeichern ──────────────────────────────────────
  // auto: { state: 'idle' | 'pending' | 'saving' | 'saved' | 'error' | 'needs-title', at?: Date }
  const [auto, setAuto]   = useState({ state: 'idle' });
  const lastSavedRef      = useRef('');     // zuletzt gespeicherter Stand (JSON)
  const editingIdRef      = useRef(null);   // aktuelle ID auch für Timer/Events
  const pendingRef        = useRef(null);   // laufende automatische Speicherung
  const timerRef          = useRef(null);
  const savingRef         = useRef(false);
  const formRef           = useRef(form);
  const typeRef           = useRef(null);
  formRef.current = form;
  savingRef.current = saving;
  editingIdRef.current = editingId;
  typeRef.current = editingType ?? activeTab;

  const TABS = [
    { id: 'content', label: 'Meine Inhalte' },
    { id: 'guide',   label: '📖 Guide' },
    { id: 'tip',     label: '💡 Tipp' },
    { id: 'route',   label: '🗺️ Route' },
  ];

  const isFormTab = ['guide', 'tip', 'route'].includes(activeTab);

  function openNewForm(type) {
    clearTimeout(timerRef.current);
    setEditingId(null);
    setEditingType(type);
    setForm(EMPTY_FORM);
    lastSavedRef.current = JSON.stringify(buildPayload(EMPTY_FORM, type));
    setAuto({ state: 'idle' });
    setError('');
    setSuccessMsg('');
    setActiveTab(type);
  }

  function openEditForm(submission) {
    clearTimeout(timerRef.current);
    const f = formFromSubmission(submission);
    setEditingId(submission.id);
    setEditingType(submission.type);
    setForm(f);
    lastSavedRef.current = JSON.stringify(buildPayload(f, submission.type));
    setAuto({ state: 'idle' });
    setError('');
    setSuccessMsg('');
    setActiveTab(submission.type);
  }

  function cancelForm() {
    clearTimeout(timerRef.current);
    setAuto({ state: 'idle' });
    setEditingId(null);
    setEditingType(null);
    setForm(EMPTY_FORM);
    setError('');
    setActiveTab('content');
  }

  // Darf gerade automatisch gespeichert werden?
  const currentStatus = () => {
    const id = editingIdRef.current;
    if (!id) return 'new';
    return submissions.find(x => x.id === id)?.status ?? 'draft';
  };

  const autoSave = useCallback(async ({ keepalive = false } = {}) => {
    if (savingRef.current || pendingRef.current) return;
    const type = typeRef.current;
    if (!['guide', 'tip', 'route'].includes(type)) return;
    const payload = buildPayload(formRef.current, type);
    const json = JSON.stringify(payload);
    if (json === lastSavedRef.current) return;
    const status = currentStatus();
    if (status !== 'new' && !AUTOSAVE_STATUSES.includes(status)) return;
    // Ohne Titel kann der Server nichts anlegen → Hinweis statt Fehler
    if (!String(payload.title ?? '').trim()) { setAuto({ state: 'needs-title' }); return; }
    // Beim Verlassen der Seite nur bestehende Entwürfe sichern (keine doppelten Neuanlagen)
    const id = editingIdRef.current;
    if (keepalive && !id) return;

    setAuto({ state: 'saving' });
    const run = (async () => {
      const res = id
        ? await fetch(`/api/creator-onboarding/${token}/submissions/${id}`, {
            method: 'PATCH', keepalive,
            headers: { 'Content-Type': 'application/json' },
            // ohne status → der Status bleibt, wie er ist
            body: JSON.stringify({ ...payload, type }),
          })
        : await fetch(`/api/creator-onboarding/${token}/submissions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payload, type, status: 'draft' }),
          });
      if (keepalive) return;
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.submission) throw new Error(data.error ?? 'save');
      const saved = data.submission;
      lastSavedRef.current = json;
      if (id) {
        setSubmissions(prev => prev.map(x => x.id === id ? saved : x));
      } else {
        setSubmissions(prev => [saved, ...prev]);
        editingIdRef.current = saved.id;
        setEditingId(saved.id);   // schaltet auch den Bild-Upload frei
      }
      setAuto({ state: 'saved', at: new Date() });
    })();
    pendingRef.current = run;
    try { await run; } catch { setAuto({ state: 'error' }); } finally { pendingRef.current = null; }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, submissions]);

  // Nach jeder Änderung: kurz warten, dann still speichern
  useEffect(() => {
    if (!isFormTab) return undefined;
    const type = editingType ?? activeTab;
    const json = JSON.stringify(buildPayload(form, type));
    if (json === lastSavedRef.current) return undefined;
    // Neues, noch leeres Formular: nichts zu speichern
    if (!editingIdRef.current && json === JSON.stringify(buildPayload(EMPTY_FORM, type))) return undefined;
    setAuto(a => (a.state === 'saving' ? a : { state: 'pending', at: a.at }));
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => { autoSave(); }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timerRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  // Tab wechseln, App schließen, Handy sperren: sofort sichern
  useEffect(() => {
    if (!isFormTab) return undefined;
    const flush = () => { if (document.visibilityState === 'hidden') autoSave({ keepalive: true }); };
    const onHide = () => autoSave({ keepalive: true });
    const onBeforeUnload = e => {
      const dirty = JSON.stringify(buildPayload(formRef.current, typeRef.current)) !== lastSavedRef.current;
      if (dirty && !editingIdRef.current) { e.preventDefault(); e.returnValue = ''; }
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [isFormTab, autoSave]);

  // Schließen: offene Änderungen vorher noch sichern
  async function closeForm() {
    clearTimeout(timerRef.current);
    if (pendingRef.current) await pendingRef.current.catch(() => {});
    await autoSave();
    cancelForm();
  }

  async function handleSave(status) {
    clearTimeout(timerRef.current);
    if (pendingRef.current) await pendingRef.current.catch(() => {});
    setError('');
    setSuccessMsg('');
    if (status === 'submitted' && !experienceComplete(normalizeExperience(form.experience))) {
      setExpMissing(true);
      setError('Bitte fülle beim Erlebt-Siegel aus, wann du dort warst und wer die Reise bezahlt hat.');
      document.getElementById('erlebt-siegel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setExpMissing(false);
    setSaving(true);
    try {
      const type = editingType ?? activeTab;
      const editingId = editingIdRef.current;   // kann gerade automatisch angelegt worden sein
      const base = buildPayload(form, type);
      const payload = { ...base, type, status };
      let res;
      if (editingId) {
        res = await fetch(`/api/creator-onboarding/${token}/submissions/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/creator-onboarding/${token}/submissions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Fehler beim Speichern.');
      const saved = data.submission;
      lastSavedRef.current = JSON.stringify(base);
      setAuto({ state: 'saved', at: new Date() });
      if (editingId) {
        setSubmissions(prev => prev.map(s => s.id === editingId ? saved : s));
      } else {
        setSubmissions(prev => [saved, ...prev]);
      }
      if (status === 'submitted') {
        setSuccessMsg('✅ Inhalt wurde zur Prüfung eingereicht! ApeAround meldet sich bei dir.');
        setTimeout(() => { setSuccessMsg(''); cancelForm(); }, 3000);
      } else {
        setSuccessMsg('Entwurf gespeichert.');
        setEditingId(saved.id);
        setTimeout(() => setSuccessMsg(''), 2000);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Diesen Entwurf wirklich löschen?')) return;
    try {
      const res = await fetch(`/api/creator-onboarding/${token}/submissions/${id}`, { method: 'DELETE' });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      setSubmissions(prev => prev.filter(s => s.id !== id));
    } catch (e) {
      alert(e.message);
    }
  }

  const publishedCount  = submissions.filter(s => s.status === 'published').length;
  const submittedCount  = submissions.filter(s => s.status === 'submitted').length;
  const draftCount      = submissions.filter(s => s.status === 'draft').length;

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(24px, 5vw, 48px) clamp(16px, 4vw, 32px)' }}>

      {/* Header */}
      {!embedded && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px', flexWrap: 'wrap' }}>
        {profile.profile_image_url && (
          <img
            src={profile.profile_image_url}
            alt={profile.display_name}
            style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0', flexShrink: 0 }}
          />
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(18px, 3vw, 24px)', fontWeight: 800, color: '#0F172A', margin: '0 0 2px', letterSpacing: '-0.02em' }}>
            Creator-Hub
          </h1>
          <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>{profile.display_name}</p>
        </div>
        <Link
          href={`/creator-onboarding/${token}`}
          style={{ padding: '8px 16px', borderRadius: '10px', background: '#F1F5F9', color: '#0F172A', fontSize: '13px', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}
        >
          Mein Profil bearbeiten
        </Link>
      </div>
      )}

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px', marginBottom: '24px' }}>
        {[
          { label: 'Veröffentlicht', val: publishedCount, color: '#059669', bg: 'rgba(5,150,105,0.08)' },
          { label: 'Zur Prüfung',    val: submittedCount, color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)' },
          { label: 'Entwürfe',       val: draftCount,     color: '#D97706', bg: 'rgba(245,158,11,0.08)'  },
        ].map(({ label, val, color, bg }) => (
          <div key={label} style={{ background: bg, border: `1px solid ${color}22`, borderRadius: '12px', padding: '12px 16px', textAlign: 'center' }}>
            <p style={{ margin: '0 0 2px', fontSize: '22px', fontWeight: 800, color }}>{val}</p>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '24px', borderBottom: '2px solid #F1F5F9', paddingBottom: '0' }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => {
              if (['guide', 'tip', 'route'].includes(t.id) && activeTab !== t.id) openNewForm(t.id);
              else setActiveTab(t.id);
            }}
            style={{
              padding: '9px 16px', borderRadius: '10px 10px 0 0', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: activeTab === t.id ? 700 : 500,
              background: activeTab === t.id ? '#FFFFFF' : 'transparent',
              color: activeTab === t.id ? '#0EA5E9' : '#64748B',
              fontFamily: 'inherit',
              borderBottom: activeTab === t.id ? '2px solid #0EA5E9' : '2px solid transparent',
              marginBottom: '-2px',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content: Meine Inhalte */}
      {activeTab === 'content' && (
        <div>
          {/* Quick-create buttons */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
            {[
              { type: 'guide', label: '📖 Neuen Guide schreiben' },
              { type: 'tip',   label: '💡 Neuen Tipp schreiben' },
              { type: 'route', label: '🗺️ Neue Route planen' },
            ].map(({ type, label }) => (
              <button
                key={type}
                onClick={() => openNewForm(type)}
                style={{
                  padding: '9px 18px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                  background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
                  color: '#FFFFFF', fontSize: '13px', fontWeight: 700, fontFamily: 'inherit',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <style>{`.chub-types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:-6px 0 22px}.chub-type{background:#FFFFFF;border:1.5px solid #E2E8F0;border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.5;color:#475569}.chub-type b{display:block;font-size:13.5px;margin-bottom:3px}@media (max-width:720px){.chub-types{grid-template-columns:1fr}}`}</style>
          <div className="chub-types">
            {['guide', 'tip', 'route'].map(t => (
              <div key={t} className="chub-type">
                <b style={{ color: TYPE_META[t].color }}>{TYPE_META[t].emoji} {TYPE_META[t].label}</b>
                {TYPE_HINT[t]}
              </div>
            ))}
          </div>

          {submissions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 24px', background: '#FFFFFF', borderRadius: '16px', border: '1.5px solid #E2E8F0', color: '#94A3B8', fontSize: '14px' }}>
              Noch keine Inhalte. Erstelle deinen ersten Guide, Tipp oder eine Route!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {submissions.map(s => (
                <div key={s.id} style={{
                  background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '14px',
                  padding: '14px 18px', display: 'flex', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap',
                  borderLeftColor: s.status === 'submitted' ? '#0EA5E9'
                    : s.status === 'published' ? '#059669'
                    : s.status === 'rejected' ? '#EF4444' : '#E2E8F0',
                  borderLeftWidth: ['submitted','published','rejected'].includes(s.status) ? '3px' : '1.5px',
                }}>
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <TypeBadge type={s.type} />
                      <StatusBadge status={s.status} />
                    </div>
                    <p style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>{s.title}</p>
                    {s.destination && <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8' }}>📍 {s.destination}</p>}
                    {s.status === 'rejected' && s.rejection_reason && (
                      <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(239,68,68,0.06)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}>
                        <p style={{ margin: 0, fontSize: '12px', color: '#EF4444', fontWeight: 600 }}>Ablehnungsgrund:</p>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#374151' }}>{s.rejection_reason}</p>
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0, alignItems: 'center' }}>
                    {s.status === 'published' && (
                      <a
                        href={s.type === 'guide' ? `/reiseguides/${s.slug}` : s.type === 'tip' ? `/reisetipps/${s.slug}` : `/reiserouten/${s.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ padding: '6px 14px', borderRadius: '8px', background: '#ECFDF5', color: '#059669', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}
                      >
                        Ansehen →
                      </a>
                    )}
                    {['draft', 'rejected'].includes(s.status) && (
                      <button
                        onClick={() => openEditForm(s)}
                        style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', background: '#F1F5F9', color: '#0F172A', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        Bearbeiten
                      </button>
                    )}
                    {s.status === 'draft' && (
                      <button
                        onClick={() => handleDelete(s.id)}
                        style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', background: 'rgba(239,68,68,0.08)', color: '#EF4444', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        Löschen
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <CreatorBadge profile={profile} />
        </div>
      )}

      {/* Form tabs */}
      {isFormTab && (
        <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', padding: 'clamp(20px, 4vw, 32px)' }}>
          {editingId
            ? <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 24px', letterSpacing: '-0.02em' }}>
                {TYPE_META[editingType]?.label} bearbeiten
              </h2>
            : <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 24px', letterSpacing: '-0.02em' }}>
                {activeTab === 'guide' ? '📖 Neuen Reiseguide schreiben'
                  : activeTab === 'tip' ? '💡 Neuen Reisetipp schreiben'
                  : '🗺️ Neue Reiseroute planen'}
              </h2>
          }
          <p style={{ margin: '-14px 0 24px', padding: '10px 14px', borderRadius: '10px', background: TYPE_META[editingId ? editingType : activeTab]?.bg, color: '#334155', fontSize: '13.5px', lineHeight: 1.55 }}>
            {TYPE_HINT[editingId ? editingType : activeTab]}
          </p>

          {/* Basis */}
          <SectionTitle>Grundinformationen</SectionTitle>

          <Field label="Titel *">
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder={activeTab === 'guide' ? 'z.B. Mein perfektes Wochenende in Lissabon' : activeTab === 'tip' ? 'z.B. Der beste Strandtipp auf Mallorca' : 'z.B. Von München nach Wien mit dem Fahrrad'}
              style={inp()}
            />
          </Field>

          <Field label="Kurzbeschreibung" hint="max. 300 Zeichen">
            <textarea
              value={form.excerpt}
              onChange={e => setForm(p => ({ ...p, excerpt: e.target.value }))}
              placeholder="Kurze Zusammenfassung für die Übersicht…"
              rows={2}
              style={inp({ resize: 'vertical' })}
            />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
            <Field label="Reiseziel">
              <input type="text" value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))} placeholder="z.B. Lissabon" style={inp()} />
            </Field>
            <Field label="Land">
              <input type="text" value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} placeholder="z.B. Portugal" style={inp()} />
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
            <Field label="Kategorie">
              <input type="text" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} placeholder="z.B. Städtereise" style={inp()} />
            </Field>
            <Field label="Tags" hint="kommagetrennt">
              <input type="text" value={form.tagsRaw} onChange={e => setForm(p => ({ ...p, tagsRaw: e.target.value }))} placeholder="z.B. Europa, Städtereise, Sommer" style={inp()} />
            </Field>
          </div>

          {/* Erlebt-Siegel */}
          <div id="erlebt-siegel" style={{ scrollMarginTop: '100px' }}>
            <SectionTitle>Erlebt-Siegel</SectionTitle>
            <ExperienceEditor
              value={form.experience}
              onChange={v => { setForm(p => ({ ...p, experience: v })); if (expMissing) setExpMissing(false); }}
              missing={expMissing}
            />
          </div>

          {/* Typ-spezifische Felder */}
          {activeTab === 'guide' && (
            <>
              <SectionTitle>Inhalt</SectionTitle>
              <Field label="Vollständiger Text *">
                <textarea
                  value={form.content}
                  onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                  placeholder={'Schreibe hier deinen vollständigen Reiseguide…\n\n## Anreise\nSo kommst du am besten hin …\n\n## Meine Highlights\n- Erster Tipp\n- Zweiter Tipp\n\n> Mein Geheimtipp: …'}
                  rows={14}
                  style={inp({ resize: 'vertical', lineHeight: '1.7' })}
                />
                <p style={{ margin: '8px 0 0', fontSize: '12.5px', lineHeight: 1.6, color: '#64748B' }}>
                  Formatierung: <code>## Überschrift</code> · <code>- Aufzählung</code> · <code>1. Liste</code> · <code>&gt; Tipp-Kasten</code> · <code>**fett**</code> · <code>[Linktext](https://…)</code>. Leerzeile = neuer Absatz.
                </p>
              </Field>
            </>
          )}

          {activeTab === 'tip' && (
            <>
              <SectionTitle>Tipp-Details</SectionTitle>
              <Field label="Dein Tipp *">
                <textarea
                  value={form.tipText}
                  onChange={e => setForm(p => ({ ...p, tipText: e.target.value }))}
                  placeholder="Teile deinen besten Reisetipp…"
                  rows={5}
                  style={inp({ resize: 'vertical' })}
                />
              </Field>
              <Field label="Link" hint="optional">
                <input type="url" value={form.tipUrl} onChange={e => setForm(p => ({ ...p, tipUrl: e.target.value }))} placeholder="https://…" style={inp()} />
              </Field>
            </>
          )}

          {activeTab === 'route' && (
            <>
              <SectionTitle>Routendetails</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
                <Field label="Startpunkt">
                  <input type="text" value={form.routeStart} onChange={e => setForm(p => ({ ...p, routeStart: e.target.value }))} placeholder="z.B. München" style={inp()} />
                </Field>
                <Field label="Endpunkt">
                  <input type="text" value={form.routeEnd} onChange={e => setForm(p => ({ ...p, routeEnd: e.target.value }))} placeholder="z.B. Wien" style={inp()} />
                </Field>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
                <Field label="Dauer">
                  <input type="text" value={form.routeDuration} onChange={e => setForm(p => ({ ...p, routeDuration: e.target.value }))} placeholder="z.B. 7 Tage" style={inp()} />
                </Field>
                <Field label="Reiseart">
                  <input type="text" value={form.routeTravelType} onChange={e => setForm(p => ({ ...p, routeTravelType: e.target.value }))} placeholder="z.B. Roadtrip, Fahrrad, Zug" style={inp()} />
                </Field>
              </div>

              <SectionTitle>Stationen</SectionTitle>
              {form.stops.map((stop, i) => (
                <div key={i} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748B' }}>Station {i + 1}</span>
                    <button
                      onClick={() => setForm(p => ({ ...p, stops: p.stops.filter((_, idx) => idx !== i) }))}
                      style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#EF4444', fontSize: '12px', fontWeight: 600, fontFamily: 'inherit' }}
                    >
                      Entfernen
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <input type="text" value={stop.title} onChange={e => setForm(p => ({ ...p, stops: p.stops.map((s, idx) => idx === i ? { ...s, title: e.target.value } : s) }))} placeholder="Name der Station" style={inp()} />
                    <input type="text" value={stop.place} onChange={e => setForm(p => ({ ...p, stops: p.stops.map((s, idx) => idx === i ? { ...s, place: e.target.value } : s) }))} placeholder="Ort / Adresse" style={inp()} />
                  </div>
                  <textarea value={stop.description} onChange={e => setForm(p => ({ ...p, stops: p.stops.map((s, idx) => idx === i ? { ...s, description: e.target.value } : s) }))} placeholder="Was gibt es hier zu erleben?" rows={2} style={inp({ resize: 'vertical', marginBottom: '10px' })} />
                  {editingId ? (
                    <CreatorImageUploader
                      value={stop.image ?? ''}
                      onChange={url => setForm(p => ({ ...p, stops: p.stops.map((s, idx) => idx === i ? { ...s, image: url } : s) }))}
                      token={token}
                      targetType="routeStation"
                      submissionId={editingId}
                      stationIndex={i}
                      label={`Stationsbild ${i + 1} (optional)`}
                      aspectRatio="16/7"
                      hint="Querformat 1600 × 700 px · max. 5 MB"
                      locked={!rightsAt}
                    />
                  ) : (
                    <input type="url" value={stop.image ?? ''} onChange={e => setForm(p => ({ ...p, stops: p.stops.map((s, idx) => idx === i ? { ...s, image: e.target.value } : s) }))} placeholder="Bild-URL (optional)" style={inp()} />
                  )}
                </div>
              ))}
              <button
                onClick={() => setForm(p => ({ ...p, stops: [...p.stops, { title: '', place: '', description: '', image: '' }] }))}
                style={{ padding: '9px 18px', borderRadius: '10px', border: '1.5px dashed #CBD5E1', background: 'transparent', color: '#64748B', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', marginBottom: '24px', width: '100%' }}
              >
                + Station hinzufügen
              </button>
            </>
          )}

          {/* Eigene Partnerlinks */}
          <SectionTitle>Meine Partnerlinks <span style={{ fontWeight: 500, color: '#94A3B8', fontSize: '12px' }}>(optional)</span></SectionTitle>
          <PartnerLinksEditor
            links={form.partnerLinks ?? []}
            onChange={links => setForm(p => ({ ...p, partnerLinks: links }))}
            consent={<PartnerLinksConsent token={token} acceptedAt={partnerAt} onAccepted={setPartnerAt} />}
            locked={!partnerAt}
          />

          {/* Bilder */}
          <SectionTitle>Bilder</SectionTitle>
          {/* Bildrechte: Pflicht-Häkchen, wird als Nachweis gespeichert */}
          <div style={{ marginBottom: '16px' }}>
            <ImageRightsConsent token={token} acceptedAt={rightsAt} onAccepted={setRightsAt} context="beitrag" />
          </div>
          <CreatorGalleryUploader
            images={Array.isArray(form.images) ? form.images : []}
            onChange={imgs => setForm(p => ({ ...p, images: imgs }))}
            token={token}
            targetType="submission"
            submissionId={editingId ?? undefined}
            maxImages={8}
            hint="Querformat 1600 × 1000 px empfohlen, mind. 1200 px breit · max. 5 MB pro Bild · das erste Bild ist das Titelbild"
            locked={!rightsAt}
            disabled={!editingId}
            disabledHint={!editingId ? {
              primary: activeTab === 'guide'
                ? 'Speichere deinen Reiseguide zuerst als Entwurf. Danach kannst du Bilder hinzufügen.'
                : activeTab === 'tip'
                  ? 'Speichere deinen Reisetipp zuerst als Entwurf. Danach kannst du Bilder hinzufügen.'
                  : 'Speichere deine Route zuerst als Entwurf. Danach kannst du Bilder und Stationsbilder hinzufügen.',
              secondary: 'Klicke auf „Als Entwurf speichern" — danach wird der Bild-Upload automatisch aktiviert.',
            } : null}
          />

          {/* Fehler / Erfolg */}
          {error && (
            <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#DC2626', fontSize: '14px', marginBottom: '16px' }}>
              {error}
            </div>
          )}
          {successMsg && (
            <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)', color: '#059669', fontSize: '14px', marginBottom: '16px' }}>
              {successMsg}
            </div>
          )}

          {/* Buttons */}
          <div style={{ paddingTop: '8px', borderTop: '1px solid #F1F5F9' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleSave('draft')}
              disabled={saving}
              style={{ padding: '11px 22px', borderRadius: '10px', border: '1.5px solid #CBD5E1', background: '#F8FAFC', color: '#374151', fontSize: '14px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: saving ? 0.7 : 1 }}
            >
              {saving ? '…' : 'Als Entwurf speichern'}
            </button>
            <button
              onClick={() => handleSave('submitted')}
              disabled={saving}
              style={{ padding: '11px 22px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)', color: '#FFFFFF', fontSize: '14px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: saving ? 0.7 : 1 }}
            >
              {saving ? '…' : 'Zur Prüfung einreichen'}
            </button>
            <button
              onClick={closeForm}
              disabled={saving}
              style={{ padding: '11px 16px', borderRadius: '10px', border: 'none', background: 'transparent', color: '#94A3B8', fontSize: '14px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Schließen
            </button>
            </div>
            <AutoSaveNote auto={auto} isNew={!editingId} />
          </div>
        </div>
      )}
    </div>
  );
}
