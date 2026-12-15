import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string; id: string }> };

// DELETE – eigenes Video entfernen (auch wenn es schon online ist)
export async function DELETE(_req: Request, { params }: Params) {
  const { token, id } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Video nicht gefunden.' }, { status: 404 });

  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_videos').delete()
    .eq('id', id).eq('creator_profile_id', profile.id).select('id, status, destination_slug');
  if (error) return NextResponse.json({ error: 'Video konnte nicht entfernt werden.' }, { status: 500 });
  if (!data?.length) return NextResponse.json({ error: 'Video nicht gefunden.' }, { status: 404 });
  // War das Video online, Seiten sofort aktualisieren
  const row = data[0];
  if (row.status === 'published') {
    try {
      if (profile.slug) revalidatePath(`/creator/${profile.slug}`);
      if (row.destination_slug) revalidatePath(`/reiseziele/${row.destination_slug}`);
    } catch {}
  }
  return NextResponse.json({ success: true });
}
