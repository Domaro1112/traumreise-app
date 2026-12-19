import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { creatorEmail } from '@/lib/creator-links';
import { deletionBalance } from '@/lib/creator-deletion-server';
import { sendCreatorDeletionRequested, sendCreatorAdminNotice } from '@/lib/email';
import { revalidateCreatorPages } from '@/lib/creator-revalidate';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ token: string }> };

// GET – Stand für den Löschdialog (Guthaben, offene Auszahlung)
export async function GET(_request: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  return NextResponse.json({ name: profile.display_name, ...(await deletionBalance(profile.id)) }, { headers: { 'Cache-Control': 'no-store' } });
}

// POST { confirmName, reason, acceptLapse } – Löschung beantragen; Profil geht sofort offline
export async function POST(request: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });

  let body: { confirmName?: string; reason?: string; acceptLapse?: boolean } = {};
  try { body = await request.json(); } catch { /* leer */ }

  const norm = (s: unknown) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (norm(body.confirmName) !== norm(profile.display_name)) {
    return NextResponse.json({ error: `Bitte gib zur Bestätigung deinen Namen genau so ein: ${profile.display_name}` }, { status: 400 });
  }
  const bal = await deletionBalance(profile.id);
  if (bal.mustPayoutFirst) {
    return NextResponse.json({ error: `Du hast noch ${bal.available.toFixed(2).replace('.', ',')} € Guthaben. Bitte fordere es zuerst unter „Geld“ an – danach kannst du die Löschung beantragen.`, mustPayoutFirst: true }, { status: 409 });
  }
  if (bal.lapses > 0 && body.acceptLapse !== true) {
    return NextResponse.json({ error: 'Bitte bestätige, dass dein restliches Guthaben verfällt.' }, { status: 400 });
  }
  const reason = String(body.reason ?? '').trim().slice(0, 1000) || null;

  const supabase = createServerClient();
  const { data: row } = await supabase.from('creator_profiles').select('slug, contact_email, application_id').eq('id', profile.id).maybeSingle();
  const { error } = await supabase.from('creator_profiles').update({
    deletion_requested_at: new Date().toISOString(),
    deletion_reason: reason,
    status: 'archived',
    updated_at: new Date().toISOString(),
  }).eq('id', profile.id);
  if (error) {
    if (/deletion_/i.test(error.message)) return NextResponse.json({ error: 'Die Löschung kann gerade nicht beantragt werden. Bitte schreib uns kurz per E-Mail.' }, { status: 503 });
    return NextResponse.json({ error: 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.' }, { status: 500 });
  }
  revalidateCreatorPages(row?.slug);

  after(async () => {
    try {
      const email = row ? await creatorEmail(row) : null;
      await Promise.all([
        email ? sendCreatorDeletionRequested(email, profile.display_name, { lapses: bal.lapses, payoutOpen: bal.requested > 0 }) : Promise.resolve(),
        sendCreatorAdminNotice({
          subject: `Löschantrag: ${profile.display_name}`,
          title: 'Ein Creator möchte sein Profil löschen',
          intro: `${profile.display_name} hat die Löschung des Profils beantragt. Das Profil ist bereits offline. Bitte innerhalb von 30 Tagen löschen.`,
          rows: [
            ['Creator', profile.display_name],
            ['Grund', reason],
            ['Offene Auszahlung', bal.requested > 0 ? `${bal.requested.toFixed(2).replace('.', ',')} € – bitte vor dem Löschen überweisen` : null],
            ['Verfällt', bal.lapses > 0 ? `${bal.lapses.toFixed(2).replace('.', ',')} €` : null],
          ],
          href: `/admin/creator-profiles/${profile.id}`,
          button: 'Profil im Admin öffnen',
        }),
      ]);
    } catch (err) { console.error('[creator deletion mail]', err); }
  });

  return NextResponse.json({ ok: true });
}
