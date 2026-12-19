import { createServerClient } from '@/lib/supabase/server';
import CreatorFeedbackAdminClient from '@/components/admin/CreatorFeedback/CreatorFeedbackAdminClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Creator-Feedback | ApeAround Admin' };

export default async function AdminCreatorFeedbackPage() {
  let items = [];
  let missing = false;
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('creator_feedback')
      .select('id, kind, message, screenshot_url, status, admin_reply, replied_at, created_at, updated_at, creator_profile_id, creator_profiles(display_name, slug, profile_image_url)')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) missing = true;
    items = data ?? [];
  } catch { missing = true; }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#0F172A' }}>Creator-Feedback</h1>
        <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#64748B' }}>Ideen, Verbesserungen, Probleme und Lob aus dem Creator-Bereich. Antworten gehen per E-Mail an den Creator.</p>
      </div>
      {missing ? (
        <div style={{ padding: '16px 18px', borderRadius: '12px', background: '#FFFBEB', border: '1.5px solid #FDE68A', color: '#92400E', fontSize: '14px' }}>
          Bitte zuerst <code>supabase/creator-loeschung-feedback.sql</code> in Supabase ausführen.
        </div>
      ) : (
        <CreatorFeedbackAdminClient initialItems={items} />
      )}
    </div>
  );
}
