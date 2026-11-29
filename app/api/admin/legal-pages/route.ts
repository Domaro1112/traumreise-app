import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest } from '@/lib/admin-auth';
import { LEGAL_PAGES } from '@/lib/legal-pages';
import { listLegalPagesAdmin, saveLegalPage, resetLegalPage } from '@/repositories/legal-pages';

const hint = (msg: string) => (/legal_pages/.test(msg) ? ' – bitte zuerst supabase/rechtstexte.sql im Supabase SQL Editor ausführen.' : '');

// GET /api/admin/legal-pages – alle Rechtstexte
export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  try {
    return NextResponse.json({ items: await listLegalPagesAdmin() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Fehler beim Laden.';
    return NextResponse.json({ error: msg + hint(msg) }, { status: 500 });
  }
}

// PUT /api/admin/legal-pages – { slug, title, content, stand }
export async function PUT(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  let body: { slug?: string; title?: string; content?: string; stand?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 }); }

  const page = LEGAL_PAGES.find(p => p.slug === body.slug);
  if (!page) return NextResponse.json({ error: 'Unbekannte Seite.' }, { status: 400 });
  if (!String(body.content ?? '').trim()) return NextResponse.json({ error: 'Der Text darf nicht leer sein.' }, { status: 400 });

  try {
    await saveLegalPage(page.slug, { title: body.title, content: body.content, stand: body.stand });
    revalidatePath(page.path);
    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Speichern fehlgeschlagen.';
    return NextResponse.json({ error: msg + hint(msg) }, { status: 500 });
  }
}

// DELETE /api/admin/legal-pages?slug=… – eigene Fassung löschen, Standardtext gilt wieder
export async function DELETE(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const page = LEGAL_PAGES.find(p => p.slug === request.nextUrl.searchParams.get('slug'));
  if (!page) return NextResponse.json({ error: 'Unbekannte Seite.' }, { status: 400 });
  try {
    await resetLegalPage(page.slug);
    revalidatePath(page.path);
    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Zurücksetzen fehlgeschlagen.';
    return NextResponse.json({ error: msg + hint(msg) }, { status: 500 });
  }
}
