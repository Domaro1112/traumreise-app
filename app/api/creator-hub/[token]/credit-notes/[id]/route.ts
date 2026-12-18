import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { creditNotePdf, creditNoteFilename } from '@/lib/creator-credit-notes-server';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string; id: string }> };

// GET – eigene Gutschrift als PDF
export async function GET(_req: Request, { params }: Params) {
  const { token, id } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });
  const supabase = createServerClient();
  const { data: note } = await supabase.from('creator_credit_notes').select('*').eq('id', id).eq('creator_id', profile.id).maybeSingle();
  if (!note) return NextResponse.json({ error: 'Gutschrift nicht gefunden.' }, { status: 404 });
  return new NextResponse(Buffer.from(creditNotePdf(note)), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${creditNoteFilename(note)}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
