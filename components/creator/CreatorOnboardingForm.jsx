'use client';

import { useState, useRef, useEffect } from 'react';
import CreatorImageUploader  from '@/components/creator/CreatorImageUploader';
import CreatorGalleryUploader from '@/components/creator/CreatorGalleryUploader';
import { withPendingChanges } from '@/lib/creator-pending';
import CreatorBioPreview from '@/components/creator/CreatorBioPreview';
import ImageRightsConsent from '@/components/creator/ImageRightsConsent';
import { TravelProfileEditor, PackingListEditor } from '@/components/creator/ProfileExtrasEditors';
import { normalizePackingList, normalizeTravelProfile } from '@/lib/creator-extras';

const CREATOR_TYPES = [
  'Reiseblogger', 'Instagram Creator', 'TikTok Creator', 'YouTube Creator',
  'UGC Creator', 'Camper / Vanlife', 'Familienreise', 'Urlaub mit Hund', 'Sonstiges',
];

const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/deinname' },
  { key: 'tiktok',    label: 'TikTok',    placeholder: 'https://tiktok.com/@deinname'   },
  { key: 'youtube',   label: 'YouTube',   placeholder: 'https://youtube.com/@deinkanal'  },
  { key: 'pinterest', label: 'Pinterest', placeholder: 'https://pinterest.de/deinprofil' },
  { key: 'facebook',  label: 'Facebook',  placeholder: 'https://facebook.com/deinname'  },
  { key: 'twitter',   label: 'Twitter/X', placeholder: 'https://x.com/deinname'         },
];

function emptyForm(profile) {
  return {
    display_name:      profile?.display_name      ?? '',
    slug:              profile?.slug               ?? '',
    creator_type:      profile?.creator_type       ?? '',
    short_bio:         profile?.short_bio          ?? '',
    bio:               profile?.bio                ?? '',
    profile_image_url: profile?.profile_image_url  ?? '',
    hero_image_url:    profile?.hero_image_url      ?? '',
    website_url:       profile?.website_url         ?? '',
    cta_label:         profile?.cta_label           ?? '',
    cta_url:           profile?.cta_url             ?? '',
    topics:            (profile?.topics        ?? []).join('\n'),
    destinations:      (profile?.destinations  ?? []).join('\n'),
    travel_styles:     (profile?.travel_styles ?? []).join('\n'),
    gallery_images:    profile?.gallery_images ?? [],
    gallery_captions:  profile?.gallery_captions && typeof profile.gallery_captions === 'object' ? profile.gallery_captions : {},
    instagram:         profile?.social_links?.instagram ?? '',
    tiktok:            profile?.social_links?.tiktok    ?? '',
    youtube:           profile?.social_links?.youtube   ?? '',
    facebook:          profile?.social_links?.facebook  ?? '',
    twitter:           profile?.social_links?.twitter   ?? '',
    pinterest:         profile?.social_links?.pinterest ?? '',
  };
}

function splitLines(s) {
  return s.split('\n').map(l => l.trim()).filter(Boolean);
}

// Optionaler Bildtext je Galerie-Bild – erscheint, wenn Besucher auf das Bild klicken
function GalleryCaptionsEditor({ images, captions, onChange }) {
  if (!images.length) return null;
  return (
    <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '10px' }}>
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
        Bildtexte <span style={{ fontWeight: 400, color: '#94A3B8' }}>optional · erscheinen beim Antippen des Bildes</span>
      </span>
      {images.map((url, i) => (
        <label key={url} style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <img src={url} alt="" style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0, background: '#E2E8F0' }} />
          <input
            type="text"
            value={captions[url] ?? ''}
            maxLength={160}
            onChange={e => onChange({ ...captions, [url]: e.target.value })}
            placeholder={`Text zu Bild ${i + 1} (optional)`}
            aria-label={`Bildtext für Bild ${i + 1}`}
            style={{ flex: 1, minWidth: 0, width: '100%', boxSizing: 'border-box', minHeight: '48px', padding: '0 14px', borderRadius: '12px', border: '1.5px solid #E2E8F0', fontSize: '16px', fontFamily: 'inherit' }}
          />
        </label>
      ))}
    </div>
  );
}

