import { createServerClient } from '@/lib/supabase/server';
import { loadPrograms, round2 } from '@/lib/creator-program';
import CreatorProgramClient from '@/components/admin/CreatorProgram/CreatorProgramClient';
import { lastAwinSync } from '@/lib/creator-awin-sync';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Creator-Programm | ApeAround Admin' };

export default async function AdminCreatorProgramPage() {
  let creators = [];
  let commissions = [];
  let payouts = [];
  let programs = [];
  let setupMissing = false;
  let billing = {};
  let creditNotes = [];
  let awinCheckMissing = false;

  try {
    const supabase = createServerClient();
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const [profRes, commRes, payRes, clickRes, visitRes, progs, awinRes] = await Promise.all([
      supabase.from('creator_profiles')
        .select('id, slug, display_name, status, profile_image_url, contact_email, social_links, ref_code, partner_enabled, commission_share, program_shares, terms_accepted_at')
        .neq('status', 'archived').order('display_name'),
      supabase.from('creator_commissions').select('*').order('booked_at', { ascending: false }).limit(500),
      supabase.from('creator_payouts').select('*').order('requested_at', { ascending: false }).limit(200),
      supabase.from('affiliate_clicks').select('creator_id').not('creator_id', 'is', null).eq('is_bot', false).gte('created_at', since).limit(50000),
      supabase.from('creator_visits').select('creator_id').gte('created_at', since).limit(50000),
      loadPrograms(true),
      // Eigene Awin-ID (Direktabrechnung) – separat, falls die Spalten noch fehlen
      supabase.from('creator_profiles').select('id, awin_publisher_id, awin_direct_programs'),
    ]);
    const awin = new Map((awinRes.error ? [] : awinRes.data ?? []).map(a => [a.id, a]));
    // Prüfung durch ApeAround (supabase/creator-hinweise-awin.sql) – fehlt evtl. noch
    const vfRes = await supabase.from('creator_profiles').select('id, awin_verified_programs, awin_verified_id, awin_check_requested_at');
    const verify = new Map((vfRes.error ? [] : vfRes.data ?? []).map(a => [a.id, a]));
    awinCheckMissing = !!vfRes.error;
    if (profRes.error && /ref_code|partner_enabled/.test(profRes.error.message)) setupMissing = true;
    if (commRes.error) setupMissing = true;

    const clicks = new Map();
    for (const c of clickRes.data ?? []) clicks.set(c.creator_id, (clicks.get(c.creator_id) ?? 0) + 1);
    const visits = new Map();
    for (const v of visitRes.data ?? []) visits.set(v.creator_id, (visits.get(v.creator_id) ?? 0) + 1);
    commissions = commRes.data ?? [];
    payouts = payRes.data ?? [];
    programs = progs;

    creators = (profRes.data ?? []).map(p => {
      const mine = commissions.filter(c => c.creator_id === p.id);
      return {
        ...p,
        commission_share: Number(p.commission_share ?? 0),
        program_shares: p.program_shares ?? {},
        awin_publisher_id: awin.get(p.id)?.awin_publisher_id ?? null,
        awin_direct_programs: awin.get(p.id)?.awin_direct_programs ?? [],
        awin_verified_programs: verify.get(p.id)?.awin_verified_programs ?? [],
        awin_verified_id: verify.get(p.id)?.awin_verified_id ?? null,
        clicks30: clicks.get(p.id) ?? 0,
        visits30: visits.get(p.id) ?? 0,
        pending: round2(mine.filter(c => c.status === 'pending').reduce((s, c) => s + Number(c.creator_amount), 0)),
        open: round2(mine.filter(c => c.status === 'approved' && !c.payout_id).reduce((s, c) => s + Number(c.creator_amount), 0)),
      };
    }).sort((a, b) => Number(b.partner_enabled) - Number(a.partner_enabled) || (a.status === 'published' ? -1 : 1) - (b.status === 'published' ? -1 : 1));
  } catch {
    setupMissing = true;
  }

  // Gutschriften und Auszahlungsdaten – Tabellen fehlen evtl. noch
  try {
    const supabase = createServerClient();
    const [b, n] = await Promise.all([
      supabase.from('creator_billing').select('creator_id, full_name, street, zip, city, vat_status, tax_number, vat_id, account_holder, iban, updated_at'),
      supabase.from('creator_credit_notes').select('id, number, payout_id, issued_at, gross, sent_at, sent_to'),
    ]);
    billing = Object.fromEntries((b.error ? [] : b.data ?? []).map(r => [r.creator_id, r]));
    creditNotes = n.error ? [] : n.data ?? [];
  } catch {}

  const lastSync = await lastAwinSync();

  return (
    <CreatorProgramClient
      initialCreators={creators}
      initialCommissions={commissions}
      initialPayouts={payouts}
      billing={billing}
      initialCreditNotes={creditNotes}
      initialPrograms={programs}
      awinReady={Boolean(process.env.AWIN_API_TOKEN)}
      initialLastSync={lastSync}
      setupMissing={setupMissing}
      awinCheckMissing={awinCheckMissing}
    />
  );
}
