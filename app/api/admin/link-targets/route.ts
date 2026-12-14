import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';

// Liste aller internen Linkziele für die Verlinkungs-Hilfe im Admin:
// veröffentlichte Blogartikel, Reiseziele und die wichtigsten Themenseiten.
const PAGES = [
  { title: 'Startseite', path: '/' },
  { title: 'Reiseziele – Übersicht', path: '/reiseziele' },
  { title: 'Reiseblog – Übersicht', path: '/reiseblog' },
  { title: 'Reisefinder', path: '/finder' },
  { title: 'Inspiration', path: '/inspiration' },
  { title: 'Mietwagen', path: '/mietwagen' },
  { title: 'Campingurlaub', path: '/campingurlaub' },
  { title: 'Koffer & Gepäck', path: '/koffer-gepaeck' },
  { title: 'Ferienparks', path: '/ferienparks' },
  { title: 'Motorradurlaub', path: '/motorradurlaub' },
  { title: 'Motorradurlaub planen', path: '/motorradurlaub/planen' },
  { title: 'Urlaub für Alleinerziehende', path: '/urlaub-fuer-alleinerziehende' },
  { title: 'Ferienparks für Alleinerziehende – Vergleich', path: '/urlaub-fuer-alleinerziehende/ferienparks-vergleich' },
  { title: 'So funktioniert’s', path: '/so-funktionierts' },
  { title: 'Creator werden', path: '/creator-werden' },
];

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const supabase = createServerClient();
  const [blog, dest] = await Promise.all([
    supabase.from('blog_articles').select('slug, title').eq('status', 'published'),
    supabase.from('destinations').select('slug, name, country').eq('status', 'published'),
  ]);

  const targets = [
    ...(dest.data ?? []).filter(d => d.slug).map(d => ({
      type: 'reiseziel', title: d.name || d.slug, sub: d.country || '', path: `/reiseziele/${d.slug}`,
    })),
    ...(blog.data ?? []).filter(a => a.slug).map(a => ({
      type: 'blog', title: a.title || a.slug, sub: '', path: `/reiseblog/${a.slug}`,
    })),
    ...PAGES.map(p => ({ type: 'seite', title: p.title, sub: '', path: p.path })),
  ];
  return NextResponse.json({ targets }, { headers: { 'Cache-Control': 'no-store' } });
}