export default function CreatorOnboardingForm({ initialProfile, token, imageRightsAcceptedAt = null, luggageProducts = [] }) {
  // Veröffentlichtes Profil: Formular zeigt den Stand inklusive eingereichter Änderungen
  const isPublished = initialProfile?.status === 'published';
  const startProfile = isPublished ? withPendingChanges(initialProfile) : initialProfile;
  const [form,       setForm]       = useState(() => emptyForm(startProfile));
  const [tips,       setTips]       = useState(startProfile?.featured_tips ?? []);
  const [travel,     setTravel]     = useState(() => normalizeTravelProfile(startProfile?.travel_profile));
  const [packing,    setPacking]    = useState(() => normalizePackingList(startProfile?.packing_list));
  const [pendingAt,  setPendingAt]  = useState(isPublished ? initialProfile?.pending_submitted_at ?? null : null);
  const [savedNote,  setSavedNote]  = useState('');
  const [saving,     setSaving]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');
  const [done,       setDone]       = useState(false);
  const alreadySubmitted = initialProfile?.status === 'submitted';
  const [previewing, setPreviewing] = useState(false);
  const [rightsAt, setRightsAt] = useState(imageRightsAcceptedAt);
  // Zuletzt gespeicherter Stand – die Vorschau speichert nur, wenn sich etwas geändert hat
  const savedSnapshot = useRef(null);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const buildPayload = (status) => ({
    display_name:      form.display_name.trim(),
    slug:              form.slug.trim().toLowerCase(),
    creator_type:      form.creator_type || null,
    short_bio:         form.short_bio.trim() || null,
    bio:               form.bio.trim() || null,
    profile_image_url: form.profile_image_url.trim() || null,
    hero_image_url:    form.hero_image_url.trim() || null,
    website_url:       form.website_url.trim() || null,
    cta_label:         form.cta_label.trim() || null,
    cta_url:           form.cta_url.trim() || null,
    topics:            splitLines(form.topics),
    destinations:      splitLines(form.destinations),
    travel_styles:     splitLines(form.travel_styles),
    gallery_images:    Array.isArray(form.gallery_images) ? form.gallery_images : splitLines(form.gallery_images),
    gallery_captions:  Object.fromEntries((Array.isArray(form.gallery_images) ? form.gallery_images : []).map(u => [u, String(form.gallery_captions?.[u] ?? '').trim()]).filter(([, t]) => t)),
    featured_tips:     tips.filter(t => t.title.trim()),
    travel_profile:    normalizeTravelProfile(travel),
    packing_list:      normalizePackingList(packing),
    social_links: Object.fromEntries(
      SOCIAL_PLATFORMS
        .map(p => [p.key, form[p.key].trim()])
        .filter(([, v]) => v)
    ),
    status,
  });

  const snapshot = () => JSON.stringify(buildPayload('draft'));
  useEffect(() => { savedSnapshot.current = snapshot(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Vorschau: ungespeicherte Änderungen zwischenspeichern, dann das eigene Profil zeigen.
  // Computer: neuer Tab (Formular bleibt offen). Handy: gleicher Tab, „Zurück zum Bearbeiten“ führt hierher.
  const handlePreview = async () => {
    setError('');
    const url = `/creator-onboarding/${token}/vorschau`;
    const newTab = typeof window !== 'undefined' && window.matchMedia('(min-width: 900px)').matches;
    const win = newTab ? window.open('', '_blank') : null; // sofort öffnen, sonst blockt der Browser
    const dirty = snapshot() !== savedSnapshot.current;
    if (dirty) {
      setPreviewing(true);
      try {
        if (!form.display_name.trim()) throw new Error('Bitte gib deinen Creator-Namen ein, bevor du die Vorschau öffnest.');
        const res = await fetch(`/api/creator-onboarding/${token}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildPayload('draft')),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? 'Fehler beim Speichern.');
        savedSnapshot.current = snapshot();
        if (isPublished) { setPendingAt(null); setSavedNote('Gespeichert. Reiche die Änderungen ein, damit sie nach der Prüfung online gehen.'); }
        else setSavedNote(alreadySubmitted ? 'Gespeichert. Reiche dein Profil danach erneut zur Prüfung ein.' : 'Gespeichert.');
      } catch (e) {
        setError(e.message);
        if (win) win.close();
        setPreviewing(false);
        return;
      }
      setPreviewing(false);
    }
    if (win) win.location.href = url;
    else window.location.href = url;
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      if (!form.display_name.trim()) throw new Error('Bitte gib deinen Creator-Namen ein.');
      const res = await fetch(`/api/creator-onboarding/${token}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload('draft')),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Fehler beim Speichern.');
      savedSnapshot.current = snapshot();
      if (isPublished) { setPendingAt(null); setSavedNote('Gespeichert. Reiche die Änderungen ein, damit sie nach der Prüfung online gehen.'); }
      else setSavedNote('Gespeichert.');
    } catch (e) { setError(e.message); setSavedNote(''); }
    finally { setSaving(false); }
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.display_name.trim()) { setError('Bitte gib deinen Creator-Namen ein.'); return; }
    if (!form.short_bio.trim())    { setError('Bitte füge eine kurze Beschreibung hinzu (max. 220 Zeichen).'); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/creator-onboarding/${token}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload('submitted')),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Fehler beim Einreichen.');
      setDone(true);
      // Bestätigung ersetzt das lange Formular – ganz nach oben springen
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  // Reisetipps-Helfer
  const addTip = () => setTips(prev => [...prev, { title: '', text: '', destination: '', url: '' }]);
  const removeTip = (i) => setTips(prev => prev.filter((_, idx) => idx !== i));
  const updateTip = (i, field, val) =>
    setTips(prev => prev.map((t, idx) => idx === i ? { ...t, [field]: val } : t));

  // Erfolgsscreen nach Einreichen
  if (done) {
    return (
      <PageShell>
        <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center', padding: '48px 24px 80px' }}>
          <img
            src="/images/creator/creator-danke.jpg"
            alt="Der ApeAround-Affe freut sich und wirft Konfetti"
            width={260}
            height={260}
            style={{ width: 'clamp(170px, 46vw, 230px)', height: 'auto', display: 'block', margin: '0 auto 20px', borderRadius: '28px' }}
          />
          <h1 style={headingStyle}>Danke, {String(form.display_name || '').trim().split(/\s+/)[0]}!</h1>
          <p style={{ fontSize: '16px', color: '#64748B', lineHeight: 1.7, margin: '0 0 32px' }}>
            {isPublished
              ? 'Deine Änderungen wurden zur Prüfung eingereicht. Bis zur Freigabe bleibt dein Profil so, wie es gerade online ist.'
              : 'Dein Profil wurde zur Prüfung eingereicht. ApeAround prüft deine Angaben und meldet sich bei dir, sobald dein Profil freigegeben wurde.'}
          </p>
          {isPublished && (
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', margin: '0 0 28px' }}>
              <a href={`/creator-hub/${token}`} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '0 24px', borderRadius: '12px', background: 'linear-gradient(135deg, #0EA5E9, #06B6D4)', color: '#FFFFFF', fontWeight: 700, textDecoration: 'none', fontSize: '15px' }}>Zum Creator-Bereich</a>
              <a href={`/creator/${initialProfile.slug}`} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '0 24px', borderRadius: '12px', background: '#F1F5F9', color: '#0F172A', fontWeight: 700, textDecoration: 'none', fontSize: '15px' }}>Live-Profil ansehen</a>
            </div>
          )}
          <div style={{ background: '#F0FDF4', borderRadius: '16px', padding: '20px 24px', border: '1px solid #BBF7D0' }}>
            <p style={{ fontSize: '14px', color: '#059669', margin: 0, fontWeight: 600 }}>
              Was passiert als Nächstes?
            </p>
            <p style={{ fontSize: '14px', color: '#475569', margin: '8px 0 0', lineHeight: 1.6 }}>
              {isPublished
                ? 'Wir prüfen deine Änderungen, in der Regel innerhalb von 1–3 Werktagen. Danach sind sie automatisch auf deinem Profil zu sehen.'
                : 'Wir prüfen dein Profil, in der Regel innerhalb von 1–3 Werktagen. Sobald es freigegeben ist, bekommst du eine E-Mail mit dem Link zu deinem Profil und zu deinem Creator-Bereich, in dem du Reiseguides, Routen und Tipps einreichst.'}
            </p>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 16px 80px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', padding: '56px 16px 40px', marginBottom: '8px' }}>
          <div style={{ display: 'inline-block', background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)', borderRadius: '16px', padding: '10px 20px', marginBottom: '20px' }}>
            <span style={{ color: '#FFFFFF', fontSize: '13px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              ApeAround Creator Club
            </span>
          </div>
          <h1 style={{ ...headingStyle, fontSize: 'clamp(26px, 5vw, 38px)', marginBottom: '16px' }}>
            {isPublished ? 'Profil bearbeiten' : 'Willkommen im ApeAround Creator Club'}
          </h1>
          <p style={{ fontSize: '16px', color: '#64748B', lineHeight: 1.7, maxWidth: '520px', margin: '0 auto' }}>
            {isPublished
              ? 'Dein Profil ist online. Änderungen gehen live, sobald ApeAround sie geprüft hat – bis dahin bleibt dein Profil, wie es ist.'
              : 'Fülle dein Profil aus. Nach dem Absenden prüfen wir deine Angaben und veröffentlichen dein Profil, wenn alles passt.'}
          </p>
          {isPublished && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '18px' }}>
              <a href={`/creator/${initialProfile.slug}`} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 18px', borderRadius: '12px', background: '#FFFFFF', border: '1.5px solid #E2E8F0', color: '#0F172A', fontWeight: 600, textDecoration: 'none', fontSize: '14px' }}>Live-Profil ansehen ↗</a>
              <a href={`/creator-hub/${token}`} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 18px', borderRadius: '12px', background: '#FFFFFF', border: '1.5px solid #E2E8F0', color: '#0F172A', fontWeight: 600, textDecoration: 'none', fontSize: '14px' }}>← Creator-Bereich</a>
            </div>
          )}
        </div>

        {/* Änderungen eines veröffentlichten Profils */}
        {isPublished && pendingAt && (
          <div style={{ background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: '14px', padding: '14px 18px', marginBottom: '24px' }}>
            <p style={{ fontSize: '14px', fontWeight: 700, color: '#B45309', margin: '0 0 4px' }}>Änderungen werden geprüft</p>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: 1.55 }}>
              Du hast am {new Date(pendingAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })} Änderungen eingereicht. Du kannst sie weiter anpassen und erneut einreichen.
            </p>
          </div>
        )}

        {/* Bereits eingereicht Banner */}
        {alreadySubmitted && (
          <div style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.25)', borderRadius: '14px', padding: '14px 18px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <span style={{ fontSize: '18px' }}>ℹ️</span>
            <div>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#0EA5E9', margin: '0 0 4px' }}>Bereits eingereicht</p>
              <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: 1.55 }}>
                Dein Profil wurde bereits zur Prüfung eingereicht. Du kannst Angaben trotzdem noch bearbeiten und erneut einreichen.
              </p>
            </div>
          </div>
        )}

        {/* Fehlermeldung */}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', color: '#DC2626', fontSize: '14px', fontWeight: 600 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Basisdaten */}
          <FormSection title="Basisdaten" icon="👤">
            <FormField label="Creator-Name *">
              <FInput value={form.display_name} onChange={v => set('display_name', v)} placeholder="Dein Anzeigename, z.B. Lisa reist mit Kind" />
            </FormField>
            {isPublished ? (
              <FormField label="Profil-Link">
                <p style={{ margin: 0, fontSize: '15px', color: '#0F172A', fontFamily: 'monospace' }}>apearound.de/creator/{initialProfile.slug}</p>
                <p style={hintStyle}>Die Adresse deines Profils bleibt nach der Veröffentlichung fest.</p>
              </FormField>
            ) : (
              <FormField label={`Profil-Link (apearound.de/creator/${form.slug || 'dein-name'})`}>
                <FInput value={form.slug} onChange={v => set('slug', v.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/--+/g, '-'))} placeholder="dein-name" mono />
                <p style={hintStyle}>Nur Kleinbuchstaben, Zahlen und Bindestriche. Wird nach Veröffentlichung fixiert.</p>
              </FormField>
            )}
            <FormField label="Creator-Art">
              <select
                value={form.creator_type}
                onChange={e => set('creator_type', e.target.value)}
                style={selectStyle}
              >
                <option value="">— auswählen —</option>
                {CREATOR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label={`Kurzbeschreibung * (max. 220 Zeichen, ${form.short_bio.length}/220)`}>
              <FTextarea
                value={form.short_bio}
                onChange={v => set('short_bio', v)}
                rows={2}
                maxLength={220}
                placeholder="In einem Satz: Wer bist du und was machst du?"
              />
              <p style={hintStyle}>Erscheint im Profil-Header und in Suchmaschinen.</p>
            </FormField>
            <FormField label="Ausführliche Bio">
              <FTextarea
                value={form.bio}
                onChange={v => set('bio', v)}
                rows={6}
                maxLength={3000}
                placeholder="Erzähl von dir: Wie bist du zum Reisen gekommen? Was macht deine Reisen besonders?"
              />
              <CreatorBioPreview bio={form.bio} />
            </FormField>
          </FormSection>

          {/* Reise-Schwerpunkte */}
          <FormSection title="Reise-Schwerpunkte" icon="🗺️">
            <FormField label="Themen (eine pro Zeile)">
              <FTextarea value={form.topics} onChange={v => set('topics', v)} rows={3} placeholder={"Familienurlaub\nNaturreisen\nKulturreisen"} />
            </FormField>
            <FormField label="Lieblingsziele (eine pro Zeile)">
              <FTextarea value={form.destinations} onChange={v => set('destinations', v)} rows={3} placeholder={"Mallorca\nKroatien\nÖsterreich"} />
            </FormField>
            <FormField label="Reisearten (eine pro Zeile)">
              <FTextarea value={form.travel_styles} onChange={v => set('travel_styles', v)} rows={3} placeholder={"Roadtrip\nStrandurlaub\nBudgetreise"} />
            </FormField>
          </FormSection>

          {/* Links */}
          <FormSection title="Deine Links" icon="🔗">
            <FormField label="Eigene Website / Blog">
              <FInput value={form.website_url} onChange={v => set('website_url', v)} placeholder="https://www.mein-reiseblog.de" />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              {SOCIAL_PLATFORMS.map(p => (
                <FormField key={p.key} label={p.label}>
                  <FInput value={form[p.key]} onChange={v => set(p.key, v)} placeholder={p.placeholder} />
                </FormField>
              ))}
            </div>
          </FormSection>

          {/* Bilder */}
          <FormSection title="Profilbilder" icon="📸">
            {/* Bildrechte: Pflicht-Häkchen, wird als Nachweis gespeichert */}
            <ImageRightsConsent token={token} acceptedAt={rightsAt} onAccepted={setRightsAt} context="profil" />

            <CreatorImageUploader
              value={form.profile_image_url}
              onChange={url => set('profile_image_url', url)}
              token={token}
              targetType="profile"
              label="Profilbild"
              hint="Quadratisch, mind. 800 × 800 px · JPG, PNG oder WebP, max. 5 MB · Gesicht mittig, wird rund angezeigt"
              aspectRatio="1/1"
              locked={!rightsAt}
            />

            <CreatorImageUploader
              value={form.hero_image_url}
              onChange={url => set('hero_image_url', url)}
              token={token}
              targetType="hero"
              label="Hero-Bild (Banner)"
              hint="Querformat 2400 × 900 px (mind. 1600 × 600 px) · max. 5 MB · Wichtiges in die Mitte, am Handy werden die Ränder abgeschnitten"
              aspectRatio="16/6"
              locked={!rightsAt}
            />

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                Galerie-Bilder <span style={{ fontWeight: 400, color: '#94A3B8' }}>max. 12</span>
              </label>
              <CreatorGalleryUploader
                images={Array.isArray(form.gallery_images) ? form.gallery_images : []}
                onChange={imgs => set('gallery_images', imgs)}
                token={token}
                targetType="gallery"
                maxImages={12}
                hint="Querformat 1600 × 1200 px (4:3) empfohlen, mind. 1200 px breit · max. 5 MB pro Bild"
                locked={!rightsAt}
              />
              <p style={hintStyle}>Zeige deine besten Reisemomente. Auf deinem Profil erscheinen die ersten 5 Bilder, alle weiteren in der Galerie-Ansicht.</p>
              <GalleryCaptionsEditor
                images={Array.isArray(form.gallery_images) ? form.gallery_images : []}
                captions={form.gallery_captions ?? {}}
                onChange={caps => set('gallery_captions', caps)}
              />
            </div>
          </FormSection>

          {/* Reisetipps */}
          <FormSection title="Deine Reisetipps" icon="💡">
            <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 16px', lineHeight: 1.6 }}>
              Teile deine besten Reisetipps. Jeder Tipp erscheint als eigene Karte auf deinem Profil.
            </p>
            {tips.map((tip, i) => (
              <div key={i} style={{ background: '#F8FAFC', borderRadius: '14px', border: '1.5px solid #E2E8F0', padding: '16px 18px', marginBottom: '10px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tipp {i + 1}</span>
                  <button
                    onClick={() => removeTip(i)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', fontSize: '13px', fontWeight: 600, padding: '2px 6px', borderRadius: '6px' }}
                  >
                    ✕ Entfernen
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <FormField label="Titel *">
                    <FInput value={tip.title} onChange={v => updateTip(i, 'title', v)} placeholder="z.B. Geheimtipp: Bucht nur mit Einheimischen" />
                  </FormField>
                  <FormField label="Reiseziel (optional)">
                    <FInput value={tip.destination ?? ''} onChange={v => updateTip(i, 'destination', v)} placeholder="z.B. Mallorca" />
                  </FormField>
                  <FormField label="Beschreibung (optional)">
                    <FTextarea value={tip.text ?? ''} onChange={v => updateTip(i, 'text', v)} rows={2} placeholder="Kurze Beschreibung…" />
                  </FormField>
                  <FormField label="Link (optional)">
                    <FInput value={tip.url ?? ''} onChange={v => updateTip(i, 'url', v)} placeholder="https://…" />
                  </FormField>
                </div>
              </div>
            ))}
            <button
              onClick={addTip}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '10px', border: '2px dashed #CBD5E1', background: 'transparent', color: '#0EA5E9', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', width: '100%', justifyContent: 'center' }}
            >
              + Tipp hinzufügen
            </button>
          </FormSection>

          {/* Reisestil-Steckbrief */}
          <FormSection title="Dein Reisestil-Steckbrief" icon="🧭">
            <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 4px', lineHeight: 1.6 }}>
              Erscheint oben auf deinem Profil. Besucher sehen auf einen Blick, wie du reist – und wie gut dein Stil zu ihnen passt („Passt zu dir: 84 %“).
            </p>
            <TravelProfileEditor value={travel} onChange={setTravel} />
          </FormSection>

          {/* Packliste */}
          <FormSection title="Das packe ich ein (optional)" icon="🧳">
            <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 4px', lineHeight: 1.6 }}>
              Wähl bis zu 8 Produkte aus unserer Koffer-&-Gepäck-Auswahl, die du wirklich mitnimmst, und schreib kurz dazu, warum. Persönliche Empfehlungen helfen Reisenden mehr als jede Bestenliste. Die Produkte verlinken zu Amazon (als Anzeige gekennzeichnet).
            </p>
            <PackingListEditor products={luggageProducts} value={packing} onChange={setPacking} />
          </FormSection>

          {/* CTA */}
          <FormSection title="Call-to-Action (optional)" icon="🎯">
            <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 12px', lineHeight: 1.6 }}>
              Ganz oben in deinem Profil steht immer der Knopf <b>„Reise im Stil von {(form.display_name || 'dir').split(' ')[0]} planen“</b> – damit finden Besucher Reiseziele in deinem Stil. Mit einem eigenen Knopf kannst du <b>zusätzlich</b> auf deine Website, deinen Blog oder Newsletter hinweisen. Lässt du die Felder leer, steht dort nur der Reiseplaner-Knopf.
            </p>
            <CtaPreview name={form.display_name} label={form.cta_label} url={form.cta_url} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              <FormField label="Button-Text">
                <FInput value={form.cta_label} onChange={v => set('cta_label', v)} placeholder="z.B. Zum Blog" />
              </FormField>
              <FormField label="Button-Link">
                <FInput value={form.cta_url} onChange={v => set('cta_url', v)} placeholder="https://…" />
              </FormField>
            </div>
          </FormSection>

        </div>

        {/* Action Bar */}
        <div style={{ marginTop: '32px', background: '#FFFFFF', borderRadius: '20px', padding: '24px', border: '1.5px solid #E2E8F0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: '13px', color: '#94A3B8', margin: '0 0 16px' }}>
            {isPublished
              ? 'Speichere zwischendurch. Wenn du fertig bist, reiche die Änderungen zur Prüfung ein – dein Live-Profil ändert sich erst nach der Freigabe.'
              : 'Speichere zwischendurch deine Fortschritte. Wenn du fertig bist, reiche dein Profil zur Prüfung ein.'}
          </p>
          {savedNote && <p role="status" style={{ fontSize: '13px', color: '#047857', fontWeight: 600, margin: '0 0 14px' }}>✓ {savedNote}</p>}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={handleSave}
              disabled={saving || submitting}
              style={{
                padding: '12px 24px', borderRadius: '12px', border: '2px solid #E2E8F0',
                background: '#FFFFFF', color: '#374151', fontSize: '15px', fontWeight: 700,
                cursor: saving ? 'wait' : 'pointer', fontFamily: 'inherit',
                display: 'inline-flex', alignItems: 'center', gap: '8px',
              }}
            >
              {saving ? '⟳ Speichern…' : '💾 Zwischenspeichern'}
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving || submitting}
              style={{
                padding: '12px 28px', borderRadius: '12px', border: 'none',
                background: submitting ? '#94A3B8' : 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
                color: '#FFFFFF', fontSize: '15px', fontWeight: 700,
                cursor: submitting ? 'wait' : 'pointer', fontFamily: 'inherit',
                display: 'inline-flex', alignItems: 'center', gap: '8px',
              }}
            >
              {submitting ? '⟳ Einreichen…' : isPublished ? '✅ Änderungen zur Prüfung einreichen' : '✅ Zur Prüfung einreichen'}
            </button>
          </div>
        </div>

        {/* Feste Leiste unten: Vorschau und Zwischenspeichern jederzeit erreichbar */}
        <div className="cof-sticky" role="region" aria-label="Vorschau und Speichern">
          {error && <p role="alert" className="cof-sticky-err">{error}</p>}
          <div className="cof-sticky-row">
            <button type="button" onClick={handlePreview} disabled={previewing || saving || submitting} className="cof-btn cof-btn-ghost">
              {previewing ? '⟳ Einen Moment…' : '👁 Vorschau'}
            </button>
            <button type="button" onClick={handleSave} disabled={previewing || saving || submitting} className="cof-btn cof-btn-main">
              {saving ? '⟳ Speichern…' : '💾 Speichern'}
            </button>
          </div>
          <style>{`
            .cof-sticky{position:sticky;bottom:0;z-index:30;margin:24px -16px 0;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-top:1px solid #E2E8F0;box-shadow:0 -6px 20px rgba(15,23,42,.06)}
            .cof-sticky-row{display:flex;gap:10px;max-width:720px;margin:0 auto}
            .cof-sticky-err{max-width:720px;margin:0 auto 8px;font-size:13px;color:#B91C1C;font-weight:600}
            .cof-btn{flex:1;min-height:48px;padding:0 14px;border-radius:12px;font-weight:700;font-size:15px;line-height:1.2;font-family:inherit;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:6px}
            .cof-btn:disabled{opacity:.6;cursor:wait}
            .cof-btn-ghost{background:#FFFFFF;border:2px solid #CBD5E1;color:#0F172A}
            .cof-btn-main{background:linear-gradient(135deg,#0EA5E9 0%,#06B6D4 100%);border:none;color:#FFFFFF}
            @media (max-width:380px){.cof-btn{font-size:14px;padding:0 8px}}
          `}</style>
        </div>

      </div>
    </PageShell>
  );
}

// ── Vorschau: so sehen die Knöpfe oben im Profil aus ─────────────────────────
function CtaPreview({ name, label, url }) {
  const first = String(name || 'dir').split(' ')[0];
  const hasOwn = Boolean(String(url ?? '').trim());
  return (
    <div style={{ margin: '0 0 16px', padding: '14px', borderRadius: '14px', background: '#F8FAFC', border: '1.5px dashed #CBD5E1' }}>
      <span style={{ display: 'block', fontSize: '11.5px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '10px' }}>
        Vorschau: so sieht es oben in deinem Profil aus
      </span>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 16px', borderRadius: '12px', background: '#C2410C', color: '#FFFFFF', fontWeight: 700, fontSize: '14px' }}>
          🧭 Reise im Stil von {first} planen
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 16px', borderRadius: '12px', border: hasOwn ? '2px solid #E2E8F0' : '2px dashed #CBD5E1', background: '#FFFFFF', color: hasOwn ? '#0F172A' : '#94A3B8', fontWeight: 700, fontSize: '14px' }}>
          {hasOwn ? `${String(label || '').trim() || `Mehr von ${first}`} ↗` : 'Dein eigener Knopf (optional)'}
        </span>
      </div>
      {!hasOwn && <span style={{ display: 'block', marginTop: '8px', fontSize: '12.5px', color: '#64748B' }}>Leer gelassen: Nur der Reiseplaner-Knopf erscheint.</span>}
    </div>
  );
}

// ── Layout-Wrapper ────────────────────────────────────────────────────────────

function PageShell({ children }) {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #F0F9FF 0%, #FFFFFF 60%)', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {children}
      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '24px 16px 40px', borderTop: '1px solid #F1F5F9', color: '#94A3B8', fontSize: '12px' }}>
        <a href="/" style={{ color: '#0EA5E9', textDecoration: 'none', fontWeight: 600 }}>ApeAround</a>
        {' · '}
        <a href="/datenschutz" style={{ color: '#94A3B8', textDecoration: 'none' }}>Datenschutz</a>
        {' · '}
        <a href="/impressum" style={{ color: '#94A3B8', textDecoration: 'none' }}>Impressum</a>
      </div>
    </div>
  );
}

// ── Kleine UI-Bausteine ───────────────────────────────────────────────────────

function FormSection({ title, icon, children }) {
  return (
    <div style={{ background: '#FFFFFF', borderRadius: '20px', border: '1.5px solid #E2E8F0', padding: '22px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
      <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>{icon}</span> {title}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function FInput({ value, onChange, placeholder, mono }) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%', padding: '11px 14px',
        borderRadius: '12px', border: '1.5px solid #E2E8F0',
        fontSize: '16px', color: '#0F172A', background: '#F8FAFF',
        outline: 'none', boxSizing: 'border-box',
        fontFamily: mono ? 'monospace' : 'inherit',
        transition: 'border-color 0.15s',
      }}
      onFocus={e => { e.target.style.borderColor = '#0EA5E9'; }}
      onBlur={e => { e.target.style.borderColor = '#E2E8F0'; }}
    />
  );
}

function FTextarea({ value, onChange, rows = 3, placeholder, maxLength }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      maxLength={maxLength}
      style={{
        width: '100%', padding: '11px 14px',
        borderRadius: '12px', border: '1.5px solid #E2E8F0',
        fontSize: '16px', color: '#0F172A', background: '#F8FAFF',
        outline: 'none', resize: 'vertical', boxSizing: 'border-box',
        fontFamily: 'inherit', lineHeight: 1.6,
        transition: 'border-color 0.15s',
      }}
      onFocus={e => { e.target.style.borderColor = '#0EA5E9'; }}
      onBlur={e => { e.target.style.borderColor = '#E2E8F0'; }}
    />
  );
}

const headingStyle = {
  fontWeight: 800, color: '#0F172A', margin: '0 0 8px',
  fontSize: 'clamp(22px, 4vw, 28px)', letterSpacing: '-0.02em',
};

const hintStyle = {
  fontSize: '12px', color: '#94A3B8', margin: '6px 0 0', lineHeight: 1.5,
};

const selectStyle = {
  width: '100%', padding: '11px 14px',
  borderRadius: '12px', border: '1.5px solid #E2E8F0',
  fontSize: '16px', color: '#0F172A', background: '#F8FAFF',
  outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  cursor: 'pointer',
};
