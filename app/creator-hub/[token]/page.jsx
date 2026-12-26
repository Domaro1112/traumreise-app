import { notFound } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CreatorHubShell from '@/components/creator/hub/CreatorHubShell';
import { loadPrograms, shareFor, canSettleDirect, awinVerified } from '@/lib/creator-program';
import { noticesForCreator } from '@/lib/creator-notices';
import { SITE_URL } from '@/lib/site-config';
import { imageRightsStatus, consentAcceptedAt } from '@/lib/creator-consent-server';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Creator-Bereich | ApeAround',
  robots: { index: false, follow: false },
};

export default async function CreatorHubPage({ params }) {
  const { token } = await params;

  if (!token || token.length < 32) notFound();

  let profile = null;
  let submissions = [];
  let programs = [];
  let directPrograms = [];
  let sharePrograms = [];
  let shareActive = false;
  let linkTargets = { destinations: [], articles: [] };
  let videoDestinations = [];
  let imageRightsAcceptedAt = null;
  let partnerLinksAcceptedAt = null;
  let notices = [];

  try {
    const supabase = createServerClient();

    const { data: profileData } = await supabase
      .from('creator_profiles')
      .select('id, display_name, slug, creator_type, profile_image_url, status, onboarding_token_expires_at, ref_code, partner_enabled, commission_share, program_shares, terms_accepted_at')
      .eq('onboarding_token', token)
      .single();

    if (!profileData) notFound();
    if (profileData.status === 'archived') notFound();

    // Eigene Awin-ID (Direktabrechnung) – separat, falls die Spalten noch fehlen
    {
      const { data: aw, error: awErr } = await supabase.from('creator_profiles')
        .select('awin_publisher_id, awin_direct_programs').eq('id', profileData.id).maybeSingle();
      if (!awErr && aw) Object.assign(profileData, aw);
      // Prüfung durch ApeAround (supabase/creator-hinweise-awin.sql)
      const { data: vf, error: vfErr } = await supabase.from('creator_profiles')
        .select('awin_verified_programs, awin_verified_id').eq('id', profileData.id).maybeSingle();
      if (!vfErr && vf) Object.assign(profileData, vf);
    }

    const expires = profileData.onboarding_token_expires_at;
    // Nach der Freigabe bleibt der Creator-Bereich erreichbar
    if (profileData.status !== 'published' && (!expires || new Date(expires) < new Date())) {
      return (
        <>
          <Header />
          <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
            <div style={{ textAlign: 'center', maxWidth: '440px' }}>
              <p style={{ fontSize: '40px', marginBottom: '16px' }}>⏰</p>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: '0 0 12px' }}>
                Dein Link ist abgelaufen
              </h1>
              <p style={{ fontSize: '15px', color: '#64748B', lineHeight: 1.7 }}>
                Bitte wende dich an ApeAround, um einen neuen Zugangslink zu erhalten.
              </p>
            </div>
          </main>
          <Footer />
        </>
      );
    }

    profile = profileData;
    imageRightsAcceptedAt = (await imageRightsStatus(profile.id)).acceptedAt;
    partnerLinksAcceptedAt = await consentAcceptedAt(profile.id, 'partner_links');
    notices = await noticesForCreator(profile);

    const { data: subData } = await supabase
      .from('creator_submissions')
      .select('id, type, title, slug, excerpt, destination, country, category, tags, images, content, route_data, tip_data, status, rejection_reason, submitted_at, published_at, created_at, updated_at')
      .eq('creator_profile_id', profile.id)
      .order('created_at', { ascending: false });

    submissions = subData ?? [];

    // Programme, an denen der Creator beteiligt ist
    {
      const all = await loadPrograms();
      // Gibt es überhaupt einen aktiven Partner, der eine Beteiligung über ApeAround erlaubt?
      shareActive = all.some(p => p.active && p.settlement !== 'direct');
      // since: seit wann der Partner aktiv ist – für das „Neu“-Abzeichen (30 Tage)
      const since = p => p.active_since ?? null;
      directPrograms = all.filter(p => p.active && p.settlement === 'direct').map(p => ({ key: p.key, label: p.label, since: since(p) }));
      // Partner mit Beteiligung über ApeAround und der Anteil dieses Creators (null = nicht für ihn freigegeben)
      sharePrograms = all.filter(p => p.active && p.settlement !== 'direct')
        .map(p => ({ key: p.key, label: p.label, since: since(p), share: profile.partner_enabled ? shareFor(profile, p.key) : null }));
    }
    if (profile.partner_enabled) {
      const all = await loadPrograms();
      // Beteiligung über ApeAround (z. B. camping.info) – und Direktabrechnung mit eigener Awin-ID (z. B. CHECK24)
      programs = all
        .filter(p => p.active && (p.settlement === 'direct' ? canSettleDirect(profile, p.key) : shareFor(profile, p.key) !== null))
        .map(p => ({ key: p.key, label: p.label, share: p.settlement === 'direct' ? null : shareFor(profile, p.key), direct: p.settlement === 'direct' }));
    }
    // Reiseziele für die Video-Zuordnung (für alle Creator)
    {
      const { data: dv } = await supabase.from('destinations').select('slug, name, country').eq('status', 'published').order('name');
      videoDestinations = (dv ?? []).filter(x => x.slug && x.name).map(x => ({ slug: x.slug, name: x.name, country: x.country ?? '' }));
    }
    // Fertige Themen-Links: veröffentlichte Reiseziele und Blogartikel
    if (profile.partner_enabled) {
      const [d, a] = await Promise.all([
        supabase.from('destinations').select('slug, name, country').eq('status', 'published').order('name'),
        supabase.from('blog_articles').select('slug, title, published_at').eq('status', 'published').order('published_at', { ascending: false, nullsFirst: false }),
      ]);
      linkTargets = {
        destinations: (d.data ?? []).filter(x => x.slug && x.name).map(x => ({ slug: x.slug, name: x.name, country: x.country ?? '' })),
        articles: (a.data ?? []).filter(x => x.slug && x.title).map(x => ({ slug: x.slug, title: x.title })),
      };
    }
  } catch {
    notFound();
  }

  // Öffentliche Daten für den Browser – Token-Ablauf und Programm-Details bleiben auf dem Server
  const clientProfile = {
    id: profile.id, display_name: profile.display_name, slug: profile.slug, creator_type: profile.creator_type,
    profile_image_url: profile.profile_image_url, status: profile.status,
    ref_code: profile.ref_code, partner_enabled: !!profile.partner_enabled, commission_share: Number(profile.commission_share ?? 0),
    terms_accepted_at: profile.terms_accepted_at ?? null,
    awin_publisher_id: profile.awin_publisher_id ?? '',
    awin_direct_programs: profile.awin_direct_programs ?? [],
    // Von ApeAround geprüfte Freischaltungen (gelten nur für die aktuelle Awin-ID)
    awin_verified_programs: (profile.awin_direct_programs ?? []).filter(k => awinVerified(profile, k)),
  };

  return (
    <CreatorHubShell
      profile={clientProfile}
      initialSubmissions={submissions}
      token={token}
      programs={programs}
      directPrograms={directPrograms}
      sharePrograms={sharePrograms}
      shareActive={shareActive}
      siteUrl={SITE_URL}
      linkTargets={linkTargets}
      videoDestinations={videoDestinations}
      imageRightsAcceptedAt={imageRightsAcceptedAt}
      partnerLinksAcceptedAt={partnerLinksAcceptedAt}
      notices={notices}
    />
  );
}
