import { notFound } from 'next/navigation';
import { cdnDeep } from '@/lib/image-cdn';
import { splitBioLead } from '@/lib/creator-bio';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { createServerClient } from '@/lib/supabase/server';
import { ogImagesFrom } from '@/lib/seo/og';
import { getDestinationImage } from '@/data/destinationImages';
import CreatorVideos from '@/components/creator/CreatorVideos';
import CreatorGallery from '@/components/creator/CreatorGallery';
import CreatorPostsGrid from '@/components/creator/CreatorPostsGrid';
import ErlebtSiegel from '@/components/creator/ErlebtSiegel';
import { galleryItems } from '@/lib/creator-gallery';
import { withPendingChanges } from '@/lib/creator-pending';
import { check24RegionIdFrom, check24PackageUrl, check24RegionIdsForText } from '@/lib/check24-region';
import { coordsFor } from '@/lib/place-coords';
import CreatorTravelMap from '@/components/creator/CreatorTravelMap';
import { visitedShort, normalizeExperience } from '@/lib/creator-experience';
import { partnerHref } from '@/components/partner/PartnerOfferCard';
import { getEarningProviders } from '@/repositories/affiliate-settings';
import { loadPublishedVideos, videoJsonLd } from '@/lib/creator-videos-server';
import { loadPublishedQuestions, questionsJsonLd } from '@/lib/creator-questions-server';
import ShareButton from '@/components/share/ShareButton';
import CreatorQuestions from '@/components/creator/CreatorQuestions';
import CreatorStyleCard from '@/components/creator/CreatorStyleCard';
import CreatorPackingList from '@/components/creator/CreatorPackingList';
import { creatorStyle } from '@/lib/creator-style';
import { normalizeTravelProfile, normalizePackingList, hasTravelProfile } from '@/lib/creator-extras';
import { listActiveLuggageProducts } from '@/repositories/luggage-products';
import { MessageCircleQuestion, Sparkles, BadgeCheck, Compass, MapPin, Heart, BookOpen, Route, Lightbulb, ArrowRight, Info, Globe, Quote, ArrowUpRight, Clock, Gift } from 'lucide-react';

function jsonLd(profile) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: profile.display_name,
    url: `/creator/${profile.slug}`,
    description: profile.short_bio || profile.bio || undefined,
    mainEntity: {
      '@type': 'Person',
      name: profile.display_name,
      url: profile.website_url || undefined,
      description: profile.short_bio || profile.bio || undefined,
    },
  };
  const sameAs = Object.values(profile.social_links ?? {}).filter(Boolean);
  if (sameAs.length) ld.mainEntity.sameAs = sameAs;
  return JSON.stringify(ld);
}

