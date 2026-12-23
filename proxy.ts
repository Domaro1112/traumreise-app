import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest, NextFetchEvent } from 'next/server';

// ─────────────────────────────────────────────────────────────────────────────
// Combined proxy:
//   1. Refreshes the Supabase auth session so admin cookies stay valid.
//   2. Enforces the site-access guard (beta/preview protection).
//
// IMPORTANT (Supabase requirement): do not place any code between
// createServerClient() and supabase.auth.getUser() — they must be adjacent.
// ─────────────────────────────────────────────────────────────────────────────

// ── Wartungsmodus ───────────────────────────────────────────────────────────
// Wird im Admin unter Einstellungen → Sicherheit & Wartung geschaltet
// (Tabelle site_settings). Der Wert wird kurz zwischengespeichert, damit nicht
// jeder Seitenaufruf die Datenbank fragt – Änderungen wirken nach max. 30 s.
let maintenanceCache: { on: boolean; at: number } | null = null;
const MAINTENANCE_TTL = 30 * 1000;

async function isMaintenanceOn(): Promise<boolean> {
  if (maintenanceCache && Date.now() - maintenanceCache.at < MAINTENANCE_TTL) return maintenanceCache.on;
  let on = false;
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (url && key) {
      const res = await fetch(`${url}/rest/v1/site_settings?id=eq.default&select=maintenance_mode`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) {
        const rows = await res.json();
        on = !!rows?.[0]?.maintenance_mode;
      }
    }
  } catch {
    on = false; // Im Zweifel bleibt die Website erreichbar
  }
  maintenanceCache = { on, at: Date.now() };
  return on;
}

// ── Creator-Programm: Besuche über ?ref=<code> zählen ───────────────────────
// Es wird kein Cookie gesetzt. Gespeichert werden nur Creator, Seite und
// Gerätetyp – keine IP-Adresse, keine Kennung des Besuchers.
const REF_RE = /^[a-z0-9-]{2,30}$/;
const REF_BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|slack|headless|lighthouse|curl|wget|python/i;

async function recordCreatorVisit(code: string, path: string, ua: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !ua || REF_BOT_RE.test(ua)) return;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  try {
    const res = await fetch(`${url}/rest/v1/creator_profiles?ref_code=ilike.${encodeURIComponent(code)}&partner_enabled=eq.true&terms_accepted_at=not.is.null&select=id`, {
      headers, cache: 'no-store', signal: AbortSignal.timeout(2000),
    });
    const rows = res.ok ? await res.json() : [];
    if (!rows?.[0]?.id) return;
    const device = /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|iphone|android/i.test(ua) ? 'mobil' : 'computer';
    await fetch(`${url}/rest/v1/creator_visits`, {
      method: 'POST', headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify({ creator_id: rows[0].id, path: path.slice(0, 200), device }),
      signal: AbortSignal.timeout(2000),
    });
  } catch { /* Zählung ist optional */ }
}

export async function proxy(request: NextRequest, event?: NextFetchEvent) {
  // ── 0. Wartungsmodus ──────────────────────────────────────────────────────
  // Admin, Login, Impressum, Datenschutz und die Wartungsseite bleiben erreichbar.
  // Angemeldete Admins/Creator (Supabase-Cookie) sehen die Website normal.
  const path = request.nextUrl.pathname;
  // Impressum und Datenschutz müssen auch während der Wartung erreichbar sein.
  const exempt = path.startsWith('/admin') || ['/wartung', '/impressum', '/datenschutz'].includes(path)
    || path.startsWith('/creator-hub') || path.startsWith('/creator-onboarding');
  const loggedIn = request.cookies.getAll().some(c => c.name.startsWith('sb-'));
  if (!exempt && !loggedIn && await isMaintenanceOn()) {
    const res = NextResponse.rewrite(new URL('/wartung', request.url), { status: 503 });
    res.headers.set('Retry-After', '1800');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  // ── 1. Supabase session refresh ───────────────────────────────────────────
  let supabaseResponse = NextResponse.next({ request });

  try {
    const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Nur wenn ein Supabase-Login-Cookie existiert (= Admin/Creator eingeloggt).
    // Normale Besucher haben keins – so entfällt für sie die Anfrage an Supabase.
    const hasAuthCookie = request.cookies.getAll().some(c => c.name.startsWith('sb-'));

    if (url && anon && hasAuthCookie) {
      const supabase = createServerClient(url, anon, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            // Push refreshed tokens into the request so Server Components see them.
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            // Rebuild the response carrying the updated Set-Cookie headers.
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      });
      await supabase.auth.getUser();
    }
  } catch {
    // Env vars not set or Supabase unreachable – continue without session refresh.
  }

  // ── 1b. Hinweis für angemeldete Admins: Wartungsmodus ist an ────────────
  // Kurzlebiges Cookie, das der Balken oben (MaintenanceBanner) liest.
  if (loggedIn && await isMaintenanceOn()) {
    supabaseResponse.cookies.set('ape_maint', '1', { path: '/', sameSite: 'lax', maxAge: 120 });
  } else if (request.cookies.get('ape_maint')) {
    supabaseResponse.cookies.delete('ape_maint');
  }

  // ── 1c. Creator-Link (?ref=…) – nur zählen, kein Cookie ───────────────
  // Der Code bleibt in der Adresse (components/creator/RefCarry.jsx).
  // Gezählt wird nur der Einstieg von außen, nicht jeder Seitenwechsel.
  const ref = request.nextUrl.searchParams.get('ref')?.trim().toLowerCase();
  if (ref && REF_RE.test(ref)) {
    let internal = false;
    try { internal = new URL(request.headers.get('referer') ?? '').host === request.nextUrl.host; } catch {}
    if (!internal && request.headers.get('next-router-prefetch') !== '1' && request.headers.get('purpose') !== 'prefetch') {
      const visit = recordCreatorVisit(ref, path, request.headers.get('user-agent') ?? '');
      if (event?.waitUntil) event.waitUntil(visit); else await visit;
    }
  }

  // ── 2. Site-access guard (beta / invite-only protection) ─────────────────
  // Ausgeschaltet: Die Website ist öffentlich. Zum Wiedereinschalten in Vercel
  // die Umgebungsvariable SITE_ACCESS_GATE=on setzen und neu deployen.
  if (process.env.SITE_ACCESS_GATE === 'on') {
    const siteAccess = request.cookies.get('site_access');
    if (!siteAccess || siteAccess.value !== 'granted') {
      return NextResponse.redirect(new URL('/access', request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - /access  (login page itself)
     * - /api/*   (API routes — session is checked per-route via isAdminRequest)
     * - /_next/* (Next.js internals)
     * - Static files (favicon, sitemap, robots, llms.txt, /images/* und alle Dateien mit Bild-/Font-Endung)
     */
    '/((?!access|api|_next/static|_next/image|_next/data|images/|img/|favicon.ico|sitemap.xml|robots.txt|llms.txt|.*\\.(?:jpg|jpeg|png|webp|avif|gif|svg|ico|woff2?|ttf|txt)$).*)',
  ],
};
