import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { getCachedAffiliateSettings } from '@/repositories/affiliate-settings';
import {
  loadPrograms, clearProgramCache, shareFor, round2, normalizeRefCode, isValidRefCode,
  type ProgramShares,
} from '@/lib/creator-program';

export const dynamic = 'force-dynamic';

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const toNum = (v: unknown) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};
const clampShare = (v: unknown) => {
  const n = toNum(v);
  return Number.isNaN(n) ? NaN : Math.min(100, Math.max(0, round2(n)));
};
const COMMISSION_STATUS = ['pending', 'approved', 'declined'];

// POST /api/admin/creator-program  { action: …, … }
export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return bad('Nicht autorisiert.', 401);
  const body = await request.json().catch(() => ({}));
  const supabase = createServerClient();

  try {
    switch (body.action) {
      // ── Creator: Freischaltung, Ref-Code, Beteiligung ──────────────────────
      case 'updateCreator': {
        const id = String(body.id ?? '');
        if (!id) return bad('Creator fehlt.');
        const patch: Record<string, unknown> = {};

        if ('partner_enabled' in body) {
          patch.partner_enabled = !!body.partner_enabled;
          if (body.partner_enabled) patch.partner_enabled_at = new Date().toISOString();
        }
        if ('commission_share' in body) {
          const share = clampShare(body.commission_share);
          if (Number.isNaN(share)) return bad('Beteiligung muss eine Zahl zwischen 0 und 100 sein.');
          patch.commission_share = share;
        }
        if ('program_shares' in body) {
          const clean: ProgramShares = {};
          for (const [key, v] of Object.entries((body.program_shares ?? {}) as ProgramShares)) {
            const share = v?.share === null || v?.share === undefined || String(v.share).trim() === '' ? null : clampShare(v.share);
            if (share !== null && Number.isNaN(share)) return bad(`Beteiligung für ${key} ist keine Zahl.`);
            clean[key] = { enabled: v?.enabled !== false, share };
          }
          patch.program_shares = clean;
        }
        if ('ref_code' in body) {
          const code = normalizeRefCode(body.ref_code);
          if (!isValidRefCode(code)) return bad('Der Ref-Code braucht 2–30 Zeichen: Kleinbuchstaben, Zahlen oder Bindestrich.');
          const { data: taken } = await supabase.from('creator_profiles').select('id').ilike('ref_code', code).neq('id', id).limit(1);
          if (taken?.length) return bad('Dieser Ref-Code ist schon vergeben.');
          patch.ref_code = code;
        }
        if (patch.partner_enabled) {
          const { data: cur } = await supabase.from('creator_profiles').select('ref_code').eq('id', id).single();
          if (!cur?.ref_code && !patch.ref_code) return bad('Bitte zuerst einen Ref-Code festlegen.');
        }

        const { data, error } = await supabase.from('creator_profiles').update(patch).eq('id', id)
          .select('id, ref_code, partner_enabled, commission_share, program_shares').single();
        if (error) return bad(error.message, 500);
        return NextResponse.json({ creator: data });
      }

      // ── Buchung von Hand eintragen ────────────────────────────────────────
      case 'addCommission': {
        const amount = toNum(body.partner_commission);
        if (Number.isNaN(amount) || amount <= 0) return bad('Bitte die Provision des Partners in Euro angeben.');
        const { data: creator } = await supabase.from('creator_profiles')
          .select('id, commission_share, program_shares').eq('id', String(body.creator_id ?? '')).single();
        if (!creator) return bad('Creator nicht gefunden.');
        const programKey = body.program_key ? String(body.program_key) : null;
        const share = shareFor(creator, programKey) ?? 0;
        const status = COMMISSION_STATUS.includes(body.status) ? body.status : 'pending';
        const bookedAt = body.booked_at ? new Date(body.booked_at) : new Date();
        const { data, error } = await supabase.from('creator_commissions').insert({
          creator_id: creator.id, program_key: programKey, source: 'manual', status,
          booked_at: Number.isNaN(bookedAt.getTime()) ? new Date().toISOString() : bookedAt.toISOString(),
          partner_commission: round2(amount), share_percent: share, creator_amount: round2(amount * share / 100),
          note: body.note ? String(body.note).slice(0, 300) : null,
        }).select('*').single();
        if (error) return bad(error.message, 500);
        return NextResponse.json({ commission: data });
      }

      case 'updateCommission': {
        const { data: cur } = await supabase.from('creator_commissions').select('*').eq('id', String(body.id ?? '')).single();
        if (!cur) return bad('Buchung nicht gefunden.', 404);
        const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if (body.status) {
          if (!COMMISSION_STATUS.includes(body.status)) return bad('Unbekannter Status.');
          patch.status = body.status;
        }
        let commission = Number(cur.partner_commission);
        let share = Number(cur.share_percent);
        if ('partner_commission' in body) {
          commission = toNum(body.partner_commission);
          if (Number.isNaN(commission) || commission < 0) return bad('Provision ist keine Zahl.');
          patch.partner_commission = round2(commission);
        }
        if ('share_percent' in body) {
          share = clampShare(body.share_percent);
          if (Number.isNaN(share)) return bad('Anteil ist keine Zahl.');
          patch.share_percent = share;
        }
        patch.creator_amount = round2(commission * share / 100);
        const { data, error } = await supabase.from('creator_commissions').update(patch).eq('id', cur.id).select('*').single();
        if (error) return bad(error.message, 500);
        return NextResponse.json({ commission: data });
      }

      case 'deleteCommission': {
        const { error } = await supabase.from('creator_commissions').delete().eq('id', String(body.id ?? '')).eq('source', 'manual').is('payout_id', null);
        if (error) return bad(error.message, 500);
        return NextResponse.json({ ok: true });
      }

      // ── Auszahlungen ──────────────────────────────────────────────────────
      case 'updatePayout': {
        const id = String(body.id ?? '');
        if (!['paid', 'rejected'].includes(body.status)) return bad('Unbekannter Status.');
        const patch: Record<string, unknown> = { status: body.status };
        if (body.status === 'paid') patch.paid_at = new Date().toISOString();
        if (body.note) patch.note = String(body.note).slice(0, 300);
        const { data, error } = await supabase.from('creator_payouts').update(patch).eq('id', id).eq('status', 'requested').select('*').single();
        if (error || !data) return bad('Auszahlung nicht gefunden oder schon bearbeitet.', 404);
        // Abgelehnt: Provisionen werden wieder auszahlbar
        if (body.status === 'rejected') await supabase.from('creator_commissions').update({ payout_id: null }).eq('payout_id', id);
        return NextResponse.json({ payout: data });
      }

      // ── Partnerprogramme ──────────────────────────────────────────────────
      case 'saveProgram': {
        const key = normalizeRefCode(body.key).replace(/-/g, '');
        if (!key) return bad('Bitte einen Schlüssel angeben, z. B. „booking“.');
        const list = (v: unknown) => String(Array.isArray(v) ? v.join(',') : v ?? '').split(/[\s,;]+/).map(x => x.trim()).filter(Boolean);
        const row = {
          key,
          label: String(body.label ?? '').trim() || key,
          network: String(body.network ?? 'awin').trim() || 'awin',
          providers: list(body.providers).map(p => p.toLowerCase()),
          merchant_ids: list(body.merchant_ids).filter(x => /^\d+$/.test(x)),
          active: body.active !== false,
          sort: Number.isFinite(Number(body.sort)) ? Number(body.sort) : 99,
        };
        if (!row.providers.length) row.providers = [key];
        // Abrechnungsart: share = Beteiligung über ApeAround, direct = Creator rechnet mit eigener Awin-ID ab
        const withSettlement = { ...row, settlement: body.settlement === 'direct' ? 'direct' : 'share' };
        let { data, error } = await supabase.from('creator_programs').upsert(withSettlement, { onConflict: 'key' }).select('*').single();
        if (error && /settlement/.test(error.message)) {
          if (body.settlement === 'direct') return bad('Für die Direktabrechnung bitte zuerst supabase/creator-direktabrechnung.sql ausführen.');
          ({ data, error } = await supabase.from('creator_programs').upsert(row, { onConflict: 'key' }).select('*').single());
        }
        if (error) return bad(error.message, 500);
        clearProgramCache();
        return NextResponse.json({ program: data });
      }

      // ── Buchungen aus Awin übernehmen ─────────────────────────────────────
      // ── Bericht für einen Partner: welche Creator haben im Zeitraum Klicks und Buchungen gebracht ──
      case 'partnerReport': {
        const programs = await loadPrograms(true);
        const program = programs.find(p => p.key === String(body.program_key ?? ''));
        if (!program) return bad('Partnerprogramm nicht gefunden.');
        const from = new Date(String(body.from ?? ''));
        const to = new Date(String(body.to ?? ''));
        if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to <= from) return bad('Zeitraum ist ungültig.');

        const [creatorsRes, clicksRes, commRes] = await Promise.all([
          supabase.from('creator_profiles').select('id, display_name, slug, ref_code'),
          program.providers?.length
            ? supabase.from('affiliate_clicks').select('creator_id').not('creator_id', 'is', null).eq('is_bot', false)
              .in('provider', program.providers).gte('created_at', from.toISOString()).lt('created_at', to.toISOString()).limit(50000)
            : Promise.resolve({ data: [] as { creator_id: string }[] }),
          // Nur Buchungen aus Awin – von Hand eingetragene zählen im Partner-Bericht nicht
          supabase.from('creator_commissions').select('creator_id, status, partner_commission')
            .eq('program_key', program.key).eq('source', 'awin').gte('booked_at', from.toISOString()).lt('booked_at', to.toISOString()).limit(20000),
        ]);
        const names = new Map((creatorsRes.data ?? []).map(c => [c.id, c]));
        type Row = { creator_id: string; name: string; slug: string | null; clicks: number; approved: number; pending: number; declined: number; approvedAmount: number; pendingAmount: number };
        const rows = new Map<string, Row>();
        const row = (id: string) => {
          if (!rows.has(id)) {
            const c = names.get(id);
            rows.set(id, { creator_id: id, name: c?.display_name ?? 'Unbekannt', slug: c?.slug ?? null, clicks: 0, approved: 0, pending: 0, declined: 0, approvedAmount: 0, pendingAmount: 0 });
          }
          return rows.get(id)!;
        };
        for (const c of clicksRes.data ?? []) row(c.creator_id).clicks++;
        for (const c of commRes.data ?? []) {
          const r = row(c.creator_id);
          const amount = Number(c.partner_commission ?? 0);
          if (c.status === 'declined') r.declined++;
          else if (c.status === 'approved') { r.approved++; r.approvedAmount = round2(r.approvedAmount + amount); }
          else { r.pending++; r.pendingAmount = round2(r.pendingAmount + amount); }
        }
        const list = [...rows.values()].sort((a, b) => (b.approved + b.pending) - (a.approved + a.pending) || b.clicks - a.clicks || a.name.localeCompare(b.name));
        const sum = (k: keyof Row) => list.reduce((s, r) => s + Number(r[k]), 0);
        return NextResponse.json({
          program: { key: program.key, label: program.label, settlement: program.settlement ?? 'share' },
          rows: list,
          totals: {
            clicks: sum('clicks'), approved: sum('approved'), pending: sum('pending'), declined: sum('declined'),
            approvedAmount: round2(sum('approvedAmount')), pendingAmount: round2(sum('pendingAmount')),
          },
          generatedAt: new Date().toISOString(),
        });
      }

      case 'awinSync':
        return NextResponse.json(await awinSync(Math.min(90, Math.max(1, Number(body.days) || 31))));

      default:
        return bad('Unbekannte Aktion.');
    }
  } catch (err) {
    console.error('[admin creator-program]', err);
    return bad(err instanceof Error ? err.message : 'Fehler.', 500);
  }
}

