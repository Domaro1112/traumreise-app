import 'server-only';
import { createServerClient } from '@/lib/supabase/server';

const FIELDS = 'id, question, asker_name, answer, published_at, submission_id';

/**
 * Freigegebene Fragen und Antworten eines Creators. Mit submissionId nur die
 * Fragen zu diesem Beitrag, sonst alle (neueste zuerst). Fehlt die Tabelle → [].
 */
export async function loadPublishedQuestions({ profileId, submissionId = null, limit = 30 } = {}) {
  if (!profileId) return [];
  try {
    const supabase = createServerClient();
    let q = supabase.from('creator_questions').select(FIELDS)
      .eq('creator_profile_id', profileId).eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false }).limit(limit);
    if (submissionId) q = q.eq('submission_id', submissionId);
    const { data, error } = await q;
    return error ? [] : (data ?? []);
  } catch {
    return [];
  }
}

/** Strukturierte Daten (FAQPage) – nur mit mindestens einer Antwort. */
export function questionsJsonLd(questions, { name, url } = {}) {
  const list = (questions ?? []).filter(q => q.question && q.answer);
  if (!list.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    ...(url ? { url } : {}),
    ...(name ? { name } : {}),
    mainEntity: list.slice(0, 20).map(q => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}
