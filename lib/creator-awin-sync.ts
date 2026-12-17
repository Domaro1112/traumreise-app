import { createServerClient } from '@/lib/supabase/server';
import { getCachedAffiliateSettings } from '@/repositories/affiliate-settings';
import { loadPrograms, shareFor, round2 } from '@/lib/creator-program';

// ── Awin-Abgleich ────────────────────────────────────────────────────────────
// Holt die Transaktionen der letzten Tage aus der Awin-API. Buchungen mit
// clickref eines Creators werden angelegt oder aktualisiert. Läuft auf Knopfdruck
// im Admin und automatisch jede Nacht (/api/cron/creator-awin).
type AwinTx = {
  id: number | string; advertiserId?: number | string; advertiserName?: string; commissionStatus?: string;
  commissionAmount?: { amount?: number; currency?: string }; transactionDate?: string;
  clickRefs?: Record<string, string | null>; clickRef?: string | null; clickRef2?: string | null;
  publisherUrl?: string | null; siteName?: string | null;
};

export type AwinSyncResult =
  | { ok: false; error: string }
  | { ok: true; total: number; created: number; updated: number; skipped: number; other: { advertiserId: string; site: string | null; count: number }[] };

export async function awinSync(days: number, trigger: 'manual' | 'cron' = 'manual'): Promise<AwinSyncResult> {
  const result = await runSync(days);
  await logSync(trigger, result);
  return result;
}

async function runSync(days: number): Promise<AwinSyncResult> {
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
  // Buchungen ohne Creator-Bezug (z. B. normale Buchungen oder andere eigene Websites im Awin-Konto)
  const other = new Map<string, { advertiserId: string; site: string | null; count: number }>();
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
    if (!creator) {
      skipped++;
      const adv = String(t.advertiserName || t.advertiserId || 'unbekannt');
      const site = String(t.siteName || t.publisherUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || null;
      const key = `${adv}|${site ?? ''}`;
      const o = other.get(key) ?? { advertiserId: adv, site, count: 0 };
      o.count++; other.set(key, o);
      continue;
    }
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
  return { ok: true, total: txs.length, created, updated, skipped, other: [...other.values()] };
}

// ── Protokoll: wann zuletzt abgeglichen (Tabelle aus supabase/creator-awin-abgleich.sql) ──
async function logSync(trigger: 'manual' | 'cron', r: AwinSyncResult) {
  try {
    const supabase = createServerClient();
    await supabase.from('creator_sync_log').insert(r.ok
      ? { source: 'awin', trigger, ok: true, total: r.total, created: r.created, updated: r.updated }
      : { source: 'awin', trigger, ok: false, error: r.error });
  } catch { /* Tabelle fehlt noch – Abgleich funktioniert trotzdem */ }
}

export async function lastAwinSync() {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase.from('creator_sync_log')
      .select('ran_at, trigger, ok, total, created, updated, error')
      .eq('source', 'awin').order('ran_at', { ascending: false }).limit(1).maybeSingle();
    return error ? null : data;
  } catch { return null; }
}
