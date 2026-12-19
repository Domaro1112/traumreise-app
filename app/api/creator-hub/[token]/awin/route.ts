import { NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken, loadPrograms, isValidAwinId, awinVerified } from '@/lib/creator-program';
import { sendCreatorAdminNotice } from '@/lib/email';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

// POST /api/creator-hub/[token]/awin – eigene Awin-ID und Programme mit Direktabrechnung speichern
// Body: { awin_publisher_id: "1234567" | "", direct_programs: ["check24"] }
export async function POST(request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile || !profile.partner_enabled) return NextResponse.json({ error: 'Nicht freigeschaltet.' }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const id = String(body?.awin_publisher_id ?? '').trim();
  if (id && !isValidAwinId(id)) {
    return NextResponse.json({ error: 'Die Awin-Publisher-ID besteht nur aus Ziffern, z. B. 1234567.' }, { status: 400 });
  }

  // Nur aktive Programme mit Direktabrechnung zulassen
  const allowed = new Set((await loadPrograms(true)).filter(p => p.active && p.settlement === 'direct').map(p => p.key));
  const direct = id
    ? Array.from(new Set<string>((Array.isArray(body?.direct_programs) ? body.direct_programs : []).map((k: unknown) => String(k)))).filter(k => allowed.has(k))
    : [];

  const supabase = createServerClient();
  // Prüfung durch ApeAround: Welche Freischaltungen sind für genau diese ID schon bestätigt?
  const { data: cur, error: curErr } = await supabase.from('creator_profiles')
    .select('awin_verified_programs, awin_verified_id, awin_check_requested_at').eq('id', profile.id).maybeSingle();
  const withCheck = !curErr && !!cur;
  const state = { awin_publisher_id: id || null, awin_verified_programs: cur?.awin_verified_programs ?? [], awin_verified_id: cur?.awin_verified_id ?? null };
  const verified = direct.filter(k => awinVerified(state, k));
  const open = direct.filter(k => !verified.includes(k));

  const patch: Record<string, unknown> = { awin_publisher_id: id || null, awin_direct_programs: direct };
  // Offene Prüfung merken (für die Admin-Benachrichtigung) – ohne offene Punkte wieder leeren
  if (withCheck) patch.awin_check_requested_at = open.length ? (cur?.awin_check_requested_at ?? new Date().toISOString()) : null;
  const { error } = await supabase.from('creator_profiles').update(patch).eq('id', profile.id);
  if (error) {
    const missing = /awin_publisher_id|awin_direct_programs/.test(error.message);
    return NextResponse.json({ error: missing ? 'Diese Funktion wird gerade eingerichtet. Bitte versuche es später noch einmal.' : 'Konnte nicht gespeichert werden.' }, { status: 500 });
  }

  // Neue Prüfung angefragt → kurze Mail an ApeAround
  if (withCheck && open.length && !cur?.awin_check_requested_at) {
    const labels = (await loadPrograms()).filter(p => open.includes(p.key)).map(p => p.label).join(', ');
    after(async () => {
      try {
        await sendCreatorAdminNotice({
          subject: `Awin-ID prüfen: ${profile.display_name}`,
          title: 'Eigene Awin-ID prüfen',
          intro: `${profile.display_name} hat eine eigene Awin-ID eingetragen und gibt an, bei ${labels} angenommen zu sein. Bitte prüfen und im Admin bestätigen. Bis dahin laufen die Klicks über deine Publisher-ID.`,
          rows: [['Creator', profile.display_name], ['Awin-ID', id], ['Partner', labels]],
          href: '/admin/creator-programm',
          button: 'Im Admin prüfen',
        });
      } catch { /* Mail ist optional */ }
    });
  }
  return NextResponse.json({ awin_publisher_id: id || null, direct_programs: direct, verified_programs: verified });
}
