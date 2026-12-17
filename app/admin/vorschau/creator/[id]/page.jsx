import { redirect } from 'next/navigation';
import { createAuthClient } from '@/lib/supabase/auth-server';
import { isAdminUser } from '@/lib/admin-auth';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import CreatorProfileScreen from '@/components/creator/CreatorProfileScreen';

// Admin-Vorschau einer Creator-Seite – zeigt auch Entwürfe und eingereichte Profile.
// Liegt unter /admin (noindex) und ohne Admin-Menü, damit die Seite wie live aussieht.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Vorschau Creator-Profil | ApeAround Admin' };

export default async function CreatorProfilePreviewPage({ params, searchParams }) {
  let user = null;
  try {
    const supabase = await createAuthClient();
    const { data } = await supabase.auth.getUser();
    user = data.user ?? null;
  } catch {
    redirect('/admin/login');
  }
  if (!user) redirect('/admin/login');
  if (!isAdminUser(user)) return <AdminAccessDenied email={user.email} />;

  const { id } = await params;
  const sp = (await searchParams) ?? {};
  return <CreatorProfileScreen previewId={id} withPending={sp.aenderungen === '1'} />;
}
