import { createServerClient } from '@/lib/supabase/server';
import CreatorNoticesAdminClient from '@/components/admin/CreatorNotices/CreatorNoticesAdminClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Hinweise an Creator | ApeAround Admin' };

export default async function AdminCreatorNoticesPage() {
  let notices = [];
  let reads = [];
  let creators = [];
  let missing = false;
  try {
    const supabase = createServerClient();
    const [n, r, c, aw, del] = await Promise.all([
      supabase.from('creator_notices').select('id, title, body, audience, active, ends_at, created_at, updated_at').order('created_at', { ascending: false }).limit(100),
      supabase.from('creator_notice_reads').select('notice_id, creator_id, read_at'),
      supabase.from('creator_profiles').select('id, display_name, profile_image_url, status, partner_enabled').neq('status', 'archived').order('display_name'),
      // Spalten können je nach Ausbaustand noch fehlen
      supabase.from('creator_profiles').select('id, awin_publisher_id'),
      supabase.from('creator_profiles').select('id, deleted_at').not('deleted_at', 'is', null),
    ]);
    if (n.error) missing = true;
    notices = n.data ?? [];
    reads = r.error ? [] : r.data ?? [];
    const awin = new Map((aw.error ? [] : aw.data ?? []).map(a => [a.id, a.awin_publisher_id]));
    const gone = new Set((del.error ? [] : del.data ?? []).map(d => d.id));
    creators = (c.data ?? []).filter(p => !gone.has(p.id)).map(p => ({
      id: p.id, name: p.display_name, image: p.profile_image_url, partner: !!p.partner_enabled, awin: !!String(awin.get(p.id) ?? '').trim(),
    }));
  } catch { missing = true; }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#0F172A' }}>Hinweise an Creator</h1>
        <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#64748B', lineHeight: 1.6 }}>Kurze Mitteilungen, die Creator oben in ihrem Creator-Bereich sehen, bis sie „Verstanden“ antippen. Hier siehst du, wer sie schon bestätigt hat.</p>
      </div>
      {missing ? (
        <div style={{ padding: '16px 18px', borderRadius: '12px', background: '#FFFBEB', border: '1.5px solid #FDE68A', color: '#92400E', fontSize: '14px' }}>
          Bitte zuerst <code>supabase/creator-hinweise-awin.sql</code> in Supabase ausführen.
        </div>
      ) : (
        <CreatorNoticesAdminClient initialNotices={notices} initialReads={reads} creators={creators} />
      )}
    </div>
  );
}
