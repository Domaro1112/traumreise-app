import 'server-only';
import { SITE_URL } from '@/lib/site-config';
import { createServerClient } from '@/lib/supabase/server';

// Links für Creator immer mit der echten Domain (nie die Vercel-Adresse)
export const onboardingUrl = (token: string) => `${SITE_URL}/creator-onboarding/${token}`;
export const hubUrl        = (token: string) => `${SITE_URL}/creator-hub/${token}`;
export const profileUrl    = (slug: string)  => `${SITE_URL}/creator/${slug}`;

const CONTENT_PATH: Record<string, string> = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };
const CONTENT_LABEL: Record<string, string> = { guide: 'Reiseguide', tip: 'Reisetipp', route: 'Reiseroute' };
export const contentUrl   = (type: string, slug: string) => (CONTENT_PATH[type] ? `${SITE_URL}/${CONTENT_PATH[type]}/${slug}` : null);
export const contentLabel = (type: string) => CONTENT_LABEL[type] ?? 'Beitrag';

/** E-Mail-Adresse eines Creators: Kontakt-E-Mail im Profil, sonst die aus der Bewerbung. */
export async function creatorEmail(profile: { contact_email?: string | null; application_id?: string | null }): Promise<string | null> {
  if (profile.contact_email?.trim()) return profile.contact_email.trim();
  if (!profile.application_id) return null;
  try {
    const supabase = createServerClient();
    const { data } = await supabase.from('creator_applications').select('email').eq('id', profile.application_id).maybeSingle();
    return data?.email ?? null;
  } catch {
    return null;
  }
}
