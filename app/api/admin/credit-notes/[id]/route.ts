import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { creditNotePdf, creditNoteFilename } from '@/lib/creator-credit-notes-server';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

// GET – Gutschrift als PDF (Admin)
export async function GET(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  const supabase = createServerClient();
  const { data: note } = await supabase.from('creator_credit_notes').select('*').eq('id', id).maybeSingle();
  if (!note) return NextResponse.json({ error: 'Gutschrift nicht gefunden.' }, { status: 404 });
  return new NextResponse(Buffer.from(creditNotePdf(note)), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${creditNoteFilename(note)}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
