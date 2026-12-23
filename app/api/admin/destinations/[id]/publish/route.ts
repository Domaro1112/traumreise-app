import { NextRequest, NextResponse, after } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { publishDestination } from '@/repositories/destinations-cms';
import { pingIndexNow } from '@/lib/seo/indexnow';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/admin/destinations/[id]/publish
export async function POST(request: NextRequest, { params }: RouteParams) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  try {
    const { id } = await params;
    const destination = await publishDestination(id);
    // Neues Reiseziel sofort an Bing melden (IndexNow)
    if (destination?.slug) after(() => pingIndexNow([`/reiseziele/${destination.slug}`, '/reiseziele']));
    return NextResponse.json({ destination });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unbekannter Fehler.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
