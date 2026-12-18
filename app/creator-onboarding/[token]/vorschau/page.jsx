import { notFound } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';
import CreatorProfileScreen from '@/components/creator/CreatorProfileScreen';

// Vorschau für den Creator selbst: zeigt das eigene Profil so, wie Besucher es
// sehen werden – mit dem zuletzt gespeicherten Stand (bei veröffentlichten Profilen
// inklusive noch nicht geprüfter Änderungen). Nur mit gültigem Einrichtungslink.

export const dynamic = 'force-dynamic';

export const metadata = {
  robots: { index: false, follow: false },
  title: 'Vorschau deines Profils | ApeAround',
};

async function profileForToken(token) {
  if (!token || token.length < 32) return null;
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('creator_profiles')
      .select('id, status, onboarding_token_expires_at')
      .eq('onboarding_token', token)
      .maybeSingle();
    if (!data || data.status === 'archived') return null;
    if (!data.onboarding_token_expires_at || new Date(data.onboarding_token_expires_at) < new Date()) return null;
    return data;
  } catch {
    return null;
  }
}

export default async function CreatorSelfPreviewPage({ params }) {
  const { token } = await params;
  const profile = await profileForToken(token);
  if (!profile) notFound();
  return (
    <CreatorProfileScreen
      previewId={profile.id}
      withPending={profile.status === 'published'}
      creatorToken={token}
    />
  );
}
