'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { changedPendingFields, PENDING_FIELD_LABELS } from '@/lib/creator-pending';
import {
  Save, CheckCircle, AlertCircle, RefreshCw,
  ChevronLeft, ExternalLink, Trash2, Copy, Link2, RotateCcw, Mail,
} from 'lucide-react';
import ImageUploader from '@/components/admin/media/ImageUploader';
import GalleryEditor from '@/components/admin/media/GalleryEditor';
import CreatorBioPreview from '@/components/creator/CreatorBioPreview';
import { SITE_URL } from '@/lib/site-config';

const CREATOR_TYPES = [
  'Reiseblogger', 'Instagram Creator', 'TikTok Creator', 'YouTube Creator',
  'UGC Creator', 'Camper / Vanlife', 'Familienreise', 'Urlaub mit Hund', 'Sonstiges',
];

const STATUS_META = {
  draft:     { label: 'Entwurf',        color: '#D97706' },
  submitted: { label: 'Eingereicht',    color: '#0EA5E9' },
  published: { label: 'Veröffentlicht', color: '#059669' },
  archived:  { label: 'Archiviert',     color: '#64748B' },
};

const SOCIAL_PLATFORMS = ['instagram', 'tiktok', 'youtube', 'facebook', 'twitter', 'pinterest'];

function empty(profile) {
  return {
    display_name:      profile?.display_name      ?? '',
    slug:              profile?.slug               ?? '',
    contact_email:     profile?.contact_email      ?? '',
    creator_type:      profile?.creator_type       ?? '',
    short_bio:         profile?.short_bio          ?? '',
    bio:               profile?.bio                ?? '',
    profile_image_url: profile?.profile_image_url  ?? '',
    hero_image_url:    profile?.hero_image_url      ?? '',
    website_url:       profile?.website_url         ?? '',
    cta_label:         profile?.cta_label           ?? '',
    cta_url:           profile?.cta_url             ?? '',
    internal_notes:    profile?.internal_notes      ?? '',
    status:            profile?.status              ?? 'draft',
    topics:            (profile?.topics        ?? []).join('\n'),
    destinations:      (profile?.destinations  ?? []).join('\n'),
    travel_styles:     (profile?.travel_styles ?? []).join('\n'),
    gallery_images:    (profile?.gallery_images ?? []).filter(Boolean).map(url => ({ url, alt: '', caption: profile?.gallery_captions?.[url] ?? '' })),
    instagram:         profile?.social_links?.instagram ?? '',
    tiktok:            profile?.social_links?.tiktok    ?? '',
    youtube:           profile?.social_links?.youtube   ?? '',
    facebook:          profile?.social_links?.facebook  ?? '',
    twitter:           profile?.social_links?.twitter   ?? '',
    pinterest:         profile?.social_links?.pinterest ?? '',
    featured_tips:     (Array.isArray(profile?.featured_tips) ? profile.featured_tips : []).map(t => ({
      title: t?.title ?? '', text: t?.text ?? '', destination: t?.destination ?? '', url: t?.url ?? '',
    })),
  };
}

function splitLines(s) {
  return s.split('\n').map(l => l.trim()).filter(Boolean);
}

