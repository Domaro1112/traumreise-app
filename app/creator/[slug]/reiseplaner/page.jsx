import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { createServerClient } from '@/lib/supabase/server';
import { cdnDeep } from '@/lib/image-cdn';
import { creatorStyle } from '@/lib/creator-style';
import CreatorStylePlanner from '@/components/creator/CreatorStylePlanner';

// „Reise wie …“: Reisefinder mit dem Reisestil eines Creators
export const revalidate = 300;

async function load(slug) {
  try {
    const supabase = createServerClient();
    const { data: profile } = await supabase.from('creator_profiles').select('*')
      .eq('slug', slug).eq('status', 'published').maybeSingle();
    if (!profile) return null;
    const { data: posts } = await supabase.from('creator_submissions').select('category, tags, destination')
      .eq('creator_profile_id', profile.id).eq('status', 'published').limit(50);
    return { profile: cdnDeep(profile), posts: posts ?? [] };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return { title: 'Reiseplaner | ApeAround' };
  const first = String(d.profile.display_name ?? '').split(' ')[0];
  return {
    title: `Reise wie ${first} – Reiseplaner im Stil von ${d.profile.display_name} | ApeAround`,
    description: `Finde Reiseziele im Stil von ${d.profile.display_name}: Reisestil übernehmen, Reisezeit und Budget wählen, passende Ziele und ${first}s Tipps bekommen.`,
    alternates: { canonical: `/creator/${slug}/reiseplaner` },
    robots: { index: false, follow: true },
  };
}

export default async function CreatorStylePlannerPage({ params }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { profile, posts } = d;
  const style = creatorStyle(profile, posts);
  const favourites = [...new Set([...(profile.destinations ?? []), ...posts.map(p => p.destination)].filter(Boolean))].slice(0, 8);
  const ref = profile.partner_enabled && profile.ref_code && profile.terms_accepted_at ? profile.ref_code : null;
  return (
    <>
      <Header />
      <main style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: '80px' }}>
        <CreatorStylePlanner
          slug={profile.slug}
          name={profile.display_name}
          image={profile.profile_image_url}
          hero={profile.hero_image_url}
          moods={style.moods}
          interests={style.interests}
          favourites={favourites}
          refCode={ref}
        />
      </main>
      <Footer />
    </>
  );
}
