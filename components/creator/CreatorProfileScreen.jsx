import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { createServerClient } from '@/lib/supabase/server';
import { ogImagesFrom } from '@/lib/seo/og';
import { getDestinationImage } from '@/data/destinationImages';
import CreatorVideos from '@/components/creator/CreatorVideos';
import { loadPublishedVideos, videoJsonLd } from '@/lib/creator-videos-server';
import { BadgeCheck, Compass, MapPin, Heart, BookOpen, Route, Lightbulb, ArrowRight, Info, Globe } from 'lucide-react';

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

function PreviewBar({ profile }) {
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
      <span>
        <b>Vorschau</b> – so sieht die Seite nach der Freigabe aus
        <span className="cp-preview-st">{STATUS_LABEL[profile.status] ?? profile.status}</span>
      </span>
      <span className="cp-preview-actions">
        <a href={`/admin/creator-profiles/${profile.id}`}>Bearbeiten</a>
        <a href="/admin/creator-profiles">Zurück zur Liste</a>
      </span>
    </div>
  );
}

const norm = v => String(v ?? '').trim().toLowerCase();
const FALLBACK_HERO = '/images/regionen/alpen-1.jpg';

/**
 * Komplette Creator-Seite. Öffentlich nur veröffentlichte Profile (slug);
 * mit previewId (nur Admin-Vorschau) auch Entwürfe und eingereichte Profile.
 */
