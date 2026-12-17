import { createServerClient } from '@/lib/supabase/server';
import { ogImagesFrom } from '@/lib/seo/og';
import CreatorProfileScreen from '@/components/creator/CreatorProfileScreen';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('creator_profiles')
      .select('display_name, short_bio, bio, status, hero_image_url, profile_image_url')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();
    if (!data) return { title: 'Creator | ApeAround' };
    const raw = data.short_bio || data.bio || '';
    const desc = raw.length > 155 ? raw.slice(0, 152) + '…' : raw;
    return {
      title: `${data.display_name} | ApeAround Creator`,
      description: desc || `Reise im Stil von ${data.display_name} – auf ApeAround.`,
      alternates: { canonical: `/creator/${slug}` },
      openGraph: {
        title: `${data.display_name} | ApeAround Creator`,
        description: desc,
        type: 'profile',
        siteName: 'ApeAround',
        locale: 'de_DE',
        images: ogImagesFrom(data.hero_image_url || data.profile_image_url, data.display_name, 'reiseguide'),
      },
      twitter: {
        card: 'summary_large_image',
        title: `${data.display_name} | ApeAround Creator`,
        description: desc,
        images: ogImagesFrom(data.hero_image_url || data.profile_image_url, data.display_name, 'reiseguide').map(i => i.url),
      },
    };
  } catch {
    return { title: 'Creator | ApeAround' };
  }
}

export default async function CreatorProfilePage({ params }) {
  const { slug } = await params;
  return <CreatorProfileScreen slug={slug} />;
}
