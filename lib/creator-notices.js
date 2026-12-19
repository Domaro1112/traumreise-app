import 'server-only';
import { createServerClient } from '@/lib/supabase/server';

// ─────────────────────────────────────────────────────────────────────────────
// Hinweise an Creator (supabase/creator-hinweise-awin.sql)
// Erscheinen oben im Creator-Bereich, bis der Creator „Verstanden“ antippt.
// ─────────────────────────────────────────────────────────────────────────────

/** Gehört der Creator zur Zielgruppe des Hinweises? */
export function inAudience(audience, profile) {
  if (audience === 'partner') return !!profile?.partner_enabled;
  if (audience === 'awin') return !!String(profile?.awin_publisher_id ?? '').trim();
  return true;
}

const isLive = n => n.active && (!n.ends_at || new Date(n.ends_at) > new Date());

/** Offene Hinweise für diesen Creator (aktiv, passend, noch nicht bestätigt). */
export async function noticesForCreator(profile) {
  if (!profile?.id) return [];
  try {
    const supabase = createServerClient();
    const [{ data: list, error }, { data: reads }] = await Promise.all([
      supabase.from('creator_notices').select('id, title, body, audience, active, ends_at, created_at')
        .eq('active', true).order('created_at', { ascending: false }).limit(20),
      supabase.from('creator_notice_reads').select('notice_id').eq('creator_id', profile.id),
    ]);
    if (error) return []; // Tabelle fehlt noch
    const read = new Set((reads ?? []).map(r => r.notice_id));
    return (list ?? [])
      .filter(n => isLive(n) && !read.has(n.id) && inAudience(n.audience, profile))
      .map(n => ({ id: n.id, title: n.title, body: n.body, created_at: n.created_at }));
  } catch {
    return [];
  }
}

/** Creator bestätigt einen Hinweis. Nur für Hinweise, die er auch sehen darf. */
export async function markNoticeRead(noticeId, profile) {
  const supabase = createServerClient();
  const { data: n } = await supabase.from('creator_notices').select('id, audience, active, ends_at').eq('id', noticeId).maybeSingle();
  if (!n || !inAudience(n.audience, profile)) return false;
  const { error } = await supabase.from('creator_notice_reads')
    .upsert({ notice_id: noticeId, creator_id: profile.id }, { onConflict: 'notice_id,creator_id', ignoreDuplicates: true });
  return !error;
}
