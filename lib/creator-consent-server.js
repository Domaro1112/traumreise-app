import { createServerClient } from '@/lib/supabase/server';
import { IMAGE_RIGHTS_VERSION } from '@/lib/creator-consent';

/**
 * Letzte Bestätigung der Bildrechte (aktuelle Version) eines Creators.
 * @returns {Promise<{ acceptedAt: string|null, tableMissing: boolean }>}
 */
export async function imageRightsStatus(profileId) {
  if (!profileId) return { acceptedAt: null, tableMissing: false };
  try {
    const { data, error } = await createServerClient().from('creator_consents')
      .select('accepted_at').eq('creator_profile_id', profileId).eq('kind', 'image_rights').eq('version', IMAGE_RIGHTS_VERSION)
      .order('accepted_at', { ascending: false }).limit(1);
    if (error) return { acceptedAt: null, tableMissing: /creator_consents|does not exist|relation/i.test(error.message ?? '') };
    return { acceptedAt: data?.[0]?.accepted_at ?? null, tableMissing: false };
  } catch {
    return { acceptedAt: null, tableMissing: false };
  }
}

/** Alle Bestätigungen eines Creators (für den Admin). */
export async function listConsents(profileId) {
  try {
    const { data, error } = await createServerClient().from('creator_consents')
      .select('id, kind, version, text, context, ip, user_agent, accepted_at')
      .eq('creator_profile_id', profileId).order('accepted_at', { ascending: false });
    return error ? null : (data ?? []);
  } catch {
    return null;
  }
}
