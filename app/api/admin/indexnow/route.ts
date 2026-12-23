import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { pingIndexNow } from '@/lib/seo/indexnow';
import sitemap from '@/app/sitemap';

export const dynamic = 'force-dynamic';

// POST /api/admin/indexnow – alle Seiten aus der Sitemap auf einmal melden (Admin-Knopf)
export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  try {
    const entries = await sitemap();
    const urls = (entries ?? []).map((e: { url?: string }) => e?.url).filter(Boolean) as string[];
    const result = await pingIndexNow(urls, { force: true });
    if (!result.sent) {
      return NextResponse.json({ error: `Meldung nicht angenommen${result.status ? ` (Antwort ${result.status})` : ''}. Bitte später erneut versuchen.`, total: urls.length }, { status: 502 });
    }
    return NextResponse.json({ ok: true, sent: result.sent, total: urls.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unbekannter Fehler.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
