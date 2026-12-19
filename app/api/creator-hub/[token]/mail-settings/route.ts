import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { creatorEmail } from '@/lib/creator-links';
import { startDoubleOptIn } from '@/lib/newsletter/doi';
import { clientIp } from '@/lib/click-filter';

// ─────────────────────────────────────────────────────────────────────────────
// E-Mail-Einstellungen im Creator-Bereich
//  GET  – Stand: Creator-Rundmails an/aus, Newsletter-Status
//  POST – { action: 'program', on: boolean }  Creator-Rundmails ein-/ausschalten
//         { action: 'newsletter' }            Newsletter mit Double-Opt-in anmelden
// ─────────────────────────────────────────────────────────────────────────────

const CREATOR_CONSENT =
  'Im Creator-Bereich mit „Newsletter abonnieren“ eingewilligt, den ApeAround-Newsletter mit Reiseideen, Tipps und Angeboten per E-Mail zu erhalten. ' +
  'Abmeldung jederzeit möglich. Die Anmeldung wird erst nach Bestätigung per E-Mail aktiv.';

type Ctx = { params: Promise<{ token: string }> };

async function load(token: string) {
  const profile = await profileByHubToken(token);
  if (!profile) return null;
  const supabase = createServerClient();
  const { data } = await supabase.from('creator_profiles').select('contact_email, application_id').eq('id', profile.id).maybeSingle();
  const email = data ? await creatorEmail(data) : null;
  return { profile, email: email?.trim().toLowerCase() || null };
}

function maskEmail(e: string) {
  const [name, domain] = e.split('@');
  if (!domain) return e;
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(1, Math.min(6, name.length - 2)))}@${domain}`;
}

async function state(profileId: string, email: string | null) {
  const supabase = createServerClient();
  const prog = await supabase.from('creator_profiles').select('program_mails_opt_out_at').eq('id', profileId).maybeSingle();
  let newsletter: 'confirmed' | 'pending' | 'none' = 'none';
  if (email) {
    const { data: sub } = await supabase.from('newsletter_subscribers').select('status').eq('email', email).maybeSingle();
    if (sub?.status === 'confirmed') newsletter = 'confirmed';
    else if (sub?.status === 'pending') newsletter = 'pending';
  }
  return {
    email: email ? maskEmail(email) : null,
    programMails: prog.error ? true : !prog.data?.program_mails_opt_out_at,
    programMissing: !!prog.error,
    newsletter,
  };
}

export async function GET(_request: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const ctx = await load(token);
  if (!ctx) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  return NextResponse.json(await state(ctx.profile.id, ctx.email), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const ctx = await load(token);
  if (!ctx) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  let body: { action?: string; on?: boolean } = {};
  try { body = await request.json(); } catch { /* leer */ }
  const supabase = createServerClient();

  if (body.action === 'program') {
    const { error } = await supabase.from('creator_profiles')
      .update({ program_mails_opt_out_at: body.on ? null : new Date().toISOString() })
      .eq('id', ctx.profile.id);
    if (error) return NextResponse.json({ error: 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.' }, { status: 500 });
    return NextResponse.json(await state(ctx.profile.id, ctx.email));
  }

  if (body.action === 'newsletter') {
    if (!ctx.email) return NextResponse.json({ error: 'Bei deinem Profil ist keine E-Mail-Adresse hinterlegt.' }, { status: 400 });
    try {
      const r = await startDoubleOptIn({
        email: ctx.email, source: 'creator-hub', consentText: CREATOR_CONSENT,
        ip: clientIp(request.headers), userAgent: request.headers.get('user-agent'),
      });
      if (r.status === 'pending' && !r.mailSent) {
        return NextResponse.json({ error: 'Die Bestätigungsmail konnte gerade nicht verschickt werden. Bitte versuch es später noch einmal.' }, { status: 502 });
      }
    } catch (err) {
      console.error('[creator-hub newsletter]', err);
      return NextResponse.json({ error: 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.' }, { status: 500 });
    }
    return NextResponse.json(await state(ctx.profile.id, ctx.email));
  }

  return NextResponse.json({ error: 'Unbekannte Aktion.' }, { status: 400 });
}
