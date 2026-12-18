import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken, MIN_PAYOUT, round2 } from '@/lib/creator-program';
import { billingComplete, isMissingBillingTables } from '@/lib/creator-billing';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

// POST /api/creator-hub/[token]/payout – Auszahlung des bestätigten Guthabens anfordern
export async function POST(_request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile || !profile.partner_enabled || !profile.terms_accepted_at) return NextResponse.json({ error: 'Nicht freigeschaltet.' }, { status: 403 });

  const supabase = createServerClient();
  // Für die Gutschrift brauchen wir Anschrift, Steuernummer und IBAN
  const { data: billing, error: bErr } = await supabase.from('creator_billing').select('*').eq('creator_id', profile.id).maybeSingle();
  if (!(bErr && isMissingBillingTables(bErr)) && !billingComplete(billing)) {
    return NextResponse.json({ error: 'Bitte trag zuerst deine Auszahlungsdaten ein (Anschrift, Steuernummer, IBAN).', needsBilling: true }, { status: 400 });
  }
  const { data: open } = await supabase.from('creator_payouts').select('id').eq('creator_id', profile.id).eq('status', 'requested').limit(1);
  if (open?.length) return NextResponse.json({ error: 'Es läuft bereits eine Auszahlung.' }, { status: 409 });

  const { data: comms, error } = await supabase
    .from('creator_commissions')
    .select('id, creator_amount')
    .eq('creator_id', profile.id).eq('status', 'approved').is('payout_id', null);
  if (error) return NextResponse.json({ error: 'Fehler beim Laden.' }, { status: 500 });

  const amount = round2((comms ?? []).reduce((s, c) => s + Number(c.creator_amount), 0));
  if (amount < MIN_PAYOUT) {
    return NextResponse.json({ error: `Eine Auszahlung ist ab ${MIN_PAYOUT} € möglich.` }, { status: 400 });
  }

  const { data: payout, error: insErr } = await supabase
    .from('creator_payouts').insert({ creator_id: profile.id, amount }).select('id, amount, status, requested_at').single();
  // Doppelklick / zwei gleichzeitige Anfragen: die Datenbank lässt nur eine offene Auszahlung zu
  if (insErr?.code === '23505') return NextResponse.json({ error: 'Es läuft bereits eine Auszahlung.' }, { status: 409 });
  if (insErr || !payout) return NextResponse.json({ error: 'Auszahlung konnte nicht angelegt werden.' }, { status: 500 });

  await supabase.from('creator_commissions').update({ payout_id: payout.id }).in('id', (comms ?? []).map(c => c.id));
  return NextResponse.json({ payout });
}