export default function CreatorProfileEditClient({ initialProfile, isNew }) {
  const router = useRouter();
  const [form,      setForm]      = useState(() => empty(initialProfile));
  const [saving,    setSaving]    = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success' | 'error' | null
  const [errorMsg,  setErrorMsg]  = useState('');
  const [deleting,  setDeleting]  = useState(false);
  const [onboarding, setOnboarding] = useState({
    token:      initialProfile?.onboarding_token            ?? null,
    expires_at: initialProfile?.onboarding_token_expires_at ?? null,
    regenerating: false,
    copied: false,
  });

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const buildPayload = () => {
    const featured_tips = form.featured_tips
      .map(t => ({ title: t.title.trim(), text: t.text.trim() || undefined, destination: t.destination.trim() || undefined, url: t.url.trim() || undefined }))
      .filter(t => t.title);
    if (featured_tips.some(t => t.url && !/^https?:\/\//.test(t.url))) throw new Error('Reisetipps: Der Link muss mit https:// beginnen.');

    return {
      display_name:      form.display_name.trim(),
      slug:              form.slug.trim().toLowerCase(),
      contact_email:     form.contact_email.trim() || null,
      creator_type:      form.creator_type || null,
      short_bio:         form.short_bio.trim() || null,
      bio:               form.bio.trim() || null,
      profile_image_url: form.profile_image_url.trim() || null,
      hero_image_url:    form.hero_image_url.trim() || null,
      website_url:       form.website_url.trim() || null,
      cta_label:         form.cta_label.trim() || null,
      cta_url:           form.cta_url.trim() || null,
      internal_notes:    form.internal_notes.trim() || null,
      status:            form.status,
      topics:            splitLines(form.topics),
      destinations:      splitLines(form.destinations),
      travel_styles:     splitLines(form.travel_styles),
      gallery_images:    form.gallery_images.map(g => g.url).filter(Boolean),
      gallery_captions:  Object.fromEntries(form.gallery_images.filter(g => g.url && g.caption?.trim()).map(g => [g.url, g.caption.trim()])),
      featured_tips,
      social_links: Object.fromEntries(
        SOCIAL_PLATFORMS
          .map(p => [p, form[p].trim()])
          .filter(([, v]) => v)
      ),
    };
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus(null);
    setErrorMsg('');
    try {
      const payload = buildPayload();
      const method  = isNew ? 'POST' : 'PATCH';
      const url     = isNew
        ? '/api/creator-profiles'
        : `/api/creator-profiles/${initialProfile.id}`;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Fehler beim Speichern.');

      setSaveStatus('success');
      if (isNew && json.profile?.id) {
        router.push(`/admin/creator-profiles/${json.profile.id}`);
      }
    } catch (e) {
      setSaveStatus('error');
      setErrorMsg(e.message);
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(null), 3500);
    }
  };

  // Immer die echte Domain verwenden – nie die Vercel-Adresse, unter der der Admin gerade läuft
  const onboardingUrl = (tok) => `${SITE_URL}/creator-onboarding/${tok}`;
  const hubUrl        = (tok) => `${SITE_URL}/creator-hub/${tok}`;
  const isPublished   = initialProfile?.status === 'published';
  const [hubCopied, setHubCopied] = useState(false);
  const [mailState, setMailState] = useState({ sending: false, msg: '', ok: false });

  const handleCopyLink = async () => {
    if (!onboarding.token) return;
    try {
      await navigator.clipboard.writeText(onboardingUrl(onboarding.token));
      setOnboarding(prev => ({ ...prev, copied: true }));
      setTimeout(() => setOnboarding(prev => ({ ...prev, copied: false })), 2000);
    } catch { alert('Kopieren fehlgeschlagen. Bitte manuell kopieren.'); }
  };

  const handleCopyHub = async () => {
    if (!onboarding.token) return;
    try {
      await navigator.clipboard.writeText(hubUrl(onboarding.token));
      setHubCopied(true);
      setTimeout(() => setHubCopied(false), 2000);
    } catch { alert('Kopieren fehlgeschlagen. Bitte manuell kopieren.'); }
  };

  const handleSendLink = async () => {
    setMailState({ sending: true, msg: '', ok: false });
    try {
      const res = await fetch(`/api/creator-profiles/${initialProfile.id}/send-link`, { method: 'POST' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? 'Senden fehlgeschlagen.');
      setMailState({ sending: false, ok: true, msg: `Gesendet an ${json.email}` });
    } catch (e) {
      setMailState({ sending: false, ok: false, msg: e.message });
    }
  };

  const handleRegenerateToken = async () => {
    if (!confirm('Neuen Onboarding-Link erstellen? Der bisherige Link wird damit ungültig.')) return;
    setOnboarding(prev => ({ ...prev, regenerating: true }));
    try {
      const res = await fetch(`/api/creator-profiles/${initialProfile.id}/regenerate-onboarding-token`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Fehler.');
      setOnboarding({ token: json.token, expires_at: json.expires_at, regenerating: false, copied: false });
    } catch (e) {
      alert(e.message);
      setOnboarding(prev => ({ ...prev, regenerating: false }));
    }
  };

  const handleDelete = async () => {
    if (!confirm('Profil jetzt endgültig löschen?\n\nGelöscht werden Profil, Beiträge, Videos, Fragen, Feedback und Bilder. Provisionen, Auszahlungen und Gutschriften bleiben wegen der Aufbewahrungspflicht gesperrt erhalten.\n\nDas kann nicht rückgängig gemacht werden.')) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/creator-profiles/${initialProfile.id}`, { method: 'DELETE' });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Fehler beim Löschen.');
      if (d.mailed) alert('Gelöscht. Der Creator bekommt eine Bestätigung per E-Mail.');
      router.push('/admin/creator-profiles');
    } catch (e) {
      alert(e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      {initialProfile?.deletion_requested_at && (
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap', padding: '16px 18px', marginBottom: '20px', borderRadius: '14px', background: '#FEF2F2', border: '1.5px solid #FECACA' }}>
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#991B1B' }}>
              Löschung beantragt am {new Date(initialProfile.deletion_requested_at).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' })}
            </div>
            <div style={{ fontSize: '13px', color: '#7F1D1D', marginTop: '4px', lineHeight: 1.55 }}>
              Das Profil ist offline. Bitte spätestens am {new Date(new Date(initialProfile.deletion_requested_at).getTime() + 30 * 864e5).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' })} löschen.
              Eine angeforderte Auszahlung vorher überweisen.
              {initialProfile.deletion_reason && <><br /><strong>Grund:</strong> {initialProfile.deletion_reason}</>}
            </div>
          </div>
          <button type="button" onClick={handleDelete} disabled={deleting}
            style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#B91C1C', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit' }}>
            {deleting ? 'Wird gelöscht …' : 'Jetzt löschen'}
          </button>
        </div>
      )}
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <Link href="/admin/creator-profiles" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#64748B', textDecoration: 'none' }}>
          <ChevronLeft size={14} strokeWidth={2} />
          Creator-Profile
        </Link>
        <span style={{ color: '#CBD5E1' }}>·</span>
        <span style={{ fontSize: '13px', color: '#0F172A', fontWeight: 600 }}>
          {isNew ? 'Neues Profil' : (initialProfile?.display_name ?? 'Profil bearbeiten')}
        </span>
        {!isNew && initialProfile?.status === 'published' && (
          <a
            href={`/creator/${initialProfile.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#0EA5E9', textDecoration: 'none' }}
          >
            <ExternalLink size={12} strokeWidth={2} />
            Öffentlich anzeigen
          </a>
        )}
        {!isNew && initialProfile?.status !== 'published' && (
          <a
            href={`/admin/vorschau/creator/${initialProfile.id}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#0EA5E9', textDecoration: 'none' }}
            title="Gespeicherten Stand ansehen"
          >
            <ExternalLink size={12} strokeWidth={2} />
            Vorschau ansehen
          </a>
        )}
      </div>

      {!isNew && initialProfile?.pending_changes && (
        <PendingChangesBox profile={initialProfile} />
      )}

      {/* Status Quick-Actions */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: '#64748B' }}>Status:</span>
        {Object.entries(STATUS_META).map(([s, m]) => (
          <button
            key={s}
            onClick={() => set('status', s)}
            style={{
              padding: '6px 16px', borderRadius: '20px', border: 'none',
              fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
              background: form.status === s ? m.color : '#F1F5F9',
              color: form.status === s ? '#FFFFFF' : '#64748B',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Grunddaten */}
        <Section title="Grunddaten">
          <Row>
            <Field label="Anzeigename *">
              <Input value={form.display_name} onChange={v => set('display_name', v)} placeholder="z.B. Lisa reist mit Kind" />
            </Field>
            <Field label="Slug *">
              <Input value={form.slug} onChange={v => set('slug', v.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} placeholder="lisa-reist-mit-kind" mono />
            </Field>
          </Row>
          <Row>
            <Field label="Creator-Typ">
              <select
                value={form.creator_type}
                onChange={e => set('creator_type', e.target.value)}
                style={selectStyle}
              >
                <option value="">— auswählen —</option>
                {CREATOR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Kontakt-E-Mail">
              <Input value={form.contact_email} onChange={v => set('contact_email', v)} placeholder="creator@example.com" />
            </Field>
          </Row>
        </Section>

        {/* Bilder */}
        <Section title="Bilder">
          {!form.slug.trim() && (
            <p style={{ fontSize: '12px', color: '#D97706', margin: '0 0 12px' }}>
              Bitte zuerst oben einen Slug eintragen – er wird als Ordnername für die Bilder verwendet.
            </p>
          )}
          <div className="cpe-images">
            <Field label="Profilbild (quadratisch, mind. 600 × 600 px)">
            <ImageUploader
              label="Profilbild (quadratisch, mind. 600 × 600 px)"
              value={form.profile_image_url}
              onChange={url => set('profile_image_url', url ?? '')}
              onDelete={() => set('profile_image_url', '')}
              slug={form.slug.trim()}
              context="creator"
              type="profile"
              altDefault={form.display_name}
            />
            </Field>
            <Field label="Hero-Bild (Querformat, mind. 1600 × 900 px)">
            <ImageUploader
              label="Hero-Bild (Querformat, mind. 1600 × 900 px)"
              value={form.hero_image_url}
              onChange={url => set('hero_image_url', url ?? '')}
              onDelete={() => set('hero_image_url', '')}
              slug={form.slug.trim()}
              context="creator"
              type="hero"
              altDefault={form.display_name}
            />
            </Field>
          </div>
          <p style={{ fontSize: '12px', color: '#94A3B8', margin: '10px 0 0' }}>
            Hochgeladene Bilder werden erst mit „Speichern“ im Profil übernommen.
          </p>
          <style>{`
            .cpe-images { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
            @media (max-width: 720px) { .cpe-images { grid-template-columns: 1fr; } }
          `}</style>
        </Section>

        {/* Texte */}
        <Section title="Texte">
          <Field label="Kurzbeschreibung (max. 400 Z., für Hero + SEO)">
            <Textarea value={form.short_bio} onChange={v => set('short_bio', v)} rows={2} placeholder="In einem Satz: Wer ist dieser Creator?" maxLength={400} />
          </Field>
          <Field label="Bio (ausführlich)">
            <Textarea value={form.bio} onChange={v => set('bio', v)} rows={6} placeholder="Ausführliche Vorstellung des Creators…" />
            <CreatorBioPreview bio={form.bio} admin />
          </Field>
        </Section>

        {/* Themen & Schwerpunkte */}
        <Section title="Themen & Schwerpunkte">
          <Row>
            <Field label="Themen (eine pro Zeile)">
              <Textarea value={form.topics} onChange={v => set('topics', v)} rows={4} placeholder="Familienurlaub&#10;Alleinerziehende mit Kind&#10;Camper & Roadtrips" />
            </Field>
            <Field label="Lieblingsziele (eine pro Zeile)">
              <Textarea value={form.destinations} onChange={v => set('destinations', v)} rows={4} placeholder="Mallorca&#10;Österreich&#10;Kroatien" />
            </Field>
          </Row>
          <Field label="Reisearten (eine pro Zeile)">
            <Textarea value={form.travel_styles} onChange={v => set('travel_styles', v)} rows={3} placeholder="Familienreise&#10;Budgetreise&#10;Abenteuer" />
          </Field>
        </Section>

        {/* Online-Präsenz */}
        <Section title="Online-Präsenz">
          <Field label="Website">
            <Input value={form.website_url} onChange={v => set('website_url', v)} placeholder="https://www.mein-blog.de" />
          </Field>
          <Row>
            {SOCIAL_PLATFORMS.map(p => (
              <Field key={p} label={p.charAt(0).toUpperCase() + p.slice(1)}>
                <Input value={form[p]} onChange={v => set(p, v)} placeholder={`https://${p}.com/…`} />
              </Field>
            ))}
          </Row>
        </Section>

        {/* Galerie */}
        <Section title="Galerie">
          <GalleryEditor
            items={form.gallery_images}
            onChange={items => set('gallery_images', items)}
            slug={form.slug.trim()}
            destName={form.display_name}
            context="creator"
            showCaption
          />
          <p style={{ fontSize: '12px', color: '#94A3B8', margin: '8px 0 0' }}>Der Bildtext erscheint, wenn man im Profil auf das Bild klickt (max. 160 Zeichen).</p>
        </Section>

        {/* Reisetipps */}
        <Section title="Reisetipps">
          <TipsEditor tips={form.featured_tips} onChange={v => set('featured_tips', v)} />
        </Section>

        {/* CTA */}
        <Section title="Call-to-Action (optional)">
          <Row>
            <Field label="CTA-Label">
              <Input value={form.cta_label} onChange={v => set('cta_label', v)} placeholder="Reise planen mit Lisa" />
            </Field>
            <Field label="CTA-URL">
              <Input value={form.cta_url} onChange={v => set('cta_url', v)} placeholder="leer = Reisefinder · /reiseziele/… · https://…" />
            </Field>
          </Row>
          <p style={{ margin: '10px 0 0', fontSize: '12.5px', color: '#64748B', lineHeight: 1.5 }}>
            Leer oder <code>/finder</code>: Button führt zum Reisefinder, daneben steht „Plan deine Reise im Stil von …“.
            Eine andere Seite auf ApeAround zeigt „… empfiehlt“, ein externer Link (https://…) zeigt „Mehr von …“.
          </p>
        </Section>

        {/* Interne Notizen */}
        <Section title="Interne Notizen (nicht öffentlich)">
          <Textarea value={form.internal_notes} onChange={v => set('internal_notes', v)} rows={3} placeholder="Notizen, Kommunikationshistorie, Absprachen…" />
        </Section>

        {/* Onboarding-Link */}
        {!isNew && (
          <Section title="Links für den Creator">
            <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 14px', lineHeight: 1.6 }}>
              Über den Einrichtungslink füllt der Creator sein Profil selbst aus und reicht es zur Prüfung ein.
              Über den Creator-Bereich reicht er nach der Freigabe Reiseguides, Routen und Tipps ein.
              Bei der Freigabe des Profils bekommt er beide Links automatisch per E-Mail.
            </p>
            {onboarding.token ? (
              <>
                <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '10px', padding: '10px 14px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#0EA5E9', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Profil einrichten
                  </div>
                  <code style={{ fontSize: '12px', color: '#0F172A', wordBreak: 'break-all', lineHeight: 1.6 }}>
                    {onboardingUrl(onboarding.token)}
                  </code>
                </div>
                <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '10px 14px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Creator-Bereich (Inhalte einreichen)
                    </span>
                    <span style={{ display: 'inline-flex', gap: '10px' }}>
                      <button onClick={handleCopyHub} style={{ border: 'none', background: 'none', padding: 0, color: '#059669', fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                        {hubCopied ? 'Kopiert!' : 'Kopieren'}
                      </button>
                      <a href={hubUrl(onboarding.token)} target="_blank" rel="noopener noreferrer" style={{ color: '#059669', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>
                        Öffnen
                      </a>
                    </span>
                  </div>
                  <code style={{ fontSize: '12px', color: '#0F172A', wordBreak: 'break-all', lineHeight: 1.6 }}>
                    {hubUrl(onboarding.token)}
                  </code>
                </div>
                {onboarding.expires_at && (
                  <p style={{ fontSize: '12px', color: '#94A3B8', margin: '0 0 12px' }}>
                    Gültig bis: {new Date(onboarding.expires_at).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' })}
                    {isPublished && ' · Profil ist freigegeben, der Creator-Bereich bleibt erreichbar'}
                    {!isPublished && new Date(onboarding.expires_at) < new Date() && (
                      <span style={{ color: '#EF4444', fontWeight: 700 }}> · Abgelaufen</span>
                    )}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleSendLink}
                    disabled={mailState.sending}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #0EA5E9, #06B6D4)', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', opacity: mailState.sending ? 0.7 : 1 }}
                  >
                    <Mail size={13} strokeWidth={2} />
                    {mailState.sending ? 'Sende…' : 'Per E-Mail senden'}
                  </button>
                  <button
                    onClick={handleCopyLink}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', border: 'none', background: onboarding.copied ? '#ECFDF5' : '#EFF6FF', color: onboarding.copied ? '#059669' : '#0EA5E9', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    {onboarding.copied ? <CheckCircle size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={2} />}
                    {onboarding.copied ? 'Kopiert!' : 'Link kopieren'}
                  </button>
                  <a
                    href={onboardingUrl(onboarding.token)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', background: '#F8FAFC', color: '#475569', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}
                  >
                    <ExternalLink size={13} strokeWidth={2} />
                    Vorschau
                  </a>
                  <button
                    onClick={handleRegenerateToken}
                    disabled={onboarding.regenerating}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', border: 'none', background: '#F1F5F9', color: '#64748B', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    <RotateCcw size={13} strokeWidth={2} style={onboarding.regenerating ? { animation: 'spin 1s linear infinite' } : undefined} />
                    {onboarding.regenerating ? 'Erstelle…' : 'Neu erstellen'}
                  </button>
                </div>
                {mailState.msg && (
                  <p style={{ fontSize: '12.5px', margin: '10px 0 0', color: mailState.ok ? '#059669' : '#DC2626', fontWeight: 600 }}>
                    {mailState.msg}
                  </p>
                )}
                <p style={{ fontSize: '12px', color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                  „Per E-Mail senden“ schickt vor der Freigabe den Einrichtungslink, danach den Link zum Creator-Bereich.
                  Empfänger: Kontakt-E-Mail, sonst die E-Mail aus der Bewerbung.
                </p>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0 }}>Noch kein Onboarding-Link vorhanden.</p>
                <button
                  onClick={handleRegenerateToken}
                  disabled={onboarding.regenerating}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #0EA5E9, #06B6D4)', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  <Link2 size={13} strokeWidth={2} />
                  {onboarding.regenerating ? 'Erstelle…' : 'Link erstellen'}
                </button>
              </div>
            )}
          </Section>
        )}

      </div>

      {/* Save Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '32px', flexWrap: 'wrap' }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '12px 28px', borderRadius: '12px',
            background: saving ? '#94A3B8' : 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
            color: '#FFFFFF', fontSize: '15px', fontWeight: 700,
            border: 'none', cursor: saving ? 'wait' : 'pointer', fontFamily: 'inherit',
          }}
        >
          {saving
            ? <RefreshCw size={14} strokeWidth={2} style={{ animation: 'spin 1s linear infinite' }} />
            : <Save size={14} strokeWidth={2} />
          }
          {saving ? 'Speichern…' : isNew ? 'Profil erstellen' : 'Änderungen speichern'}
        </button>

        {saveStatus === 'success' && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#059669', fontWeight: 600 }}>
            <CheckCircle size={15} strokeWidth={2} /> Gespeichert
          </span>
        )}
        {saveStatus === 'error' && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#DC2626', fontWeight: 600 }}>
            <AlertCircle size={15} strokeWidth={2} /> {errorMsg || 'Fehler beim Speichern'}
          </span>
        )}

        {!isNew && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '12px 20px', borderRadius: '12px', border: 'none',
              background: 'rgba(239,68,68,0.08)', color: '#EF4444',
              fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
              marginLeft: 'auto',
            }}
          >
            <Trash2 size={14} strokeWidth={2} />
            Profil löschen
          </button>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Kleine UI-Bausteine ────────────────────────────────────────────────────────

// Eingereichte Änderungen eines veröffentlichten Profils: ansehen, übernehmen oder verwerfen
function PendingChangesBox({ profile }) {
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const fields = changedPendingFields(profile);
  const at = profile.pending_submitted_at;
  async function act(action) {
    if (action === 'reject' && !confirm('Eingereichte Änderungen wirklich verwerfen? Der Creator müsste sie neu eintragen.')) return;
    setBusy(action); setErr('');
    try {
      const res = await fetch(`/api/creator-profiles/${profile.id}/pending`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? 'Fehler.');
      window.location.reload();
    } catch (e) { setErr(e.message); setBusy(''); }
  }
  const btn = { minHeight: '40px', padding: '0 16px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' };
  return (
    <div style={{ background: '#FFFBEB', border: '1.5px solid #FCD34D', borderRadius: '14px', padding: '16px 18px', marginBottom: '20px', display: 'grid', gap: '10px' }}>
      <div>
        <p style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#92400E' }}>
          {at ? 'Der Creator hat Änderungen zur Prüfung eingereicht' : 'Der Creator arbeitet an Änderungen (noch nicht eingereicht)'}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#78350F', lineHeight: 1.55 }}>
          {at && <>Eingereicht am {new Date(at).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}. </>}
          Das Live-Profil bleibt unverändert, bis du übernimmst.
          {fields.length > 0 ? <> Geändert: <strong>{fields.map(f => PENDING_FIELD_LABELS[f]).join(', ')}</strong>.</> : ' Inhaltlich ist nichts anders als live.'}
        </p>
      </div>
      {fields.length > 0 && (
        <div style={{ display: 'grid', gap: '8px' }}>
          {fields.map(f => <PendingFieldDiff key={f} field={f} label={PENDING_FIELD_LABELS[f]} before={profile[f]} after={profile.pending_changes[f]} />)}
        </div>
      )}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <a href={`/admin/vorschau/creator/${profile.id}?aenderungen=1`} target="_blank" rel="noopener noreferrer" style={{ ...btn, background: '#fff', border: '1.5px solid #E2E8F0', color: '#0F172A' }}>Vorschau mit Änderungen ↗</a>
        <button type="button" disabled={!!busy} onClick={() => act('approve')} style={{ ...btn, border: 'none', background: '#059669', color: '#fff' }}>{busy === 'approve' ? 'Übernehme…' : 'Änderungen übernehmen'}</button>
        <button type="button" disabled={!!busy} onClick={() => act('reject')} style={{ ...btn, background: '#fff', border: '1.5px solid #FCA5A5', color: '#B91C1C' }}>{busy === 'reject' ? 'Verwerfe…' : 'Verwerfen'}</button>
      </div>
      {err && <p role="alert" style={{ margin: 0, fontSize: '13px', color: '#B91C1C' }}>{err}</p>}
      <p style={{ margin: 0, fontSize: '12px', color: '#92400E' }}>Hinweis: Speicherst du unten das Formular, gilt das für das Live-Profil – die eingereichten Änderungen bleiben davon getrennt.</p>
    </div>
  );
}

// ── Vorher / Neu für ein geändertes Feld ─────────────────────────────────────
const IMAGE_FIELDS = ['profile_image_url', 'hero_image_url'];
function diffLines(v) {
  if (v == null || v === '') return [];
  if (Array.isArray(v)) {
    return v.map(x => {
      if (x && typeof x === 'object') {
        if ('title' in x || 'destination' in x) return [x.title, x.destination && `(${x.destination})`, x.text && `– ${x.text}`, x.url].filter(Boolean).join(' ');
        return Object.values(x).filter(Boolean).join(' · ');
      }
      return String(x);
    }).filter(Boolean);
  }
  if (typeof v === 'object') return Object.entries(v).filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`);
  return [String(v)];
}
const IMG_URL = /^https?:\/\/\S+\.(jpe?g|png|webp|avif|gif)(\?\S*)?$/i;
function PendingFieldDiff({ field, label, before, after }) {
  const isImg = IMAGE_FIELDS.includes(field);
  const old = diffLines(before), neu = diffLines(after);
  const listy = Array.isArray(before) || Array.isArray(after) || (after && typeof after === 'object');
  const removed = listy ? old.filter(x => !neu.includes(x)) : [];
  const added = listy ? neu.filter(x => !old.includes(x)) : [];
  const kept = listy ? neu.filter(x => old.includes(x)) : [];
  const card = { background: '#fff', border: '1px solid #FDE68A', borderRadius: '10px', padding: '10px 12px', minWidth: 0 };
  const chip = (txt, kind) => IMG_URL.test(txt) ? (
    <img key={kind + txt} src={txt} alt="" style={{ width: '72px', height: '52px', objectFit: 'cover', borderRadius: '8px', margin: '0 6px 6px 0', verticalAlign: 'top',
      outline: kind === 'add' ? '2px solid #22C55E' : kind === 'del' ? '2px solid #EF4444' : 'none', opacity: kind === 'del' ? .45 : 1 }} />
  ) : (
    <span key={kind + txt} style={{
      display: 'inline-block', margin: '0 6px 6px 0', padding: '3px 9px', borderRadius: '999px', fontSize: '13px', maxWidth: '100%', overflowWrap: 'anywhere',
      ...(kind === 'add' ? { background: '#DCFCE7', color: '#166534', fontWeight: 600 }
        : kind === 'del' ? { background: '#FEE2E2', color: '#991B1B', textDecoration: 'line-through' }
        : { background: '#F1F5F9', color: '#475569' }),
    }}>{kind === 'add' ? '+ ' : kind === 'del' ? '− ' : ''}{txt}</span>
  );
  const txt = { margin: 0, fontSize: '13px', lineHeight: 1.55, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };
  return (
    <div style={card}>
      <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#92400E', marginBottom: '6px' }}>{label}</div>
      {listy ? (
        <div>
          {added.map(x => chip(x, 'add'))}
          {removed.map(x => chip(x, 'del'))}
          {kept.map(x => chip(x, 'keep'))}
          {!added.length && !removed.length && <p style={{ ...txt, color: '#64748B' }}>Nur die Reihenfolge wurde geändert.</p>}
        </div>
      ) : isImg ? (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {before ? <img src={before} alt="Vorher" style={{ width: '96px', height: '64px', objectFit: 'cover', borderRadius: '8px', opacity: .6, outline: '2px solid #FCA5A5' }} /> : <span style={{ fontSize: '13px', color: '#64748B' }}>Vorher: kein Bild</span>}
          <span aria-hidden="true">→</span>
          {after ? <img src={after} alt="Neu" style={{ width: '96px', height: '64px', objectFit: 'cover', borderRadius: '8px', outline: '2px solid #86EFAC' }} /> : <span style={{ fontSize: '13px', color: '#64748B' }}>Bild entfernt</span>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '8px' }}>
          <div style={{ background: '#FEF2F2', borderRadius: '8px', padding: '8px 10px', minWidth: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#991B1B', marginBottom: '2px' }}>Vorher</div>
            <p style={{ ...txt, color: '#7F1D1D' }}>{old.join('\n') || '—'}</p>
          </div>
          <div style={{ background: '#F0FDF4', borderRadius: '8px', padding: '8px 10px', minWidth: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#166534', marginBottom: '2px' }}>Neu</div>
            <p style={{ ...txt, color: '#14532D' }}>{neu.join('\n') || '—'}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Reisetipps als Formular: der erste Tipp wird im Profil die große Postkarte,
// bis zu vier weitere erscheinen als Notizzettel
const MAX_TIPS = 5;
function TipsEditor({ tips, onChange }) {
  const update = (i, key, val) => onChange(tips.map((t, j) => (j === i ? { ...t, [key]: val } : t)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= tips.length) return;
    const next = [...tips];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const box = { background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: '14px', padding: '16px', display: 'grid', gap: '10px' };
  const small = { border: '1px solid #E2E8F0', background: '#fff', borderRadius: '8px', padding: '6px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', color: '#334155' };
  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: 1.55 }}>
        Der erste Tipp erscheint im Profil als große Postkarte, bis zu {MAX_TIPS - 1} weitere als Notizzettel.
        Passt der Ort zu einer Reiseziel-Seite, verlinkt die Karte automatisch dorthin – mit vorausgefülltem CHECK24-Vergleich, wenn CHECK24 aktiv ist.
      </p>
      {tips.map((t, i) => (
        <div key={i} style={box}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '12px', color: '#475569', textTransform: 'uppercase', letterSpacing: '.06em' }}>{i === 0 ? 'Tipp 1 · Postkarte' : `Tipp ${i + 1} · Notizzettel`}</strong>
            <span style={{ display: 'flex', gap: '6px' }}>
              <button type="button" style={small} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Nach oben">↑</button>
              <button type="button" style={small} onClick={() => move(i, 1)} disabled={i === tips.length - 1} aria-label="Nach unten">↓</button>
              <button type="button" style={{ ...small, color: '#B91C1C' }} onClick={() => onChange(tips.filter((_, j) => j !== i))}>Entfernen</button>
            </span>
          </div>
          <Row>
            <Field label="Titel *"><Input value={t.title} onChange={v => update(i, 'title', v)} placeholder="z. B. Kreta im Mai" /></Field>
            <Field label="Ort"><Input value={t.destination} onChange={v => update(i, 'destination', v)} placeholder="z. B. Kreta oder Mallorca Cala Ratjada" /></Field>
          </Row>
          <Field label="Text"><Textarea value={t.text} onChange={v => update(i, 'text', v)} rows={2} placeholder="Ein bis zwei Sätze, warum sich das lohnt" /></Field>
          <Field label="Eigener Link (optional)"><Input value={t.url} onChange={v => update(i, 'url', v)} placeholder="https://… z. B. eigener Blogartikel" /></Field>
        </div>
      ))}
      {tips.length < MAX_TIPS && (
        <button type="button" onClick={() => onChange([...tips, { title: '', text: '', destination: '', url: '' }])}
          style={{ justifySelf: 'start', minHeight: '44px', padding: '0 16px', borderRadius: '10px', border: '1.5px dashed #94A3B8', background: '#fff', fontWeight: 600, fontSize: '14px', cursor: 'pointer', color: '#0F172A' }}>
          + Tipp hinzufügen
        </button>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', padding: '20px 22px' }}>
      <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 16px' }}>
        {title}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {children}
      </div>
    </div>
  );
}

function Row({ children }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, mono }) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%', padding: '8px 12px',
        borderRadius: '10px', border: '1.5px solid #E2E8F0',
        fontSize: '14px', color: '#0F172A', background: '#F8FAFF',
        outline: 'none', boxSizing: 'border-box',
        fontFamily: mono ? 'monospace' : 'inherit',
      }}
    />
  );
}

function Textarea({ value, onChange, rows = 3, placeholder, mono, maxLength }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      maxLength={maxLength}
      style={{
        width: '100%', padding: '8px 12px',
        borderRadius: '10px', border: '1.5px solid #E2E8F0',
        fontSize: '14px', color: '#0F172A', background: '#F8FAFF',
        outline: 'none', resize: 'vertical', boxSizing: 'border-box',
        fontFamily: mono ? 'monospace' : 'inherit',
        lineHeight: 1.6,
      }}
    />
  );
}

const selectStyle = {
  width: '100%', padding: '8px 12px',
  borderRadius: '10px', border: '1.5px solid #E2E8F0',
  fontSize: '14px', color: '#0F172A', background: '#F8FAFF',
  outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  cursor: 'pointer',
};