const SOCIAL = {
  instagram: { label: 'Instagram', path: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".9" fill="currentColor" /></> },
  tiktok:    { label: 'TikTok', path: <><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.5 2.5 4.5 5 4.5" /></> },
  youtube:   { label: 'YouTube', path: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></> },
  facebook:  { label: 'Facebook', path: <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" /> },
  twitter:   { label: 'X', path: <path d="m4 4 16 16M20 4 4 20" /> },
  pinterest: { label: 'Pinterest', path: <><circle cx="12" cy="12" r="9" /><path d="m11 8-3 13M9.5 14.5c3.5 1.5 7-1 7-4.5A4.5 4.5 0 0 0 8 9.5" /></> },
};

function SocialIcon({ platform }) {
  const p = SOCIAL[platform];
  if (!p) return <Globe size={20} aria-hidden="true" />;
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p.path}</svg>;
}

const CONTENT_TYPE_META = {
  guide: { label: 'Guide', icon: BookOpen,  bg: '#E0F2FE', fg: '#0369A1', href: 'reiseguides' },
  tip:   { label: 'Tipp',  icon: Lightbulb, bg: '#FFEDD5', fg: '#9A3412', href: 'reisetipps' },
  route: { label: 'Route', icon: Route,     bg: '#D1FAE5', fg: '#047857', href: 'reiserouten' },
};

const STATUS_LABEL = { draft: 'Entwurf', submitted: 'Eingereicht', published: 'Veröffentlicht', archived: 'Archiviert' };

// Platzhalter für leere Bereiche – nur in der Vorschau des Creators
function Placeholder({ title, text, href }) {
  return (
    <section className="cp-wrap cp-section">
      <div className="cp-ph">
        <span className="cp-ph-title">{title}</span>
        <span className="cp-ph-text">{text}</span>
        {href && <a href={href} className="cp-ph-link">Jetzt ergänzen</a>}
      </div>
    </section>
  );
}

function PreviewBar({ profile, withPending, creatorToken = null }) {
  return (
    <div className="cp-preview" role="status">
      <style>{`
        .cp-preview{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:1000;max-width:1100px;margin:0 auto;border-radius:16px;background:rgba(15,23,42,.94);backdrop-filter:blur(8px);color:#fff;padding:10px 12px 10px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;font:500 14px/1.4 var(--font-body,Inter),sans-serif;box-shadow:0 12px 32px rgba(15,23,42,.35)}
        .cp-main{padding-bottom:96px}
        .cp-preview b{font-family:var(--font-heading,Poppins),sans-serif}
        .cp-preview-st{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:999px;background:#FDE68A;color:#78350F;font:700 12px/1.5 var(--font-heading,Poppins),sans-serif}
        .cp-preview-actions{display:flex;gap:8px;flex-wrap:wrap}
        .cp-preview a{display:inline-flex;align-items:center;min-height:38px;padding:0 14px;border-radius:10px;background:rgba(255,255,255,.12);color:#fff;text-decoration:none;font:600 13.5px/1 var(--font-heading,Poppins),sans-serif}
        .cp-preview a:hover{background:rgba(255,255,255,.2)}
        @media (max-width:560px){.cp-preview{font-size:13px;padding:12px}.cp-main{padding-bottom:140px}.cp-preview-actions{width:100%}.cp-preview a{flex:1;justify-content:center}}
      `}</style>
      {creatorToken ? (
        <>
          <span>
            <b>Vorschau</b> – so sehen Besucher dein Profil{profile.status === 'published' ? ' nach der Prüfung deiner Änderungen' : ''}. Nicht öffentlich.
          </span>
          <span className="cp-preview-actions">
            <a href={`/creator-onboarding/${creatorToken}`}>← Zurück zum Bearbeiten</a>
          </span>
        </>
      ) : (
        <>
          <span>
            <b>Vorschau</b> – {withPending ? 'so sieht die Seite mit den eingereichten Änderungen aus' : 'so sieht die Seite nach der Freigabe aus'}
            <span className="cp-preview-st">{STATUS_LABEL[profile.status] ?? profile.status}</span>
          </span>
          <span className="cp-preview-actions">
            <a href={`/admin/creator-profiles/${profile.id}`}>Bearbeiten</a>
            <a href="/admin/creator-profiles">Zurück zur Liste</a>
          </span>
        </>
      )}
    </div>
  );
}

// Aktionen auf einer Tipp-Karte: Reiseziel, vorausgefüllter CHECK24-Vergleich (Anzeige), eigener Link
function TipActions({ links, variant }) {
  const { dest, destHref, offerHref, ownUrl } = links;
  if (!destHref && !offerHref && !ownUrl) return null;
  return (
    <div className={`cp-tip-actions is-${variant}`}>
      {destHref && <span className="cp-tip-go" aria-hidden="true">{dest.name} ansehen<ArrowRight size={16} /></span>}
      {offerHref && (
        <a href={offerHref} rel="sponsored nofollow" className="cp-tip-offer">
          Angebote für {dest.name} vergleichen<ArrowUpRight size={15} aria-hidden="true" /><span className="cp-tip-ad">Anzeige</span>
        </a>
      )}
      {ownUrl && (
        <a href={ownUrl} target="_blank" rel="nofollow sponsored noopener noreferrer" className="cp-tip-offer">Mehr erfahren<ArrowUpRight size={15} aria-hidden="true" /></a>
      )}
    </div>
  );
}

const norm = v => String(v ?? '').trim().toLowerCase();
const FALLBACK_HERO = '/images/regionen/alpen-1.jpg';

/**
 * Komplette Creator-Seite. Öffentlich nur veröffentlichte Profile (slug);
 * mit previewId (nur Admin-Vorschau) auch Entwürfe und eingereichte Profile.
 */
export default async function CreatorProfileScreen({ slug = null, previewId = null, withPending = false, creatorToken = null }) {
  const preview = Boolean(previewId);

  let profile = null;
  let publishedContent = [];
  let destRows = [];
  let videos = [];
  let earning = [];
  let questions = [];
  let luggage = [];
  try {
    const supabase = createServerClient();
    const { data: raw } = await supabase
      .from('creator_profiles')
      .select('*')
      .match(preview ? { id: previewId } : { slug, status: 'published' })
      .maybeSingle();
    // Admin-Vorschau mit eingereichten, noch nicht übernommenen Änderungen
    const data = preview && withPending && raw ? withPendingChanges(raw) : raw;
    // Bilder über den Bild-Proxy (verkleinert, im CDN zwischengespeichert)
    profile = data ? cdnDeep(data) : data;

    if (data) {
      const names = (data.destinations ?? []).filter(Boolean);
      const hasTips = Array.isArray(data.featured_tips) && data.featured_tips.length > 0;
      const [contentRes, destRes, videoRows, earningList, questionRows] = await Promise.all([
        supabase
          .from('creator_submissions')
          .select('*')
          .eq('creator_profile_id', data.id)
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .limit(200),
        // Reiseziele immer laden: für Lieblingsziele, Tipps und die Reisekarte
        supabase.from('destinations').select('slug, name, country, hero_image, check24_url').eq('status', 'published'),
        loadPublishedVideos({ profileId: data.id, limit: 30 }),
        getEarningProviders(),
        loadPublishedQuestions({ profileId: data.id, limit: 40 }),
      ]);
      // Packliste: Produkte aus „Koffer & Gepäck“ nur laden, wenn der Creator welche gewählt hat
      if (normalizePackingList(data.packing_list).length) luggage = await listActiveLuggageProducts().catch(() => []);
      earning = earningList ?? [];
      questions = questionRows ?? [];
      videos = videoRows;
      publishedContent = (contentRes.data ?? []).map(r => cdnDeep(r, 1280));
      destRows = (destRes.data ?? []).map(r => cdnDeep(r, 1280));
    }
  } catch {}

  if (!profile) notFound();

  const first = (profile.display_name || '').split(' ')[0] || profile.display_name;
  const tips  = Array.isArray(profile.featured_tips) ? profile.featured_tips.filter(t => t && (t.title || t.text)) : [];
  const imgs  = Array.isArray(profile.gallery_images) ? profile.gallery_images.filter(Boolean) : [];
  const socialEntries = Object.entries(profile.social_links ?? {}).filter(([, v]) => v);

  // Links auf ApeAround tragen den Code des Creators – so zählen Buchungen für ihn
  const ref = profile.partner_enabled && profile.ref_code ? profile.ref_code : null;
  const withRef = href => {
    if (!ref || !href?.startsWith('/')) return href;
    return `${href}${href.includes('?') ? '&' : '?'}ref=${encodeURIComponent(ref)}`;
  };

  // Hauptknopf immer: „Reise im Stil von … planen“ (Reiseplaner mit dem Reisestil des Creators)
  const plannerUrl = profile.slug ? `/creator/${profile.slug}/reiseplaner` : '/finder';
  const plannerLabel = `Reise im Stil von ${first} planen`;
  // Eigener Knopf des Creators (Call-to-Action im Profil-Formular) – zusätzlich daneben
  const ownCtaUrl = profile.cta_url && !/^\/finder(\/|\?|#|$)/.test(profile.cta_url) ? withRef(profile.cta_url) : null;
  const ownCtaLabel = ownCtaUrl ? (profile.cta_label || `Mehr von ${first}`) : null;
  const ownCtaExternal = Boolean(ownCtaUrl && !ownCtaUrl.startsWith('/'));
  const ctaHeading = `Plan deine Reise im Stil von ${first}`;
  const ctaText = 'Beantworte ein paar Fragen und bekomm Reiseziele, die zu dir passen – dazu die Tipps von ' + first + '.';

  // Lieblingsziele mit Reiseziel-Seite und Bild
  // Ohne eigene Reiseziel-Seite: passendes Regionsbild nach Name (Nordsee → Strand …),
  // und keine zwei Kacheln mit demselben Bild
  const usedImages = new Set();
  const favourites = (profile.destinations ?? []).filter(Boolean).slice(0, 8).map(name => {
    const row = destRows.find(d => norm(d.name) === norm(name) || norm(d.slug) === norm(name));
    const image = row?.hero_image
      || getDestinationImage(name, null, row?.country ?? null, { avoid: usedImages, catalogId: norm(name).replace(/\s+/g, '-') })
      || '/images/regionen/natur-1.jpg';
    usedImages.add(image);
    return {
      name: row?.name ?? name,
      country: row?.country ?? null,
      href: withRef(row ? `/reiseziele/${row.slug}` : '/finder'),
      image,
    };
  });

  const heroImage = profile.hero_image_url || FALLBACK_HERO;
  // Tipps verlinken: passende Reiseziel-Seite (Ort, sonst erstes Wort) und, wenn
  // CHECK24 aktiv ist, der vorausgefüllte Pauschalreise-Vergleich für dieses Ziel
  const check24Active = earning.some(k => String(k).startsWith('check24'));
  const findDest = raw => {
    const t = norm(raw);
    if (!t) return null;
    const words = t.split(/[\s,·/–-]+/).filter(Boolean);
    return destRows.find(d => norm(d.name) === t || norm(d.slug) === t)
      ?? destRows.find(d => d.name && new RegExp(`(^|[^\\p{L}])${norm(d.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'u').test(t))
      ?? destRows.find(d => words.includes(norm(d.name)))
      ?? null;
  };
  const tipLinks = tip => {
    const d = findDest(tip.destination) ?? findDest(tip.title);
    const regionId = d && check24Active ? check24RegionIdFrom(d.check24_url) : null;
    return {
      dest: d,
      destHref: d ? withRef(`/reiseziele/${d.slug}`) : null,
      offerHref: regionId ? partnerHref('package', d.name, check24PackageUrl(regionId), ref) : null,
      ownUrl: tip.url || null,
    };
  };
  const linkedTips = tips.map(t => ({ ...t, links: tipLinks(t) }));
  const [highlight, ...moreTips] = linkedTips;

  // Bio: erster Satz als Aufmacher, der Rest als Fließtext
  const bio = String(profile.bio ?? '').trim();
  const { lead: bioLead, rest: bioRest } = splitBioLead(bio);
  const styleTags = [...(profile.travel_styles ?? []), ...(profile.topics ?? [])].filter(Boolean);
  // Reisestil-Steckbrief: Stimmungen aus Profil und Beiträgen + eigene Angaben
  const style = creatorStyle(profile, publishedContent);
  const travel = normalizeTravelProfile(profile.travel_profile);
  const showStyleCard = style.scores.length > 0 || hasTravelProfile(travel);
  // Packliste: nur Produkte, die es noch gibt (inaktive fallen weg)
  const packing = normalizePackingList(profile.packing_list)
    .map(it => ({ product: luggage.find(p => p.id === it.product_id), note: it.note ?? '' }))
    .filter(it => it.product);

  // Kennzahlen im Profilkopf – nur, was es wirklich gibt
  const since = profile.published_at || profile.created_at;
  const stats = [
    publishedContent.length > 0 && { value: publishedContent.length, label: publishedContent.length === 1 ? 'Beitrag' : 'Beiträge' },
    favourites.length > 0 && { value: favourites.length, label: 'Lieblingsziele' },
    videos.length > 0 && { value: videos.length, label: videos.length === 1 ? 'Video' : 'Videos' },
    since && { value: new Date(since).getFullYear(), label: 'Creator seit' },
  ].filter(Boolean);

  // Kurzinfo in der Kennzahlen-Leiste (Desktop): Länder der Lieblingsziele + Reisestil
  const dockCountries = [...new Set(favourites.map(f => f.country).filter(Boolean))].slice(0, 4);
  const dockMoods = style.scores.length > 0 ? (style.labels ?? []).slice(0, 3) : [];
  // Abschluss: bis zu drei Lieblingsziele als Bildkarten
  const outroPics = favourites.filter(f => f.image).slice(0, 3);

  const [featuredPost, ...otherPosts] = publishedContent;
  // Platzhalter für leere Bereiche nur in der Vorschau des Creators (nie öffentlich)
  const showPh = preview && Boolean(creatorToken);
  const editHref = creatorToken ? `/creator-onboarding/${creatorToken}` : null;
  const postHref = item => withRef(`/${(CONTENT_TYPE_META[item.type] ?? CONTENT_TYPE_META.guide).href}/${item.slug}`);
  const readTime = item => {
    const words = item.content ? String(item.content).split(/\s+/).length : 0;
    return words > 150 ? `${Math.max(1, Math.round(words / 200))} Min. Lesezeit` : '';
  };

  // „Neu“: in den letzten 14 Tagen veröffentlicht
  const NEW_DAYS = 14;
  const ageDays = d => (d ? Math.floor((Date.now() - new Date(d).getTime()) / 864e5) : Infinity);
  const isNew = d => { const a = ageDays(d); return a >= 0 && a < NEW_DAYS; };
  const agoText = d => { const a = ageDays(d); return a <= 0 ? 'heute' : a === 1 ? 'gestern' : `vor ${a} Tagen`; };
  // Hinweis oben im Profil: das Neueste (Beitrag oder Video), wenn es frisch ist
  const latestPost = publishedContent[0] ?? null;
  const latestVideo = videos.find(v => v.published_at) ?? null;
  const newest = [
    latestPost && isNew(latestPost.published_at) && { kind: 'post', at: latestPost.published_at, title: latestPost.title, label: (CONTENT_TYPE_META[latestPost.type] ?? CONTENT_TYPE_META.guide).label, href: postHref(latestPost) },
    latestVideo && isNew(latestVideo.published_at) && { kind: 'video', at: latestVideo.published_at, title: latestVideo.title, label: 'Video', href: '#videos' },
  ].filter(Boolean).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] ?? null;
  const gridPosts = publishedContent.map(item => {
    const m = CONTENT_TYPE_META[item.type] ?? CONTENT_TYPE_META.guide;
    return {
      id: item.id, type: item.type, title: item.title, excerpt: item.excerpt ?? '',
      img: Array.isArray(item.images) ? item.images[0] ?? null : null,
      href: postHref(item), meta: item.destination || readTime(item),
      isNew: isNew(item.published_at), typeLabel: m.label, typeBg: m.bg, typeFg: m.fg,
      experience: item.experience ?? null,
    };
  });

  // ── Reisekarte: Orte aus Beiträgen, Videos und Lieblingszielen ─────────────
  const c24Dests = destRows.map(d => ({ name: d.name, check24RegionId: check24RegionIdFrom(d.check24_url) }));
  const mapPlaces = (() => {
    const groups = new Map();
    const add = (name, country, item) => {
      if (!name) return;
      const ll = coordsFor(name, country);
      if (!ll) return;
      const key = `${ll[0].toFixed(1)},${ll[1].toFixed(1)}`;
      if (!groups.has(key)) {
        const row = findDest(name);
        const regionId = check24Active
          ? (row ? check24RegionIdFrom(row.check24_url) : null) ?? check24RegionIdsForText(name, c24Dests)
          : null;
        groups.set(key, {
          key, name: row?.name ?? String(name).split(',')[0].trim(), lat: ll[0], lng: ll[1], items: [],
          destHref: row ? withRef(`/reiseziele/${row.slug}`) : null,
          offerHref: regionId ? partnerHref('package', row?.name ?? name, check24PackageUrl(regionId), ref) : null,
        });
      }
      groups.get(key).items.push(item);
    };
    for (const post of publishedContent) {
      const m = CONTENT_TYPE_META[post.type] ?? CONTENT_TYPE_META.guide;
      const exp = normalizeExperience(post.experience);
      add(post.destination || post.country, post.country, {
        kind: post.type, label: m.label, title: post.title, href: postHref(post),
        img: Array.isArray(post.images) ? post.images[0] ?? null : null,
        meta: exp?.visited ? `Erlebt ${visitedShort(exp.visited)}` : '',
      });
    }
    for (const v of videos) {
      const row = v.destination_slug ? destRows.find(d => d.slug === v.destination_slug) : null;
      add(row?.name ?? v.destination_slug, row?.country, { kind: 'video', label: 'Video', title: v.title, href: '#videos', img: v.cover_image_url ?? null, meta: '' });
    }
    for (const f of favourites) add(f.name, f.country, { kind: 'fav', label: 'Lieblingsziel', title: f.name, href: f.href, img: f.image, meta: '' });
    // Orte mit Beiträgen zuerst, dann nach Anzahl
    return [...groups.values()].sort((a, b) =>
      Number(b.items.some(i => i.kind !== 'fav')) - Number(a.items.some(i => i.kind !== 'fav')) || b.items.length - a.items.length);
  })();

  // Der Reiseplaner gibt es erst für veröffentlichte Profile – in der Vorschau nur andeuten
  const plannerReady = profile.status === 'published';
  const CtaButton = ({ className = 'cp-cta', ownClass = 'cp-cta-own' }) => (
    <div className="cp-cta-group">
      {plannerReady
        ? <Link href={plannerUrl} className={className}><Compass size={20} aria-hidden="true" />{plannerLabel}</Link>
        : <span className={`${className} is-locked`} title="Der Reiseplaner ist nach der Freigabe des Profils verfügbar."><Compass size={20} aria-hidden="true" />{plannerLabel}</span>}
      {!plannerReady && <span className="cp-cta-lockhint">Wird nach der Freigabe freigeschaltet</span>}
      {ownCtaUrl && (ownCtaExternal
        ? <a href={ownCtaUrl} target="_blank" rel="noopener noreferrer" className={ownClass}>{ownCtaLabel}<ArrowUpRight size={18} aria-hidden="true" /></a>
        : <Link href={ownCtaUrl} className={ownClass}>{ownCtaLabel}<ArrowRight size={18} aria-hidden="true" /></Link>)}
    </div>
  );

  return (
    <>
      {!preview && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLd(profile) }}
          />
          {questionsJsonLd(questions, { name: `Fragen an ${profile.display_name}` }) && (
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(questionsJsonLd(questions, { name: `Fragen an ${profile.display_name}` })).replace(/</g, '\\u003c') }} />
          )}
          {videoJsonLd(videos).map((ld, i) => (
            <script key={`v${i}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
          ))}
        </>
      )}
      {preview && <PreviewBar profile={profile} withPending={withPending} creatorToken={creatorToken} />}
      <Header />
      <style>{CSS}</style>

      <main className="cp-main">

        {/* ── Hero ───────────────────────────────────────────────────── */}
        <section className="cp-hero" aria-label={`Profil von ${profile.display_name}`}>
          <div className="cp-hero-media">
            <img src={heroImage} alt={`Titelbild von ${profile.display_name}`} className="cp-hero-img" fetchPriority="high" />
            <div className="cp-hero-shade" />
          </div>
          <div className="cp-wrap cp-hero-inner">
            <div className="cp-avatar-ring">
              {profile.profile_image_url ? (
                <img src={profile.profile_image_url} alt={profile.display_name} className="cp-avatar" />
              ) : (
                <div className="cp-avatar cp-avatar-empty" aria-hidden="true">{first.slice(0, 1).toUpperCase()}</div>
              )}
              <span className="cp-verified" title="Verifizierter ApeAround Creator"><BadgeCheck size={22} aria-hidden="true" /></span>
            </div>
            <div className="cp-id-text">
              <span className="cp-kicker">ApeAround Creator</span>
              <h1 className="cp-name">{profile.display_name}</h1>
              {profile.short_bio && <p className="cp-short">{profile.short_bio}</p>}
              {(socialEntries.length > 0 || profile.website_url || profile.slug) && (
                <div className="cp-socials">
                  {socialEntries.map(([platform, url]) => (
                    <a key={platform} href={String(url)} target="_blank" rel="noopener noreferrer me" aria-label={SOCIAL[platform]?.label ?? platform} className="cp-social">
                      <SocialIcon platform={platform} />
                    </a>
                  ))}
                  {profile.website_url && (
                    <a href={profile.website_url} target="_blank" rel="noopener noreferrer me" aria-label="Website" className="cp-social"><Globe size={20} aria-hidden="true" /></a>
                  )}
                  {profile.slug && profile.status === 'published' && (
                    <ShareButton
                      variant="bare"
                      className="cp-social cp-share"
                      label={`Profil von ${profile.display_name} teilen`}
                      heading="Profil teilen"
                      url={`/creator/${profile.slug}`}
                      title={`${profile.display_name} auf ApeAround`}
                      text={`Reisetipps von ${profile.display_name}`}
                    />
                  )}
                  {profile.slug && (
                    <a href="#fragen" className="cp-social cp-ask-chip"><MessageCircleQuestion size={19} aria-hidden="true" />Frag {first}</a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Kennzahlen + Reisefinder ───────────────────────────────── */}
        <div className="cp-wrap cp-dock-wrap">
          <section className="cp-dock" aria-label={ctaHeading}>
            {stats.length > 0 && (
              <dl className="cp-stats">
                {stats.map(st => (
                  <div key={st.label} className="cp-stat"><dt>{st.label}</dt><dd>{st.value}</dd></div>
                ))}
              </dl>
            )}
            <div className={`cp-dock-cta${ownCtaUrl ? ' has-own' : ''}`}>
              <div className="cp-dock-text">
                {dockCountries.length > 0 || dockMoods.length > 0 ? (
                  <div className="cp-dock-info">
                    {dockCountries.length > 0 && (
                      <div className="cp-dock-row">
                        <span className="cp-dock-lab"><MapPin size={15} aria-hidden="true" />Unterwegs in</span>
                        <span className="cp-dock-chips">{dockCountries.map(c => <span key={c} className="cp-dock-chip">{c}</span>)}</span>
                      </div>
                    )}
                    {dockMoods.length > 0 && (
                      <div className="cp-dock-row">
                        <span className="cp-dock-lab"><Compass size={15} aria-hidden="true" />Reisestil</span>
                        <span className="cp-dock-chips">{dockMoods.map(m => <span key={m} className="cp-dock-chip is-mood">{m}</span>)}</span>
                      </div>
                    )}
                  </div>
                ) : <h2 className="cp-h3">{ctaHeading}</h2>}
              </div>
              <CtaButton />
            </div>
          </section>
        </div>

        {/* ── Neu veröffentlicht ─────────────────────────────────────── */}
        {newest && (
          <div className="cp-wrap cp-newwrap">
            <Link href={newest.href} className="cp-new">
              <span className="cp-new-badge"><Sparkles size={14} aria-hidden="true" />Neu</span>
              <span className="cp-new-text">
                <span className="cp-new-kicker">{newest.label} · {agoText(newest.at)} veröffentlicht</span>
                <span className="cp-new-title">{newest.title}</span>
              </span>
              <span className="cp-new-go">{newest.kind === 'video' ? 'Ansehen' : 'Lesen'}<ArrowRight size={16} aria-hidden="true" /></span>
            </Link>
          </div>
        )}

        {/* ── Über ───────────────────────────────────────────────────── */}
        {(bio || styleTags.length > 0 || showStyleCard) && (
          <section className="cp-wrap cp-section cp-about">
            <div className="cp-about-main">
              <span className="cp-eyebrow">Über {first}</span>
              {bioLead && <p className="cp-lead">{bioLead}</p>}
              {bioRest && <p className="cp-bio">{bioRest}</p>}
            </div>
            {showStyleCard ? (
              <CreatorStyleCard firstName={first} moods={style.moods} scores={style.scores} travel={travel} tags={styleTags} />
            ) : styleTags.length > 0 && (
              <aside className="cp-about-side">
                <span className="cp-side-label">So reist {first}</span>
                <div className="cp-tags">{styleTags.map(t => <span key={t} className="cp-tag">{t}</span>)}</div>
              </aside>
            )}
          </section>
        )}

        {showPh && !hasTravelProfile(travel) && <Placeholder title="Reisestil-Steckbrief" text="Hier zeigen Balken und Angaben, wie du reist (Budget, Tempo, mit wem). Besucher sehen, wie gut du zu ihnen passt." href={editHref} />}

        {showPh && !bio && <Placeholder title="Über dich" text="Hier erscheint deine ausführliche Bio. Der erste Satz wird groß als Überschrift gezeigt." href={editHref} />}

        {/* ── Lieblingsziele (Bento) ─────────────────────────────────── */}
        {favourites.length > 0 && (
          <section className="cp-wrap cp-section">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Lieblingsziele</span>
              <h2 className="cp-h2">Hier zieht es {first} immer wieder hin</h2>
            </div>
            <div className={`cp-bento n${Math.min(favourites.length, 5)}`}>
              {favourites.slice(0, 5).map((f, i) => (
                <Link key={f.name} href={f.href} className={`cp-bento-tile${i === 0 ? ' is-big' : ''}`}>
                  <img src={f.image} alt={f.name || ''} loading="lazy" />
                  <span className="cp-bento-shade" />
                  <span className="cp-bento-heart"><Heart size={15} aria-hidden="true" /></span>
                  <span className="cp-bento-body">
                    {f.country && <span className="cp-bento-country"><MapPin size={13} aria-hidden="true" />{f.country}</span>}
                    <span className="cp-bento-name">{f.name}</span>
                  </span>
                  <span className="cp-bento-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── Reisekarte ──────────────────────────────────────────────── */}
        {mapPlaces.length >= 2 && (
          <section className="cp-wrap cp-section" id="reisekarte">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Reisekarte · {mapPlaces.length} Orte</span>
              <h2 className="cp-h2">Hier war {first} schon unterwegs</h2>
            </div>
            <CreatorTravelMap places={mapPlaces} firstName={first} />
          </section>
        )}

        {/* ── Inhalte ────────────────────────────────────────────────── */}
        {featuredPost && (
          <section className="cp-wrap cp-section" id="beitraege">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Guides, Routen &amp; Tipps{publishedContent.length > 1 ? ` · ${publishedContent.length} Beiträge` : ''}</span>
              <h2 className="cp-h2">Von {first} geschrieben</h2>
            </div>
            {(() => {
              const m = CONTENT_TYPE_META[featuredPost.type] ?? CONTENT_TYPE_META.guide;
              const Icon = m.icon;
              const img = Array.isArray(featuredPost.images) ? featuredPost.images[0] : null;
              return (
                <Link href={postHref(featuredPost)} className={`cp-feature${img ? '' : ' no-img'}`}>
                  {img && <div className="cp-feature-img"><img src={img} alt={featuredPost.title || ''} loading="lazy" /></div>}
                  <div className="cp-feature-body">
                    <span className="cpf-chips">
                      <span className="cp-type" style={{ background: m.bg, color: m.fg }}><Icon size={15} aria-hidden="true" />{m.label}</span>
                      {isNew(featuredPost.published_at) && <span className="cpf-new">Neu</span>}
                    </span>
                    <span className="cp-feature-title">{featuredPost.title}</span>
                    <ErlebtSiegel experience={featuredPost.experience} variant="inline" />
                    {featuredPost.excerpt && <span className="cp-feature-ex">{featuredPost.excerpt}</span>}
                    <span className="cp-post-meta">
                      <span>{[featuredPost.destination, readTime(featuredPost)].filter(Boolean).join(' · ')}</span>
                      <span className="cp-more">Weiterlesen<ArrowRight size={16} aria-hidden="true" /></span>
                    </span>
                  </div>
                </Link>
              );
            })()}
            <CreatorPostsGrid posts={gridPosts} featuredId={featuredPost.id} />
          </section>
        )}

        {showPh && favourites.length === 0 && <Placeholder title="Lieblingsziele" text="Hier erscheinen deine Lieblingsziele als Bilderkacheln." href={editHref} />}
        {showPh && !featuredPost && <Placeholder title="Beiträge" text="Hier erscheinen deine Reiseguides, Tipps und Routen, sobald sie veröffentlicht sind." />}

        {/* ── Tipps als Postkarten ───────────────────────────────────── */}
        {highlight && (
          <section className="cp-tipzone" aria-label={`Tipps von ${first}`}>
            <div className="cp-wrap">
              <div className="cp-sechead">
                <span className="cp-eyebrow">Persönliche Tipps</span>
                <h2 className="cp-h2">Was {first} dir empfiehlt</h2>
              </div>
              <div className={`cp-cards${moreTips.length ? '' : ' is-single'}`}>
                <article className={`cp-card cp-card-hero${highlight.links.destHref ? ' is-link' : ''}`}>
                  <span className="cp-stamp" aria-hidden="true"><MapPin size={16} /><span>{highlight.destination ? String(highlight.destination).split(/[\s,·]+/)[0] : 'Tipp'}</span></span>
                  <Quote size={34} aria-hidden="true" className="cp-card-quote" />
                  <span className="cp-card-kicker">{highlight.destination ? `${first}s Tipp · ${highlight.destination}` : `${first}s Empfehlung`}</span>
                  {highlight.title && (
                    <h3 className="cp-card-title">
                      {highlight.links.destHref
                        ? <Link href={highlight.links.destHref} className="cp-stretch">{highlight.title}</Link>
                        : highlight.title}
                    </h3>
                  )}
                  {highlight.text && <p className="cp-card-text">{highlight.text}</p>}
                  <span className="cp-card-sign">– {first}</span>
                  <TipActions links={highlight.links} variant="dark" />
                </article>
                {moreTips.slice(0, 4).map((tip, i) => (
                  <article key={i} className={`cp-card cp-note-card t${i % 3}${tip.links.destHref ? ' is-link' : ''}`}>
                    <span className="cp-tape" aria-hidden="true" />
                    {tip.destination && <span className="cp-note-dest"><MapPin size={13} aria-hidden="true" />{tip.destination}</span>}
                    {tip.title && (
                      <h3 className="cp-note-title">
                        {tip.links.destHref
                          ? <Link href={tip.links.destHref} className="cp-stretch">{tip.title}</Link>
                          : tip.title}
                      </h3>
                    )}
                    {tip.text && <p className="cp-note-text">{tip.text}</p>}
                    <TipActions links={tip.links} variant="light" />
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {showPh && !highlight && <Placeholder title="Persönliche Tipps" text="Hier erscheinen deine Reisetipps als Postkarten – Besucher können direkt zum Reiseziel klicken." href={editHref} />}

        {/* ── Videos ─────────────────────────────────────────────────── */}
        {videos.length > 0 && (
          <section className="cp-wrap cp-section" id="videos">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Videos</span>
              <h2 className="cp-h2">Unterwegs mit {first} – im Video</h2>
            </div>
            <CreatorVideos videos={videos} bleed={20} />
          </section>
        )}

        {/* ── Das packt … ein ─────────────────────────────────────────── */}
        {packing.length > 0 && (
          <section className="cp-wrap cp-section" id="packliste">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Packliste · {packing.length} {packing.length === 1 ? 'Teil' : 'Teile'}</span>
              <h2 className="cp-h2">Das packt {first} ein</h2>
            </div>
            <CreatorPackingList items={packing} firstName={first} />
          </section>
        )}

        {showPh && packing.length === 0 && <Placeholder title="Das packe ich ein" text="Hier erscheint deine persönliche Packliste – Produkte, die du wirklich mitnimmst, mit deiner Begründung." href={editHref} />}

        {/* ── Frag … ─────────────────────────────────────────────────── */}
        {profile.slug && (
          <section className="cp-wrap cp-section" id="fragen">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Frag {first}{questions.length ? ` · ${questions.length} ${questions.length === 1 ? 'Antwort' : 'Antworten'}` : ''}</span>
              <h2 className="cp-h2">{questions.length ? `Deine Fragen, ${first}s Antworten` : `Was möchtest du ${first} fragen?`}</h2>
            </div>
            <CreatorQuestions
              creatorSlug={profile.slug} creatorName={profile.display_name} creatorImage={profile.profile_image_url}
              questions={questions}
              places={favourites.map(f => f.name)}
              examples={[
                favourites[0] && `Was ist dein Geheimtipp für ${favourites[0].name}?`,
                'Wann ist die beste Reisezeit für deine Lieblingsziele?',
                'Welche Reise würdest du als Nächstes empfehlen?',
              ].filter(Boolean)}
            />
          </section>
        )}

        {/* ── Eindrücke ──────────────────────────────────────────────── */}
        {imgs.length > 0 && (
          <section className="cp-wrap cp-section">
            <div className="cp-sechead">
              <span className="cp-eyebrow">Eindrücke</span>
              <h2 className="cp-h2">Durch die Kamera von {first}</h2>
            </div>
            <CreatorGallery items={galleryItems(imgs, profile.gallery_captions).slice(0, 12)} name={first} />
          </section>
        )}

        {showPh && imgs.length === 0 && <Placeholder title="Eindrücke" text="Hier erscheinen deine Fotos als Galerie, jeweils mit Bildtext." href={editHref} />}

        {/* ── Abschluss ──────────────────────────────────────────────── */}
        <section className="cp-wrap cp-section">
          <div className={`cp-outro${outroPics.length ? ' has-pics' : ''}`}>
            <div className="cp-outro-main">
              <div className="cp-outro-id">
                {profile.profile_image_url
                  ? <img src={profile.profile_image_url} alt={`Profilbild von ${profile.display_name}`} className="cp-outro-avatar" />
                  : <span className="cp-outro-avatar cp-avatar-empty" aria-hidden="true">{first.slice(0, 1).toUpperCase()}</span>}
                <div>
                  <span className="cp-outro-kicker">Dein persönlicher Reiseplaner</span>
                  <p className="cp-outro-title">{ctaHeading}</p>
                </div>
              </div>
              <p className="cp-outro-text">{ctaText}</p>
              <ul className="cp-outro-facts">
                <li><Clock size={16} aria-hidden="true" />Nur ein paar Fragen</li>
                <li><Gift size={16} aria-hidden="true" />Kostenlos</li>
                <li><Heart size={16} aria-hidden="true" />Mit Tipps von {first}</li>
              </ul>
              <CtaButton className="cp-cta cp-cta-light" ownClass="cp-cta-own cp-cta-own-light" />
            </div>
            {outroPics.length > 0 && (
              <div className={`cp-outro-pics n${outroPics.length}`} aria-hidden="true">
                {outroPics.map((f, i) => (
                  <figure key={f.name} className={`cp-pol p${i}`}>
                    <img src={f.image} alt={f.name || ''} loading="lazy" />
                    <figcaption>{f.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── Hinweis ────────────────────────────────────────────────── */}
        <section className="cp-wrap cp-note">
          <Info size={18} aria-hidden="true" />
          <span>
            {ref
              ? `Transparenz: Einige Links auf dieser Seite führen zu Partnern. Buchst du darüber, erhalten ApeAround und ${first} eine Provision – für dich entstehen keine Mehrkosten.`
              : 'Transparenz: Einige Links auf dieser Seite führen zu Partnern. Buchst du darüber, erhält ApeAround eine Provision – für dich entstehen keine Mehrkosten.'}
          </span>
        </section>
      </main>
      <Footer />
    </>
  );
}


const CSS = `
.cp-main{background:#F8FAFF;color:#0F172A;padding-top:72px;font-family:var(--font-body,Inter),system-ui,sans-serif;overflow-x:clip}
.cp-main *{box-sizing:border-box}
.cp-wrap{max-width:1200px;margin:0 auto;padding-left:32px;padding-right:32px}

/* Hero */
.cp-hero{position:relative;min-height:clamp(520px,68vh,680px);display:flex;align-items:flex-end;background:#0B1324;color:#fff}
.cp-hero-media{position:absolute;inset:0;overflow:hidden}
.cp-hero-media::after{content:'';position:absolute;left:0;right:0;bottom:0;height:150px;background:linear-gradient(180deg,rgba(248,250,255,0) 0%,rgba(248,250,255,.35) 35%,rgba(248,250,255,.85) 75%,#F8FAFF 100%);pointer-events:none}
.cp-hero-img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(1.02)}
.cp-hero-shade{position:absolute;inset:0;background:radial-gradient(75% 60% at 18% 78%,rgba(11,19,36,.55) 0%,rgba(11,19,36,.28) 50%,rgba(11,19,36,0) 80%),linear-gradient(180deg,rgba(11,19,36,0) 0%,rgba(11,19,36,0) 45%,rgba(11,19,36,.32) 72%,rgba(11,19,36,.18) 88%,rgba(11,19,36,0) 100%)}
.cp-hero-inner{position:relative;width:100%;display:flex;align-items:flex-end;gap:32px;padding-top:140px;padding-bottom:156px}
.cp-avatar-ring{position:relative;flex-shrink:0;padding:5px;border-radius:50%;background:conic-gradient(from 210deg,#F97316,#FBBF24,#38BDF8,#0369A1,#F97316);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.cp-avatar{display:block;width:164px;height:164px;border-radius:50%;border:4px solid #0B1324;object-fit:cover;background:#CBD5E1}
.cp-avatar-empty{display:grid;place-items:center;font-family:var(--font-heading,Poppins),sans-serif;font-size:58px;font-weight:700;color:#0369A1;background:#E0F2FE}
.cp-verified{position:absolute;right:8px;bottom:10px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#0369A1;color:#fff;border:3px solid #0B1324}
.cp-id-text{display:flex;flex-direction:column;gap:12px;min-width:0;max-width:760px}
.cp-kicker{display:inline-flex;align-items:center;gap:10px;font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#FDBA74}
.cp-kicker::before{content:'';width:28px;height:2px;background:currentColor;border-radius:2px}
.cp-name{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(40px,6vw,72px);font-weight:700;letter-spacing:-.03em;line-height:1;color:#fff;overflow-wrap:anywhere;text-shadow:0 2px 4px rgba(0,0,0,.35),0 4px 30px rgba(0,0,0,.45)}
.cp-short{margin:0;font-size:19px;color:#F1F5F9;line-height:1.55;max-width:620px;text-shadow:0 1px 2px rgba(0,0,0,.55),0 2px 18px rgba(0,0,0,.45)}
.cp-kicker{text-shadow:0 1px 2px rgba(0,0,0,.5)}
.cp-socials{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.cp-social.cp-ask-chip{width:auto;flex-shrink:0;white-space:nowrap;padding:0 16px;display:inline-flex;align-items:center;gap:8px;font:700 14px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;background:rgba(14,165,233,.35);border-color:rgba(125,211,252,.6)}
#fragen{scroll-margin-top:90px}
.cp-social{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(11,19,36,.35);border:1px solid rgba(255,255,255,.25);color:#fff;backdrop-filter:blur(8px);transition:background .2s,transform .2s}
.cp-social:hover{background:rgba(255,255,255,.24);transform:translateY(-2px)}
button.cp-social{padding:0;font:inherit;cursor:pointer;display:grid}

/* Dock: Kennzahlen + Reisefinder */
.cp-dock-wrap{position:relative;z-index:2;margin-top:-64px}
.cp-dock{background:#fff;border-radius:24px;box-shadow:0 24px 60px rgba(15,23,42,.12),0 2px 6px rgba(15,23,42,.05);display:grid;grid-template-columns:auto minmax(0,1fr);align-items:stretch;overflow:hidden}
.cp-stats{margin:0;display:flex;align-items:stretch;background:#F8FAFC;border-right:1px solid #E2E8F0}
.cp-stat{padding:26px 30px;display:flex;flex-direction:column-reverse;justify-content:center;gap:4px;min-width:124px}
.cp-stat+.cp-stat{border-left:1px solid #E2E8F0}
.cp-stat dd{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:32px;font-weight:700;letter-spacing:-.02em;line-height:1;color:#0F172A}
.cp-stat dt{font-size:13px;color:#64748B;font-weight:500}
.cp-dock-cta{padding:24px 28px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.cp-dock-text{display:flex;flex-direction:column;gap:4px;min-width:0}
.cp-h3{margin:0;color:#0F172A;font-family:var(--font-heading,Poppins),sans-serif;font-size:20px;font-weight:700;letter-spacing:-.01em}
.cp-muted{margin:0;color:#475569;font-size:15px;line-height:1.55}
.cp-cta{min-height:56px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:0 28px;border-radius:14px;background:#C2410C;color:#fff;text-decoration:none;font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:16.5px;text-align:center;flex-shrink:0;box-shadow:0 10px 24px rgba(194,65,12,.28);transition:background .2s,transform .2s,box-shadow .2s}
.cp-cta-group{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;flex-shrink:1;min-width:0}
/* Mit eigenem Knopf des Creators: Überschrift weglassen, beide Knöpfe nebeneinander */
.cp-dock-cta.has-own .cp-dock-text:not(:has(.cp-dock-info)){display:none}
.cp-dock-cta.has-own{justify-content:space-between}
.cp-dock-info{display:flex;flex-direction:column;gap:14px}
.cp-dock-cta:has(.cp-dock-info){flex-wrap:wrap;align-items:center}
.cp-dock-text:has(.cp-dock-info){flex:1 1 220px}
.cp-dock-cta:has(.cp-dock-info) .cp-cta-group{flex:0 0 auto;flex-direction:column;align-items:stretch}
.cp-dock-cta:has(.cp-dock-info) .cp-cta-lockhint{text-align:center;margin-top:-2px}
.cp-dock-row{display:flex;flex-direction:column;align-items:flex-start;gap:7px}
.cp-dock-lab{display:inline-flex;align-items:center;gap:6px;min-width:118px;color:#64748B;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.cp-dock-lab svg{color:#0369A1}
.cp-dock-chips{display:flex;gap:6px;flex-wrap:wrap}
.cp-dock-chip{padding:6px 12px;border-radius:999px;background:#F1F5F9;border:1px solid #E2E8F0;color:#0F172A;font-size:13.5px;font-weight:600;white-space:nowrap}
.cp-dock-chip.is-mood{background:#FFF7ED;border-color:#FED7AA;color:#9A3412}
.cp-cta-own{min-height:56px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 22px;border-radius:14px;border:2px solid #E2E8F0;background:#fff;color:#0F172A;text-decoration:none;font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:15.5px;text-align:center}
.cp-cta-own:hover{border-color:#0F172A}
.cp-cta-own-light{background:transparent;border-color:rgba(255,255,255,.45);color:#fff}
.cp-cta-own-light:hover{border-color:#fff;color:#fff}
.cp-cta:hover{background:#9A3412;color:#fff;transform:translateY(-1px);box-shadow:0 14px 28px rgba(194,65,12,.34)}

/* Abschnitte */
.cp-section{padding-top:88px}
.cp-ph{border:2px dashed #CBD5E1;border-radius:20px;padding:28px 24px;background:#FFFFFF80;display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.cp-ph-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:18px;font-weight:700;color:#334155}
.cp-ph-text{font-size:15px;line-height:1.6;color:#64748B;max-width:60ch}
.cp-ph-link{margin-top:6px;font-weight:700;font-size:14px;color:#0284C7;text-decoration:none}
.cp-sechead{display:flex;flex-direction:column;gap:8px;margin-bottom:32px}
.cp-eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#0369A1}
.cp-eyebrow::before{content:'';width:22px;height:2px;background:currentColor;border-radius:2px}
.cp-h2{margin:0;color:#0F172A;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(28px,3.4vw,40px);font-weight:700;letter-spacing:-.025em;line-height:1.15}

/* Über */
.cp-about{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:56px;align-items:start}
.cp-about-main{display:flex;flex-direction:column;gap:18px}
.cp-lead{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(24px,2.6vw,32px);font-weight:500;line-height:1.35;letter-spacing:-.02em;color:#0F172A}
.cp-bio{margin:0;font-size:17px;line-height:1.8;color:#475569;white-space:pre-wrap}
.cp-about > .csc{margin-top:34px}
.cp-about-side{background:#fff;border:1px solid #E2E8F0;border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:14px;margin-top:34px}
.cp-side-label{font-size:13px;font-weight:700;color:#64748B;letter-spacing:.04em}
.cp-tags{display:flex;flex-wrap:wrap;gap:8px}
.cp-tag{padding:8px 14px;border-radius:999px;background:#F1F5F9;font-size:14px;font-weight:600;color:#1E293B}

/* Lieblingsziele: Bento */
.cp-bento{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:232px;gap:16px}
.cp-bento-tile{position:relative;display:block;border-radius:22px;overflow:hidden;background:#CBD5E1;color:#fff;text-decoration:none;isolation:isolate}
.cp-bento-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.cp-bento-tile:hover img{transform:scale(1.06)}
.cp-bento-tile.is-big{grid-column:span 2;grid-row:span 2}
.cp-bento.n1 .is-big{grid-column:1/-1}
.cp-bento.n2{grid-template-columns:repeat(2,minmax(0,1fr))}
.cp-bento.n2 .cp-bento-tile{grid-row:span 2}
.cp-bento.n2 .is-big{grid-column:auto}
.cp-bento.n3{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
.cp-bento.n3 .is-big{grid-column:auto}
.cp-bento.n4 .cp-bento-tile:nth-child(4){grid-column:span 2}
.cp-bento-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,19,36,0) 45%,rgba(11,19,36,.78) 100%)}
.cp-bento-heart{position:absolute;top:14px;left:14px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.92);color:#C2410C}
.cp-bento-arrow{position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#0F172A;opacity:0;transform:translateY(-6px);transition:opacity .25s,transform .25s}
.cp-bento-tile:hover .cp-bento-arrow,.cp-bento-tile:focus-visible .cp-bento-arrow{opacity:1;transform:none}
.cp-bento-body{position:absolute;left:20px;right:20px;bottom:18px;display:flex;flex-direction:column;gap:2px}
.cp-bento-country{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:600;color:#E2E8F0}
.cp-bento-name{font-family:var(--font-heading,Poppins),sans-serif;font-size:22px;font-weight:700;letter-spacing:-.01em}
.cp-bento-tile.is-big .cp-bento-name{font-size:clamp(26px,2.6vw,34px)}

/* Beiträge */
.cpf-chips{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cpf-new{padding:6px 10px;border-radius:8px;background:#EA580C;color:#fff;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.cp-newwrap{margin-top:28px}
.cp-new{display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:20px;background:linear-gradient(120deg,#FFF7ED 0%,#FFFFFF 70%);border:1px solid #FDBA74;text-decoration:none;color:inherit;box-shadow:0 10px 30px rgba(234,88,12,.10);transition:box-shadow .25s,transform .25s;animation:cpNewIn .6s cubic-bezier(.2,.7,.2,1) both}
.cp-new:hover{box-shadow:0 16px 36px rgba(234,88,12,.16);transform:translateY(-1px)}
.cp-new-badge{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;background:#EA580C;color:#fff;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.08em;text-transform:uppercase;position:relative}
.cp-new-badge::after{content:'';position:absolute;inset:-4px;border-radius:999px;border:2px solid rgba(234,88,12,.35);animation:cpNewPulse 2.2s ease-out infinite}
.cp-new-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.cp-new-kicker{font-size:12.5px;font-weight:700;color:#C2410C;letter-spacing:.02em}
.cp-new-title{font:700 17px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cp-new-go{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:14.5px;color:#C2410C}
@keyframes cpNewIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes cpNewPulse{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.25)}}
.cp-feature{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);background:#fff;border:1px solid #E2E8F0;border-radius:24px;overflow:hidden;text-decoration:none;color:inherit;transition:box-shadow .25s,transform .25s}
.cp-feature.no-img{grid-template-columns:1fr}
.cp-feature:hover{box-shadow:0 20px 44px rgba(15,23,42,.1);transform:translateY(-2px)}
.cp-feature-img{position:relative;min-height:380px;background:#E2E8F0;overflow:hidden}
.cp-feature-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.cp-feature:hover .cp-feature-img img{transform:scale(1.04)}
.cp-feature-body{padding:40px;display:flex;flex-direction:column;gap:16px;justify-content:center}
.cp-feature-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(24px,2.4vw,30px);font-weight:700;letter-spacing:-.02em;line-height:1.25}
.cp-feature-ex{font-size:16.5px;color:#475569;line-height:1.65}
.cp-posts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:20px}
.cp-posts.is-two{grid-template-columns:repeat(2,minmax(0,1fr))}
.cp-posts.is-one{grid-template-columns:minmax(0,1fr)}
.cp-posts.is-two .cp-post-img,.cp-posts.is-one .cp-post-img{aspect-ratio:2/1}
.cp-post{display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:20px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .25s,box-shadow .25s}
.cp-post:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(15,23,42,.09)}
.cp-post-img{aspect-ratio:16/10;background:#E2E8F0;overflow:hidden}
.cp-post-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.cp-post:hover .cp-post-img img{transform:scale(1.05)}
.cp-post-body{padding:22px;display:flex;flex-direction:column;gap:12px;flex:1}
.cp-type{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;border-radius:8px;padding:6px 10px;font-size:13px;font-weight:700}
.cp-post-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:19px;font-weight:700;line-height:1.35;letter-spacing:-.01em}
.cp-post-ex{font-size:14.5px;color:#475569;line-height:1.6}
.cp-post-meta{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;color:#64748B;padding-top:4px}
.cp-more{display:inline-flex;align-items:center;gap:4px;color:#0369A1;font-weight:700;text-decoration:none;font-size:14px}

/* Tipps als Postkarten */
.cp-tipzone{margin-top:96px;padding:88px 0 104px;background:#F4EFE6;background-image:radial-gradient(rgba(120,90,50,.09) 1px,transparent 1px);background-size:18px 18px;overflow:hidden}
.cp-tipzone .cp-eyebrow{color:#9A3412}
.cp-cards{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:44px 48px;align-items:start;padding:12px 8px 0}
.cp-cards.is-single{grid-template-columns:minmax(0,760px);justify-content:center}
.cp-card{position:relative;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s}
.cp-card-hero{grid-row:span 2;background:linear-gradient(160deg,#13203A 0%,#0B1324 100%);color:#fff;border-radius:22px;padding:48px 44px 40px;transform:rotate(-2.2deg);box-shadow:0 30px 60px rgba(11,19,36,.32);display:flex;flex-direction:column;gap:14px}
.cp-card-hero:hover{transform:rotate(-.6deg) translateY(-4px)}
.cp-card-quote{color:#FB923C;opacity:.9}
.cp-card-kicker{padding-right:110px;font-size:12.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#7DD3FC}
.cp-card-title{margin:0;color:#fff;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(28px,3vw,38px);font-weight:700;letter-spacing:-.02em;line-height:1.15;padding-right:96px}
.cp-card-text{margin:0;font-size:18px;line-height:1.65;color:#CBD5E1}
.cp-card-sign{font-family:'Snell Roundhand','Segoe Script','Brush Script MT','Apple Chancery',cursive;font-style:italic;font-size:30px;color:#FDBA74;margin-top:6px}
.cp-card-btn{align-self:flex-start;min-height:48px;display:inline-flex;align-items:center;gap:8px;padding:0 20px;border-radius:12px;background:#fff;color:#0F172A;text-decoration:none;font-weight:700;font-size:15px;margin-top:6px}
.cp-stretch{color:inherit;text-decoration:none}
.cp-stretch::after{content:'';position:absolute;inset:0;z-index:1;border-radius:inherit}
.cp-stretch:focus-visible{outline:none}
.cp-card.is-link:has(.cp-stretch:focus-visible){outline:3px solid #0EA5E9;outline-offset:4px}
.cp-card.is-link{cursor:pointer}
.cp-tip-actions{position:relative;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin-top:8px;pointer-events:none}
.cp-tip-actions a{pointer-events:auto}
.cp-tip-go{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:15px;border-radius:12px;transition:gap .2s}
.cp-card.is-link:hover .cp-tip-go{gap:10px}
.cp-tip-offer{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:600;text-decoration:none;min-height:40px}
.cp-tip-ad{margin-left:4px;padding:2px 6px;border-radius:5px;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.cp-tip-actions.is-dark .cp-tip-go{min-height:48px;padding:0 20px;background:#fff;color:#0F172A}
.cp-tip-actions.is-dark .cp-tip-offer{color:#FDBA74}
.cp-tip-actions.is-dark .cp-tip-offer:hover{color:#FED7AA}
.cp-tip-actions.is-dark .cp-tip-ad{background:rgba(255,255,255,.12);color:#CBD5E1}
.cp-tip-actions.is-light{margin-top:auto;padding-top:6px}
.cp-tip-actions.is-light .cp-tip-go{color:#0369A1}
.cp-tip-actions.is-light .cp-tip-offer{color:#9A3412}
.cp-tip-actions.is-light .cp-tip-offer:hover{color:#7C2D12}
.cp-tip-actions.is-light .cp-tip-ad{background:#FEF3C7;color:#92400E}
.cp-stamp,.cp-card-quote,.cp-tape{z-index:0}
.cp-stamp{position:absolute;top:28px;right:28px;width:92px;min-height:108px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;border:2px dashed rgba(251,146,60,.85);border-radius:10px;color:#FDBA74;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;line-height:1.25;transform:rotate(7deg);background:rgba(251,146,60,.08)}
.cp-stamp span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cp-note-card{background:#FFFDF8;border-radius:6px;padding:34px 28px 28px;box-shadow:0 14px 30px rgba(60,40,10,.14),0 1px 0 rgba(60,40,10,.06);display:flex;flex-direction:column;gap:10px}
.cp-note-card.t0{transform:rotate(1.8deg)}
.cp-note-card.t1{transform:rotate(-1.4deg)}
.cp-note-card.t2{transform:rotate(1deg)}
.cp-note-card:hover{transform:rotate(0) translateY(-4px);box-shadow:0 22px 40px rgba(60,40,10,.18)}
.cp-tape{position:absolute;top:-12px;left:50%;width:104px;height:26px;margin-left:-52px;background:rgba(253,224,141,.78);transform:rotate(-3deg);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.cp-note-dest{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#9A3412}
.cp-note-title{margin:0;color:#1C1917;font-family:var(--font-heading,Poppins),sans-serif;font-size:21px;font-weight:700;letter-spacing:-.01em;line-height:1.3}
.cp-note-text{margin:0;font-size:15.5px;line-height:1.65;color:#57534E}

/* Galerie */
.cp-gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:200px;grid-auto-flow:dense;gap:12px}
.cp-gal{position:relative;display:block;width:100%;height:100%;padding:0;border:0;cursor:zoom-in;border-radius:18px;overflow:hidden;background:#E2E8F0}
.cp-gal:first-child{grid-column:span 2;grid-row:span 2}
.cp-gallery.n1 .cp-gal:first-child{grid-column:1/-1}
.cp-gallery.n2,.cp-gallery.n3{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:240px}
.cp-gallery.n2 .cp-gal:first-child{grid-row:span 1}
.cp-gallery.n4 .cp-gal:nth-child(4){grid-column:span 2}
.cp-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.cp-gal:hover img{transform:scale(1.05)}

/* Abschluss */
.cp-outro{position:relative;overflow:hidden;border-radius:28px;padding:48px 52px;background:radial-gradient(60% 90% at 100% 100%,rgba(251,191,36,.55) 0%,rgba(251,191,36,0) 70%),linear-gradient(118deg,#0C4A6E 0%,#0369A1 34%,#0EA5E9 64%,#F97316 100%);color:#fff;display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:32px;box-shadow:0 30px 70px rgba(3,105,161,.28)}
.cp-outro.has-pics{grid-template-columns:minmax(0,1fr) 380px}
.cp-outro::before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.16) 1.2px,transparent 1.4px);background-size:22px 22px;-webkit-mask-image:linear-gradient(90deg,transparent 30%,#000 100%);mask-image:linear-gradient(90deg,transparent 30%,#000 100%);pointer-events:none}
.cp-outro::after{content:'';position:absolute;left:-90px;top:-140px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,rgba(125,211,252,.45),rgba(125,211,252,0) 70%);pointer-events:none}
.cp-outro-main{position:relative;z-index:1;display:flex;flex-direction:column;gap:16px;min-width:0}
.cp-outro-id{display:flex;align-items:center;gap:18px;min-width:0}
.cp-outro-avatar{width:84px;height:84px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 10px 26px rgba(0,0,0,.25);flex-shrink:0;font-size:30px}
.cp-outro-kicker{display:block;margin-bottom:4px;color:#FDE68A;font-size:12.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
.cp-outro-title{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(24px,2.8vw,34px);font-weight:800;letter-spacing:-.02em;line-height:1.15;text-shadow:0 2px 14px rgba(3,40,70,.35)}
.cp-outro-text{margin:0;color:#F0F9FF;font-size:16.5px;line-height:1.55;max-width:560px}
.cp-outro-facts{list-style:none;margin:0;padding:0;display:flex;gap:8px;flex-wrap:wrap}
.cp-outro-facts li{display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.32);backdrop-filter:blur(6px);font-size:14px;font-weight:600}
.cp-outro .cp-cta-group{justify-content:flex-start;margin-top:4px}
.cp-outro .cp-cta{position:relative;z-index:1;background:#fff;color:#C2410C;box-shadow:0 16px 34px rgba(12,74,110,.35)}
.cp-outro .cp-cta:hover{background:#FFF7ED;color:#9A3412}
.cp-outro .cp-cta.is-locked{opacity:.85;color:#9A3412}
.cp-outro .cp-cta-lockhint{color:rgba(255,255,255,.9);text-align:left}
.cp-outro .cp-cta-own-light{border-color:rgba(255,255,255,.7);background:rgba(255,255,255,.1)}
.cp-outro-pics{position:relative;z-index:1;height:300px}
.cp-pol{position:absolute;margin:0;width:190px;padding:9px 9px 0;background:#fff;border-radius:10px;box-shadow:0 22px 44px rgba(12,40,70,.35);transition:transform .35s ease}
.cp-pol img{display:block;width:100%;height:150px;object-fit:cover;border-radius:5px}
.cp-pol figcaption{padding:9px 2px 11px;color:#0F172A;font:700 14px/1.2 var(--font-heading,Poppins),sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-pol.p0{left:0;top:58px;transform:rotate(-8deg);z-index:2}
.cp-pol.p1{left:100px;top:0;transform:rotate(5deg);z-index:3}
.cp-pol.p2{left:186px;top:96px;transform:rotate(-3deg);z-index:1}
.cp-outro-pics.n1 .cp-pol.p0{left:90px;top:40px}
.cp-outro-pics.n2 .cp-pol.p0{left:30px}.cp-outro-pics.n2 .cp-pol.p1{left:150px}
.cp-outro:hover .cp-pol.p0{transform:rotate(-10deg) translateY(-4px)}
.cp-outro:hover .cp-pol.p1{transform:rotate(7deg) translateY(-6px)}
.cp-outro:hover .cp-pol.p2{transform:rotate(-1deg) translateY(-4px)}
@media (max-width:1100px){.cp-outro.has-pics{grid-template-columns:minmax(0,1fr)}.cp-outro-pics{display:none}}
.cp-cta.is-locked{opacity:.55;cursor:default;box-shadow:none}
.cp-cta-lockhint{display:block;width:100%;margin-top:2px;color:#64748B;font-size:12.5px;text-align:right}
@media (max-width:900px){.cp-cta-lockhint{text-align:center}}

.cp-note{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:#64748B;line-height:1.6;padding-top:40px;padding-bottom:64px}
.cp-note svg{flex-shrink:0;margin-top:2px}

@media (prefers-reduced-motion:reduce){
  .cp-main *{transition:none!important}
  .cp-new,.cp-new-badge::after{animation:none!important}
}
@media (max-width:640px){
  .cp-newwrap{margin-top:20px}
  .cp-new{gap:12px;padding:14px;border-radius:18px;align-items:flex-start}
  .cp-new-badge{padding:7px 10px}
  .cp-new-title{font-size:15.5px}
  .cp-new-go{display:none}
}

@media (max-width:1000px){
  .cp-dock{grid-template-columns:1fr}
  .cp-stats{border-right:0;border-bottom:1px solid #E2E8F0}
  .cp-stat{flex:1;min-width:0}
  .cp-about{grid-template-columns:1fr;gap:20px}
  .cp-about-side,.cp-about > .csc{margin-top:0}
  .cp-bento{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:210px}
  .cp-bento.n3{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cp-bento.n3 .is-big{grid-column:1/-1;grid-row:span 2}
  .cp-bento.n4 .cp-bento-tile:nth-child(4){grid-column:auto}
  .cp-bento.n5 .cp-bento-tile:nth-child(5){grid-column:1/-1}
  .cp-feature{grid-template-columns:1fr}
  .cp-feature-img{min-height:300px}
  .cp-posts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cp-cards{grid-template-columns:1fr;gap:40px}
  .cp-card-hero{grid-row:auto}
  .cp-gallery{grid-auto-rows:170px}
}

@media (max-width:640px){
  .cp-wrap{padding-left:20px;padding-right:20px}
  .cp-main{padding-top:64px}
  .cp-hero{min-height:0;flex-direction:column;align-items:stretch;background:#F8FAFF;color:#0F172A}
  .cp-hero-media{position:relative;height:260px}
  .cp-hero-shade{background:none}
  .cp-hero-media::after{height:110px}
  .cp-hero-inner{flex-direction:column;align-items:center;text-align:center;gap:14px;padding-top:0;padding-bottom:0;margin-top:-74px}
  .cp-avatar{width:128px;height:128px;border-color:#fff}
  .cp-verified{width:34px;height:34px;right:4px;bottom:6px;border-color:#fff}
  .cp-avatar-empty{font-size:46px}
  .cp-id-text{align-items:center;gap:8px}
  .cp-kicker{color:#C2410C;font-size:12px}
  .cp-kicker::before{display:none}
  .cp-name{color:#0F172A;font-size:34px;text-shadow:none}
  .cp-short{color:#475569;font-size:16px;text-shadow:none}
  .cp-kicker{text-shadow:none}
  .cp-socials{justify-content:center}
  .cp-social{background:#fff;border-color:#E2E8F0;color:#0F172A}
  .cp-social.cp-ask-chip{background:#E0F2FE;border-color:#7DD3FC;color:#0369A1}
  .cp-dock-wrap{margin-top:22px}
  .cp-dock{border-radius:20px;box-shadow:0 12px 32px rgba(15,23,42,.08);border:1px solid #E2E8F0}
  .cp-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .cp-stat{padding:16px 18px;border-left:0!important}
  .cp-stat:nth-child(even){border-left:1px solid #E2E8F0!important}
  .cp-stat:nth-child(n+3){border-top:1px solid #E2E8F0}
  .cp-stats:has(.cp-stat:only-child),.cp-stats:has(.cp-stat:nth-child(3):last-child){grid-template-columns:repeat(auto-fit,minmax(0,1fr))}
  .cp-stats:has(.cp-stat:nth-child(3):last-child) .cp-stat{border-top:0}
  .cp-stats:has(.cp-stat:nth-child(3):last-child) .cp-stat+.cp-stat{border-left:1px solid #E2E8F0!important}
  .cp-stat dd{font-size:26px}
  .cp-dock-cta{padding:16px;flex-direction:column;align-items:stretch;gap:12px}
  .cp-dock-text{display:none}
  .cp-cta{width:100%;padding:0 18px;font-size:16px}
  .cp-cta-group{width:100%;flex-direction:column}
  .cp-cta-own{width:100%;box-sizing:border-box}
  .cp-section{padding-top:56px}
  .cp-sechead{margin-bottom:20px}
  .cp-lead{font-size:22px}
  .cp-bio{font-size:16px}
  .cp-about-side{padding:18px}
  .cp-bento{display:flex;overflow-x:auto;gap:12px;margin:0 -20px;padding:0 20px 6px;scroll-padding-left:20px;scroll-snap-type:x mandatory;scrollbar-width:none}
  .cp-bento::-webkit-scrollbar{display:none}
  .cp-bento-tile,.cp-bento-tile.is-big{flex:0 0 78%;height:300px;scroll-snap-align:start}
  .cp-bento-arrow{opacity:1;transform:none;width:34px;height:34px}
  .cp-bento-tile.is-big .cp-bento-name{font-size:26px}
  .cp-feature-img{min-height:220px}
  .cp-feature-body{padding:22px}
  .cp-feature-ex{font-size:15px}
  .cp-posts{grid-template-columns:1fr;gap:14px;margin-top:14px}
  .cp-post-body{padding:18px}
  .cp-post-title{font-size:17px}
  .cp-tipzone{margin-top:64px;padding:56px 0 64px}
  .cp-cards{gap:34px;padding:8px 4px 0}
  .cp-card-hero{padding:30px 24px 26px;transform:rotate(-1.2deg);border-radius:20px}
  .cp-card-hero:hover{transform:rotate(-1.2deg)}
  .cp-card-title{font-size:25px;padding-right:72px}
  .cp-card-text{font-size:16px}
  .cp-card-sign{font-size:26px}
  .cp-card-btn{width:100%;justify-content:center}
  .cp-tip-actions.is-dark .cp-tip-go{width:100%;justify-content:center}
  .cp-tip-actions{flex-direction:column;align-items:flex-start}
  .cp-tip-actions.is-dark{align-items:stretch}
  .cp-tip-actions.is-dark .cp-tip-offer{justify-content:center}
  .cp-stamp{top:18px;right:12px;width:80px;min-height:80px;font-size:10px;letter-spacing:.02em;padding:8px 4px}
  .cp-card-kicker{padding-right:84px}
  .cp-card-kicker{font-size:11.5px}
  .cp-note-card{padding:30px 22px 22px}
  .cp-note-card.t0{transform:rotate(1.1deg)}
  .cp-note-card.t1{transform:rotate(-1deg)}
  .cp-note-card.t2{transform:rotate(.8deg)}
  .cp-note-card:hover{transform:none}
  .cp-gallery{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:150px;gap:8px}
  .cp-gallery.n2,.cp-gallery.n3{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:150px}
  .cp-gal{border-radius:14px}
  .cp-gallery .cp-gal:first-child{grid-column:1/-1;grid-row:span 2}
  .cp-gallery.n4 .cp-gal:nth-child(4){grid-column:auto}
  .cp-outro{padding:28px 22px;border-radius:22px}
  .cp-outro-id{flex-basis:100%;gap:14px;flex-direction:column;align-items:flex-start}
  .cp-outro-title{font-size:22px}
  .cp-outro-avatar{width:60px;height:60px}
  .cp-outro .cp-cta{width:100%}
  .cp-outro .cp-cta-lockhint{text-align:center}
  .cp-outro-facts li{font-size:13px;padding:7px 11px}
  .cp-note{padding-top:28px;padding-bottom:40px;font-size:12.5px}
}
@media (max-width:380px){
  .cp-cta{font-size:15px;gap:8px;padding:0 12px}
}
`;
