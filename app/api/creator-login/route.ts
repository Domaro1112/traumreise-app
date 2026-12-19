import { NextRequest, NextResponse, after } from 'next/server';
import { createHash } from 'crypto';
import { createServerClient } from '@/lib/supabase/server';
import { visitorHash, clientIp, classifyUserAgent } from '@/lib/click-filter';
import { sendCreatorLoginLink } from '@/lib/email';
import { hubUrl, onboardingUrl } from '@/lib/creator-links';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/creator-login  { email, website (Honeypot) }
// Schickt den persönlichen Zugangslink an die hinterlegte Adresse eines Creators.
// Antwortet IMMER gleich – so lässt sich nicht herausfinden, wer Creator ist.
// Schutz: Honeypot, Bot-Erkennung, max. 5 Anfragen/Stunde je Gerät, 3 je Adresse.
// ─────────────────────────────────────────────────────────────────────────────

const MAX_PER_IP_HOUR = 5;
const MAX_PER_EMAIL_HOUR = 3;
const NEUTRAL = { ok: true, message: 'Falls diese Adresse bei uns hinterlegt ist, ist dein Zugangslink unterwegs. Schau in dein Postfach – auch im Spam-Ordner.' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const emailHash = (email: string) => createHash('sha256').update(`creator-login:${email}`).digest('hex');
const ilikeExact = (v: string) => v.replace(/[\\%_]/g, m => `\\${m}`);

type Profile = { id: string; display_name: string; status: string; onboarding_token: string | null; onboarding_token_expires_at: string | null };

export async function POST(request: NextRequest) {
  let body: { email?: unknown; website?: unknown } = {};
  try { body = await request.json(); } catch { /* leer */ }

  const email = String(body.email ?? '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: 'Bitte gib eine gültige E-Mail-Adresse ein.' }, { status: 400 });
  }
  // Honeypot oder Bot: so tun, als hätte alles geklappt
  const ua = request.headers.get('user-agent') ?? '';
  if (String(body.website ?? '').trim() || classifyUserAgent(ua).bot) return NextResponse.json(NEUTRAL);

  const supabase = createServerClient();
  const ipHash = visitorHash(clientIp(request.headers), ua);
  const eHash = emailHash(email);
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();

  // Missbrauchsschutz (fehlt die Tabelle noch, wird ohne Zählung weitergemacht)
  try {
    const [byIp, byMail] = await Promise.all([
      supabase.from('creator_login_requests').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gt('created_at', hourAgo),
      supabase.from('creator_login_requests').select('id', { count: 'exact', head: true }).eq('email_hash', eHash).gt('created_at', hourAgo),
    ]);
    if (!byIp.error && (byIp.count ?? 0) >= MAX_PER_IP_HOUR) {
      return NextResponse.json({ error: 'Du hast gerade schon mehrere Links angefordert. Bitte versuch es in einer Stunde noch einmal.' }, { status: 429 });
    }
    if (!byMail.error && (byMail.count ?? 0) >= MAX_PER_EMAIL_HOUR) return NextResponse.json(NEUTRAL);
    await supabase.from('creator_login_requests').insert({ ip_hash: ipHash, email_hash: eHash });
  } catch (err) {
    console.error('[creator-login rate-limit]', err);
  }

  // Versand nach der Antwort: gleiche Antwortzeit, egal ob die Adresse existiert
  after(async () => {
    try {
      const fields = 'id, display_name, status, onboarding_token, onboarding_token_expires_at';
      const pattern = ilikeExact(email);
      const [direct, apps] = await Promise.all([
        supabase.from('creator_profiles').select(fields).ilike('contact_email', pattern),
        supabase.from('creator_applications').select('id').ilike('email', pattern),
      ]);
      const found = new Map<string, Profile>();
      for (const p of (direct.data ?? []) as Profile[]) found.set(p.id, p);
      const appIds = (apps.data ?? []).map((a: { id: string }) => a.id);
      if (appIds.length) {
        const { data } = await supabase.from('creator_profiles').select(fields).in('application_id', appIds).or('contact_email.is.null,contact_email.eq.');
        for (const p of (data ?? []) as Profile[]) found.set(p.id, p);
      }

      for (const p of found.values()) {
        if (!p.onboarding_token) continue;
        if (p.status === 'published') {
          await sendCreatorLoginLink(email, p.display_name, hubUrl(p.onboarding_token), 'hub');
        } else if (!['rejected', 'archived'].includes(p.status)
          && p.onboarding_token_expires_at && new Date(p.onboarding_token_expires_at) > new Date()) {
          await sendCreatorLoginLink(email, p.display_name, onboardingUrl(p.onboarding_token), 'onboarding');
        }
      }

      // Alte Zähl-Einträge aufräumen (älter als 24 Stunden)
      await supabase.from('creator_login_requests').delete().lt('created_at', new Date(Date.now() - 86400_000).toISOString());
    } catch (err) {
      console.error('[creator-login send]', err);
    }
  });

  return NextResponse.json(NEUTRAL);
}