export default async function CreatorProfileScreen({ slug = null, previewId = null }) {
  const preview = Boolean(previewId);

  let profile = null;
  let publishedContent = [];
  let destRows = [];
  let videos = [];
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('creator_profiles')
      .select('*')
      .match(preview ? { id: previewId } : { slug, status: 'published' })
      .maybeSingle();
    profile = data;

    if (data) {
      const names = (data.destinations ?? []).filter(Boolean);
      const [contentRes, destRes, videoRows] = await Promise.all([
        supabase
          .from('creator_submissions')
          .select('id, type, title, slug, excerpt, destination, images, content')
          .eq('creator_profile_id', data.id)
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .limit(9),
        names.length
          ? supabase.from('destinations').select('slug, name, country, hero_image').eq('status', 'published')
          : Promise.resolve({ data: [] }),
        loadPublishedVideos({ profileId: data.id, limit: 30 }),
      ]);
      videos = videoRows;
      publishedContent = contentRes.data ?? [];
      destRows = destRes.data ?? [];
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

  const ctaLabel = profile.cta_label || `Reise im Stil von ${first} planen`;
  const ctaUrl   = withRef(profile.cta_url || '/finder');
  const ctaExternal = !ctaUrl.startsWith('/');
  // Text neben dem Button passend zum Ziel: Reisefinder, eigene Seite auf ApeAround oder externer Link
  const ctaToFinder = !profile.cta_url || /^\/finder(\/|\?|#|$)/.test(profile.cta_url);
  const ctaHeading = ctaToFinder
    ? `Plan deine Reise im Stil von ${first}`
    : ctaExternal ? `Mehr von ${first}` : `${first} empfiehlt`;
  const ctaText = ctaToFinder
    ? 'Beantworte ein paar Fragen im Reisefinder und bekomm Vorschläge, die zu dir passen.'
    : ctaExternal
      ? `Entdecke weitere Reisetipps und Inhalte von ${first}.`
      : `Schau dir an, was ${first} dir für deine nächste Reise ans Herz legt.`;

  // Lieblingsziele mit Reiseziel-Seite und Bild
  const favourites = (profile.destinations ?? []).filter(Boolean).slice(0, 8).map(name => {
    const row = destRows.find(d => norm(d.name) === norm(name) || norm(d.slug) === norm(name));
    return {
      name: row?.name ?? name,
      country: row?.country ?? null,
      href: withRef(row ? `/reiseziele/${row.slug}` : '/finder'),
      image: row?.hero_image || getDestinationImage(name, '/images/regionen/natur-1.jpg', row?.country ?? null),
    };
  });

  const heroImage = profile.hero_image_url || FALLBACK_HERO;
  const [highlight, ...moreTips] = tips;

  return (
    <>
      {!preview && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLd(profile) }}
          />
          {videoJsonLd(videos).map((ld, i) => (
            <script key={`v${i}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
          ))}
        </>
      )}
      {preview && <PreviewBar profile={profile} />}
      <Header />
      <style>{CSS}</style>

      <main className="cp-main">

        {/* ── Hero ───────────────────────────────────────────────────── */}
        <section className="cp-hero" aria-label={`Profil von ${profile.display_name}`}>
          <img src={heroImage} alt="" className="cp-hero-img" fetchPriority="high" />
          <div className="cp-hero-shade" />
          <div className="cp-wrap cp-hero-inner">
            <div className="cp-id">
              {profile.profile_image_url ? (
                <img src={profile.profile_image_url} alt={profile.display_name} className="cp-avatar" />
              ) : (
                <div className="cp-avatar cp-avatar-empty" aria-hidden="true">{first.slice(0, 1).toUpperCase()}</div>
              )}
              <div className="cp-id-text">
                <span className="cp-badge"><BadgeCheck size={16} aria-hidden="true" />ApeAround Creator</span>
                <h1 className="cp-name">{profile.display_name}</h1>
                {profile.short_bio && <p className="cp-short">{profile.short_bio}</p>}
              </div>
              {(socialEntries.length > 0 || profile.website_url) && (
                <div className="cp-socials">
                  {socialEntries.map(([platform, url]) => (
                    <a key={platform} href={String(url)} target="_blank" rel="noopener noreferrer me" aria-label={SOCIAL[platform]?.label ?? platform} className="cp-social">
                      <SocialIcon platform={platform} />
                    </a>
                  ))}
                  {profile.website_url && (
                    <a href={profile.website_url} target="_blank" rel="noopener noreferrer me" aria-label="Website" className="cp-social"><Globe size={20} aria-hidden="true" /></a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Reisefinder ────────────────────────────────────────────── */}
        <section className="cp-ctabar">
          <div className="cp-wrap cp-ctabar-inner">
            <div className="cp-ctabar-text">
              <h2 className="cp-h3">{ctaHeading}</h2>
              <p className="cp-muted">{ctaText}</p>
            </div>
            {ctaExternal ? (
              <a href={ctaUrl} target="_blank" rel="noopener noreferrer" className="cp-cta"><Compass size={21} aria-hidden="true" />{ctaLabel}</a>
            ) : (
              <Link href={ctaUrl} className="cp-cta"><Compass size={21} aria-hidden="true" />{ctaLabel}</Link>
            )}
          </div>
        </section>

        {/* ── Über ───────────────────────────────────────────────────── */}
        {(profile.bio || profile.topics?.length > 0 || profile.travel_styles?.length > 0) && (
          <section className="cp-wrap cp-section cp-about">
            <div className="cp-stack">
              <span className="cp-eyebrow">ÜBER {first.toUpperCase()}</span>
              {profile.bio && <p className="cp-bio">{profile.bio}</p>}
            </div>
            {(profile.topics?.length > 0 || profile.travel_styles?.length > 0) && (
              <div className="cp-tags">
                {[...(profile.travel_styles ?? []), ...(profile.topics ?? [])].map(t => <span key={t} className="cp-tag">{t}</span>)}
              </div>
            )}
          </section>
        )}

        {/* ── Lieblingsziele ─────────────────────────────────────────── */}
        {favourites.length > 0 && (
          <section className="cp-wrap cp-section">
            <div className="cp-sechead">
              <div className="cp-stack"><span className="cp-eyebrow">LIEBLINGSZIELE</span><h2 className="cp-h2">Hier zieht es {first} immer wieder hin</h2></div>
            </div>
            <div className="cp-favs">
              {favourites.map(f => (
                <Link key={f.name} href={f.href} className="cp-fav">
                  <div className="cp-fav-img">
                    <img src={f.image} alt={f.name} loading="lazy" />
                    <span className="cp-fav-badge"><Heart size={14} aria-hidden="true" />Favorit</span>
                  </div>
                  <div className="cp-fav-body">
                    {f.country && <span className="cp-small"><MapPin size={14} aria-hidden="true" />{f.country}</span>}
                    <span className="cp-fav-name">{f.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── Inhalte ────────────────────────────────────────────────── */}
        {publishedContent.length > 0 && (
          <section className="cp-wrap cp-section">
            <div className="cp-sechead">
              <div className="cp-stack"><span className="cp-eyebrow">GUIDES, ROUTEN &amp; TIPPS</span><h2 className="cp-h2">Von {first} geschrieben</h2></div>
            </div>
            <div className="cp-posts">
              {publishedContent.map(item => {
                const m = CONTENT_TYPE_META[item.type] ?? CONTENT_TYPE_META.guide;
                const Icon = m.icon;
                const img = Array.isArray(item.images) ? item.images[0] : null;
                const words = item.content ? String(item.content).split(/\s+/).length : 0;
                return (
                  <Link key={item.id} href={withRef(`/${m.href}/${item.slug}`)} className="cp-post">
                    {img && <div className="cp-post-img"><img src={img} alt="" loading="lazy" /></div>}
                    <div className="cp-post-body">
                      <span className="cp-type" style={{ background: m.bg, color: m.fg }}><Icon size={15} aria-hidden="true" />{m.label}</span>
                      <span className="cp-post-title">{item.title}</span>
                      {item.excerpt && <span className="cp-post-ex">{item.excerpt.length > 120 ? `${item.excerpt.slice(0, 118)}…` : item.excerpt}</span>}
                      <span className="cp-post-meta">
                        <span>{item.destination ? item.destination : words > 150 ? `${Math.max(1, Math.round(words / 200))} Min. Lesezeit` : ''}</span>
                        <span className="cp-more">Lesen<ArrowRight size={16} aria-hidden="true" /></span>
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Videos ─────────────────────────────────────────────────── */}
        {videos.length > 0 && (
          <section className="cp-wrap cp-section" id="videos">
            <div className="cp-sechead">
              <div className="cp-stack"><span className="cp-eyebrow">VIDEOS</span><h2 className="cp-h2">Unterwegs mit {first} – im Video</h2></div>
            </div>
            <CreatorVideos videos={videos} bleed={20} />
          </section>
        )}

        {/* ── Empfehlung ─────────────────────────────────────────────── */}
        {highlight && (
          <section className="cp-wrap cp-section">
            <div className="cp-quote">
              <div className="cp-stack" style={{ gap: 14 }}>
                <span className="cp-eyebrow" style={{ color: '#7DD3FC' }}>{highlight.destination ? `${first.toUpperCase()}S TIPP · ${String(highlight.destination).toUpperCase()}` : `${first.toUpperCase()}S EMPFEHLUNG`}</span>
                {highlight.title && <p className="cp-quote-title">{highlight.title}</p>}
                {highlight.text && <p className="cp-quote-text">{highlight.text}</p>}
              </div>
              {highlight.url && (
                <a href={highlight.url} target="_blank" rel="nofollow sponsored noopener noreferrer" className="cp-quote-btn">Mehr erfahren<ArrowRight size={18} aria-hidden="true" /></a>
              )}
            </div>
            {moreTips.length > 0 && (
              <div className="cp-tips">
                {moreTips.map((tip, i) => (
                  <div key={i} className="cp-tip">
                    {tip.destination && <span className="cp-eyebrow">{tip.destination}</span>}
                    {tip.title && <h3 className="cp-tip-title">{tip.title}</h3>}
                    {tip.text && <p className="cp-muted" style={{ fontSize: 15 }}>{tip.text}</p>}
                    {tip.url && <a href={tip.url} target="_blank" rel="nofollow sponsored noopener noreferrer" className="cp-more" style={{ marginTop: 'auto' }}>Mehr erfahren<ArrowRight size={16} aria-hidden="true" /></a>}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Eindrücke ──────────────────────────────────────────────── */}
        {imgs.length > 0 && (
          <section className="cp-wrap cp-section">
            <div className="cp-sechead"><div className="cp-stack"><span className="cp-eyebrow">EINDRÜCKE</span><h2 className="cp-h2">Unterwegs mit {first}</h2></div></div>
            <div className="cp-gallery">
              {imgs.slice(0, 9).map((src, i) => <div key={i} className="cp-gal"><img src={src} alt="" loading="lazy" /></div>)}
            </div>
          </section>
        )}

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
.cp-main{background:#F8FAFF;color:#0F172A;padding-top:72px;font-family:var(--font-body,Inter),system-ui,sans-serif}
.cp-main *{box-sizing:border-box}
.cp-wrap{max-width:1200px;margin:0 auto;padding-left:32px;padding-right:32px}
.cp-stack{display:flex;flex-direction:column;gap:6px}
.cp-hero{position:relative;min-height:520px;display:flex;overflow:hidden;background:#0B1324}
.cp-hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cp-hero-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,19,36,.1) 0%,rgba(11,19,36,.35) 45%,rgba(11,19,36,.9) 100%)}
.cp-hero-inner{position:relative;width:100%;display:flex;flex-direction:column;justify-content:flex-end;padding-top:120px;padding-bottom:48px}
.cp-id{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:28px;align-items:end}
.cp-avatar{width:152px;height:152px;border-radius:50%;border:5px solid #fff;object-fit:cover;background:#CBD5E1;flex-shrink:0}
.cp-avatar-empty{display:grid;place-items:center;font-family:var(--font-heading,Poppins),sans-serif;font-size:56px;font-weight:700;color:#0369A1;background:#E0F2FE}
.cp-id-text{display:flex;flex-direction:column;gap:10px;color:#fff;min-width:0}
.cp-badge{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;background:#fff;color:#0369A1;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700}
.cp-name{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(34px,5vw,54px);font-weight:700;letter-spacing:-1.2px;line-height:1.05;color:#fff;overflow-wrap:anywhere}
.cp-short{margin:0;font-size:18px;color:#E2E8F0;max-width:600px;line-height:1.5}
.cp-socials{display:flex;gap:8px;flex-wrap:wrap}
.cp-social{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);color:#fff;transition:background .15s}
.cp-social:hover{background:rgba(255,255,255,.26)}
.cp-ctabar{background:#fff;border-bottom:1px solid #E2E8F0}
.cp-ctabar-inner{padding-top:28px;padding-bottom:28px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
.cp-ctabar-text{display:flex;flex-direction:column;gap:4px;max-width:640px}
.cp-h3{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:22px;font-weight:600}
.cp-muted{margin:0;color:#475569;font-size:15.5px;line-height:1.55}
.cp-cta{min-height:56px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:0 28px;border-radius:14px;background:#C2410C;color:#fff;text-decoration:none;font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:17px;text-align:center;transition:background .15s}
.cp-cta:hover{background:#9A3412;color:#fff}
.cp-section{padding-top:64px}
.cp-about{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:40px;align-items:start}
.cp-bio{margin:8px 0 0;font-size:17px;line-height:1.75;color:#334155;white-space:pre-wrap}
.cp-tags{display:flex;flex-wrap:wrap;gap:8px;padding-top:28px}
.cp-tag{padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #E2E8F0;font-size:14px;font-weight:500;color:#334155}
.cp-eyebrow{font-size:13px;font-weight:700;letter-spacing:1.2px;color:#0369A1}
.cp-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:clamp(26px,3.2vw,34px);font-weight:700;letter-spacing:-.6px;line-height:1.2}
.cp-sechead{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:28px}
.cp-favs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.cp-fav{display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .15s,box-shadow .15s}
.cp-fav:hover{transform:translateY(-2px);box-shadow:0 12px 28px rgba(15,23,42,.08)}
.cp-fav-img{position:relative;aspect-ratio:4/3;background:#E2E8F0}
.cp-fav-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cp-fav-badge{position:absolute;top:12px;left:12px;display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.95);color:#0F172A;border-radius:999px;padding:6px 10px;font-size:12.5px;font-weight:600}
.cp-fav-badge svg{color:#C2410C}
.cp-fav-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:4px}
.cp-small{display:inline-flex;align-items:center;gap:5px;font-size:13px;color:#475569}
.cp-fav-name{font-family:var(--font-heading,Poppins),sans-serif;font-size:19px;font-weight:600}
.cp-posts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.cp-post{display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .15s,box-shadow .15s}
.cp-post:hover{transform:translateY(-2px);box-shadow:0 12px 28px rgba(15,23,42,.08)}
.cp-post-img{aspect-ratio:16/9;background:#E2E8F0}
.cp-post-img img{width:100%;height:100%;object-fit:cover;display:block}
.cp-post-body{padding:22px;display:flex;flex-direction:column;gap:12px;flex:1}
.cp-type{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;border-radius:8px;padding:6px 10px;font-size:13px;font-weight:600}
.cp-post-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:19px;font-weight:600;line-height:1.35}
.cp-post-ex{font-size:14.5px;color:#475569;line-height:1.55}
.cp-post-meta{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;color:#475569;padding-top:4px}
.cp-more{display:inline-flex;align-items:center;gap:4px;color:#0369A1;font-weight:600;text-decoration:none;font-size:14px}
.cp-quote{background:#0F172A;color:#fff;border-radius:24px;padding:48px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:32px;align-items:center}
.cp-quote-title{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:28px;font-weight:600;line-height:1.3}
.cp-quote-text{margin:0;font-size:17px;line-height:1.65;color:#E2E8F0;max-width:760px}
.cp-quote-btn{min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 24px;border-radius:12px;background:#fff;color:#0F172A;text-decoration:none;font-weight:700;font-size:15.5px;white-space:nowrap}
.cp-tips{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-top:20px}
.cp-tip{background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:8px}
.cp-tip-title{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:18px;font-weight:600}
.cp-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cp-gal{border-radius:16px;overflow:hidden;aspect-ratio:4/3;background:#E2E8F0}
.cp-gal img{width:100%;height:100%;object-fit:cover;display:block}
.cp-note{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:#475569;line-height:1.6;padding-top:56px;padding-bottom:64px}
.cp-note svg{flex-shrink:0;margin-top:2px}
@media (max-width:1000px){
  .cp-favs{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cp-posts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cp-about{grid-template-columns:1fr;gap:12px}
  .cp-tags{padding-top:0}
  .cp-id{grid-template-columns:auto minmax(0,1fr)}
  .cp-socials{grid-column:1/-1}
}
@media (max-width:640px){
  .cp-wrap{padding-left:20px;padding-right:20px}
  .cp-main{padding-top:64px}
  .cp-hero{min-height:0;flex-direction:column}
  .cp-hero-img{position:relative;height:240px;flex-shrink:0}
  .cp-hero-shade{display:none}
  .cp-hero{background:#F8FAFF}
  .cp-hero-inner{padding-top:0;padding-bottom:8px;margin-top:-64px}
  .cp-id{grid-template-columns:1fr;justify-items:center;text-align:center;gap:14px}
  .cp-avatar{width:124px;height:124px}
  .cp-avatar-empty{font-size:44px}
  .cp-id-text{color:#0F172A;align-items:center}
  .cp-badge{align-self:center;background:#E0F2FE}
  .cp-name{color:#0F172A;font-size:32px;letter-spacing:-.6px}
  .cp-short{color:#475569;font-size:15.5px}
  .cp-socials{justify-content:center}
  .cp-social{background:#fff;border-color:#E2E8F0;color:#0F172A}
  .cp-ctabar{background:transparent;border:0}
  .cp-ctabar-inner{padding-top:12px;padding-bottom:0}
  .cp-ctabar-text{display:none}
  .cp-cta{width:100%;padding:0 18px;font-size:16px}
  .cp-section{padding-top:44px}
  .cp-sechead{margin-bottom:16px}
  .cp-favs{display:flex;overflow-x:auto;gap:12px;margin:0 -20px;padding:0 20px 6px;scroll-padding-left:20px;scroll-snap-type:x mandatory;scrollbar-width:none}
  .cp-favs::-webkit-scrollbar{display:none}
  .cp-fav{flex:0 0 72%;scroll-snap-align:start}
  .cp-posts{grid-template-columns:1fr;gap:12px}
  .cp-post-body{padding:18px}
  .cp-post-title{font-size:17px}
  .cp-quote{grid-template-columns:1fr;padding:24px;border-radius:20px;gap:20px}
  .cp-quote-title{font-size:20px}
  .cp-quote-text{font-size:15.5px}
  .cp-quote-btn{width:100%}
  .cp-gallery{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .cp-note{padding-top:32px;padding-bottom:40px;font-size:12.5px}
}
`;