// ── Awin-Abgleich ────────────────────────────────────────────────────────────
// Holt die Transaktionen der letzten Tage aus der Awin-API. Buchungen mit
// clickref eines Creators werden angelegt oder aktualisiert.
type AwinTx = {
  id: number | string; advertiserId?: number | string; commissionStatus?: string;
  commissionAmount?: { amount?: number; currency?: string }; transactionDate?: string;
  clickRefs?: Record<string, string | null>; clickRef?: string | null; clickRef2?: string | null;
};

async function awinSync(days: number) {
  const token = process.env.AWIN_API_TOKEN;
  if (!token) return { ok: false, error: 'AWIN_API_TOKEN fehlt in den Umgebungsvariablen (Vercel).' };
  let publisherId = process.env.AWIN_PUBLISHER_ID ?? '';
  if (!publisherId) {
    const settings = await getCachedAffiliateSettings().catch(() => ({} as Record<string, { affiliate_id?: string }>));
    publisherId = settings?.check24?.affiliate_id ?? '';
  }
  if (!/^\d+$/.test(publisherId)) return { ok: false, error: 'Awin-Publisher-ID fehlt (AWIN_PUBLISHER_ID oder CHECK24-ID im Admin).' };

  const supabase = createServerClient();
  const programs = await loadPrograms(true);
  const { data: creators } = await supabase.from('creator_profiles')
    .select('id, ref_code, commission_share, program_shares').not('ref_code', 'is', null);
  const byCode = new Map((creators ?? []).map(c => [String(c.ref_code).toLowerCase(), c]));

  // Awin erlaubt höchstens 31 Tage pro Abfrage
  const txs: AwinTx[] = [];
  const fmt = (d: Date) => d.toISOString().slice(0, 19);
  for (let end = Date.now(), left = days; left > 0; left -= 31) {
    const span = Math.min(31, left);
    const start = end - span * 864e5;
    const url = `https://api.awin.com/publishers/${publisherId}/transactions/?startDate=${encodeURIComponent(fmt(new Date(start)))}&endDate=${encodeURIComponent(fmt(new Date(end)))}&timezone=Europe/Berlin&accessToken=${encodeURIComponent(token)}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(20000) });
    if (!res.ok) return { ok: false, error: `Awin antwortet mit ${res.status}. Token und Publisher-ID prüfen.` };
    const list = await res.json();
    if (Array.isArray(list)) txs.push(...list);
    end = start;
  }

  let created = 0, updated = 0, skipped = 0;
  const statusOf = (s?: string) => (s === 'approved' ? 'approved' : s === 'pending' ? 'pending' : 'declined');
  const toUuid = (v?: string | null) => (v && /^[0-9a-f]{32}$/i.test(v) ? `${v.slice(0, 8)}-${v.slice(8, 12)}-${v.slice(12, 16)}-${v.slice(16, 20)}-${v.slice(20)}` : null);

  const ids = txs.map(t => String(t.id));
  const { data: existing } = ids.length
    ? await supabase.from('creator_commissions').select('id, external_id, share_percent').eq('source', 'awin').in('external_id', ids)
    : { data: [] };
  const known = new Map((existing ?? []).map(e => [e.external_id, e]));

  for (const t of txs) {
    const refs = t.clickRefs ?? {};
    const code = String(refs.clickRef ?? refs.clickref ?? t.clickRef ?? '').trim().toLowerCase();
    const creator = code ? byCode.get(code) : null;
    if (!creator) { skipped++; continue; }
    const amount = round2(Number(t.commissionAmount?.amount ?? 0));
    const status = statusOf(t.commissionStatus);
    const prev = known.get(String(t.id));
    if (prev) {
      const share = Number(prev.share_percent);
      await supabase.from('creator_commissions').update({
        status, partner_commission: amount, creator_amount: round2(amount * share / 100), updated_at: new Date().toISOString(),
      }).eq('id', prev.id);
      updated++;
      continue;
    }
    const program = programs.find(p => p.merchant_ids?.includes(String(t.advertiserId ?? ''))) ?? null;
    const share = shareFor(creator, program?.key) ?? Number(creator.commission_share ?? 0);
    const { error } = await supabase.from('creator_commissions').insert({
      creator_id: creator.id, program_key: program?.key ?? null, source: 'awin', external_id: String(t.id),
      click_id: toUuid(refs.clickRef2 ?? t.clickRef2 ?? null),
      booked_at: t.transactionDate ? new Date(t.transactionDate).toISOString() : new Date().toISOString(),
      status, partner_commission: amount, share_percent: share, creator_amount: round2(amount * share / 100),
      currency: t.commissionAmount?.currency ?? 'EUR',
    });
    if (error) skipped++; else created++;
  }
  return { ok: true, total: txs.length, created, updated, skipped };
}
