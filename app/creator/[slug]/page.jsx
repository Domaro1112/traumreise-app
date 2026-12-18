import { createServerClient } from '@/lib/supabase/server';
import CreatorProfileScreen from '@/components/creator/CreatorProfileScreen';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('creator_profiles')
      .select('display_name, short_bio, bio, status, hero_image_url, profile_image_url, updated_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();
    if (!data) return { title: 'Creator | ApeAround' };
    const raw = data.short_bio || data.bio || '';
    const desc = raw.length > 155 ? raw.slice(0, 152) + '…' : raw;
    // Eigenes Vorschaubild mit Name, Profilbild und Logo; ?v= erneuert es nach Änderungen
    const v = data.updated_at ? new Date(data.updated_at).getTime() : 0;
    const ogImage = {
      url: `/vorschaubild/creator/${encodeURIComponent(slug)}${v ? `?v=${v}` : ''}`,
      width: 1200, height: 630, type: 'image/jpeg', alt: `${data.display_name} – Creator bei ApeAround`,
    };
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
        images: [ogImage],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${data.display_name} | ApeAround Creator`,
        description: desc,
        images: [ogImage.url],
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
