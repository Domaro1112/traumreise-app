import { redirect, notFound } from 'next/navigation';
import { createAuthClient } from '@/lib/supabase/auth-server';
import { createServerClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/admin-auth';
import { cdnDeep } from '@/lib/image-cdn';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import CreatorContentPage from '@/components/creator/CreatorContentPage';
import { buildContentPageExtras } from '@/lib/creator-content-server';
import SubmissionReviewBar from '@/components/admin/CreatorSubmissions/SubmissionReviewBar';

// Admin-Vorschau eines Creator-Beitrags in jedem Status (Entwurf, eingereicht, abgelehnt …).
// Zeigt den Beitrag genau so, wie er veröffentlicht aussehen wird – mit Prüfleiste unten.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Vorschau Creator-Beitrag | ApeAround Admin', robots: { index: false, follow: false } };

const PROFILE = 'id, display_name, slug, profile_image_url, creator_type, short_bio, social_links, website_url, status, ref_code, partner_enabled, commission_share, program_shares, terms_accepted_at';

async function loadSubmission(id) {
  const supabase = createServerClient();
  const run = fields => supabase.from('creator_submissions')
    .select(`*, creator_profiles!creator_profile_id(${fields})`)
    .eq('id', id)
    .maybeSingle();
  let { data, error } = await run(`${PROFILE}, awin_publisher_id, awin_direct_programs, awin_verified_programs, awin_verified_id`);
  if (error) ({ data } = await run(PROFILE));
  return data ? cdnDeep(data) : null;
}

export default async function CreatorSubmissionPreviewPage({ params }) {
  let user = null;
  try {
    const supabase = await createAuthClient();
    const { data } = await supabase.auth.getUser();
    user = data.user ?? null;
  } catch {
    redirect('/admin/login');
  }
  if (!user) redirect('/admin/login');
  if (!isAdminUser(user)) return <AdminAccessDenied email={user.email} />;

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(String(id))) notFound();
  const item = await loadSubmission(id).catch(() => null);
  if (!item) notFound();

  const extras = await buildContentPageExtras(item).catch(() => ({ offers: [], destHref: null, moreFromCreator: [], related: [] }));
  const c = item.creator_profiles ?? {};
  const review = {
    id: item.id,
    type: item.type,
    slug: item.slug,
    title: item.title,
    status: item.status,
    rejectionReason: item.rejection_reason ?? '',
    submittedAt: item.submitted_at ?? null,
    highlightedAt: item.highlighted_at ?? null,
    experience: item.experience ?? null,
    creatorName: c.display_name ?? '',
    creatorId: c.id ?? null,
    profilePublished: c.status === 'published',
    partnerLinks: Array.isArray(item.partner_links) ? item.partner_links.filter(l => l && l.url) : [],
  };
  return (
    <>
      <CreatorContentPage item={item} jsonLd={null} {...extras} />
      <SubmissionReviewBar review={review} />
    </>
  );
}
