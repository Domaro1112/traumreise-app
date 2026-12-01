import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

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

export async function proxy(request: NextRequest) {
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
     * - Static files (favicon, sitemap, robots, /images/* und alle Dateien mit Bild-/Font-Endung)
     */
    '/((?!access|api|_next/static|_next/image|_next/data|images/|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:jpg|jpeg|png|webp|avif|gif|svg|ico|woff2?|ttf)$).*)',
  ],
};
