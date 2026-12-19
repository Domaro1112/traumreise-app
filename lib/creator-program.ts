import 'server-only';
import { createServerClient } from '@/lib/supabase/server';

// ── Creator-Programm ─────────────────────────────────────────────────────────
// Creator teilen Links mit ?ref=<code>. Ohne Cookie: Der Code bleibt beim
// Weiterklicken in der Adresse (RefCarry) und wird an Partner-Links (/go/…)
// angehängt. Dort wird der Klick dem Creator zugeordnet und – bei Awin – als
// clickref mitgegeben.
// Kommt eine Buchung zurück, erhält der Creator seinen Anteil an der Provision.

export const MIN_PAYOUT = 50;
export const REF_CODE_RE = /^[a-z0-9-]{2,30}$/;

export const isValidRefCode = (v: unknown): v is string => typeof v === 'string' && REF_CODE_RE.test(v);
// Awin-Publisher-IDs sind rein numerisch (heute meist 6–7 Stellen)
export const isValidAwinId = (v: unknown): v is string => typeof v === 'string' && /^\d{4,10}$/.test(v.trim());

export function normalizeRefCode(v: unknown): string {
  return String(v ?? '')
    .toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
    .slice(0, 30);
}

export type CreatorProgram = {
  key: string; label: string; network: string; providers: string[]; merchant_ids: string[]; active: boolean; sort: number;
  /** share = Beteiligung über ApeAround, direct = Creator rechnet mit eigener Awin-ID ab */
  settlement?: 'share' | 'direct';
};
export type ProgramShares = Record<string, { enabled?: boolean; share?: number | null }>;
export type PartnerCreator = {
  id: string; ref_code: string; partner_enabled: boolean; commission_share: number; program_shares: ProgramShares;
  awin_publisher_id?: string | null; awin_direct_programs?: string[] | null;
  /** Von ApeAround geprüft: Partner hat genau diese Awin-ID angenommen */
  awin_verified_programs?: string[] | null; awin_verified_id?: string | null;
};
type AwinFields = Pick<PartnerCreator, 'awin_publisher_id' | 'awin_direct_programs' | 'awin_verified_programs' | 'awin_verified_id'>;

/** Spalten der Direktabrechnung – mit Prüfung durch ApeAround (supabase/creator-hinweise-awin.sql) */
export const AWIN_FIELDS = 'awin_publisher_id, awin_direct_programs, awin_verified_programs, awin_verified_id';

/** Hat ApeAround bestätigt, dass der Partner diese Awin-ID angenommen hat? */
export function awinVerified(creator: AwinFields, programKey: string): boolean {
  const id = String(creator.awin_publisher_id ?? '').trim();
  return !!id && String(creator.awin_verified_id ?? '').trim() === id && (creator.awin_verified_programs ?? []).includes(programKey);
}

/** Darf dieser Creator das Programm mit eigener Awin-ID abrechnen?
 *  Nur wenn er die Freischaltung angehakt hat UND ApeAround sie geprüft hat.
 *  Sonst laufen seine Klicks über die Publisher-ID von ApeAround. */
export function canSettleDirect(creator: AwinFields, programKey: string): boolean {
  return isValidAwinId(creator.awin_publisher_id ?? '') && (creator.awin_direct_programs ?? []).includes(programKey) && awinVerified(creator, programKey);
}

// ── Programme (kurz zwischengespeichert) ──────────────────────────────────────
let programCache: { at: number; list: CreatorProgram[] } | null = null;

export async function loadPrograms(force = false): Promise<CreatorProgram[]> {
  if (!force && programCache && Date.now() - programCache.at < 60_000) return programCache.list;
  try {
    const supabase = createServerClient();
    const { data } = await supabase.from('creator_programs').select('*').order('sort');
    const list = (data ?? []) as CreatorProgram[];
    programCache = { at: Date.now(), list };
    return list;
  } catch {
    return programCache?.list ?? [];
  }
}

export function clearProgramCache() { programCache = null; }

export function programForProvider(programs: CreatorProgram[], provider: string): CreatorProgram | null {
  return programs.find(p => p.providers?.includes(provider)) ?? null;
}

/** Beteiligung des Creators für ein Programm in Prozent – oder null, wenn das Programm für ihn nicht freigegeben ist. */
export function shareFor(creator: Pick<PartnerCreator, 'commission_share' | 'program_shares'>, programKey: string | null | undefined): number | null {
  const base = Number(creator.commission_share ?? 0);
  if (!programKey) return base;
  const entry = creator.program_shares?.[programKey];
  if (entry && entry.enabled === false) return null;
  const own = entry?.share;
  return own === null || own === undefined || Number.isNaN(Number(own)) ? base : Number(own);
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

// ── Creator per Ref-Code (kurz zwischengespeichert) ───────────────────────────
const creatorCache = new Map<string, { at: number; creator: PartnerCreator | null }>();

export async function findPartnerCreator(code: string): Promise<PartnerCreator | null> {
  if (!isValidRefCode(code)) return null;
  const hit = creatorCache.get(code);
  if (hit && Date.now() - hit.at < 60_000) return hit.creator;
  let creator: PartnerCreator | null = null;
  try {
    const supabase = createServerClient();
    const base = 'id, ref_code, partner_enabled, commission_share, program_shares, status, terms_accepted_at';
    let { data, error } = await supabase.from('creator_profiles')
      .select(`${base}, ${AWIN_FIELDS}`).ilike('ref_code', code).maybeSingle();
    // Falls die Spalten für die Direktabrechnung oder die Prüfung noch nicht angelegt sind:
    // ohne Awin-Daten – Klicks laufen dann über die Publisher-ID von ApeAround
    if (error) ({ data } = await supabase.from('creator_profiles').select(base).ilike('ref_code', code).maybeSingle());
    if (data && data.partner_enabled && data.terms_accepted_at && data.status !== 'archived') creator = data as PartnerCreator;
  } catch { creator = null; }
  creatorCache.set(code, { at: Date.now(), creator });
  return creator;
}

/** Ist der Creator für diesen Anbieter (über sein Programm) freigeschaltet? */
export async function creatorForClick(code: string | undefined, provider: string) {
  if (!code) return null;
  const creator = await findPartnerCreator(code);
  if (!creator) return null;
  const programs = await loadPrograms();
  const program = programForProvider(programs, provider);
  if (!program || !program.active) return null;
  // Direktabrechnung: nur mit eigener Awin-ID und bestätigter Freischaltung beim Partner
  if (program.settlement === 'direct') {
    if (!canSettleDirect(creator, program.key)) return null;
    return { creator, program, mode: 'direct' as const };
  }
  if (shareFor(creator, program.key) === null) return null;
  return { creator, program, mode: 'share' as const };
}

/** Ref-Code aus dem Link selbst oder aus der Adresse der Herkunftsseite. */
export function refFromRequest(param: string | null, referrer: string | null): string | undefined {
  const direct = param?.trim().toLowerCase();
  if (isValidRefCode(direct)) return direct;
  try {
    const fromRef = new URL(referrer ?? '').searchParams.get('ref')?.trim().toLowerCase();
    if (isValidRefCode(fromRef)) return fromRef;
  } catch { /* kein Referer */ }
  return undefined;
}

/** Pfad einer internen Seite aus dem Referer (nur apearound-Seiten). */
export function pathFromReferrer(ref: string | null): string | null {
  if (!ref) return null;
  try {
    const u = new URL(ref);
    if (!/apearound|localhost|vercel\.app/.test(u.hostname)) return null;
    return u.pathname.slice(0, 200) || '/';
  } catch { return null; }
}

// ── Statistik für den Creator-Hub ─────────────────────────────────────────────
type Commission = {
  id: string; program_key: string | null; click_id: string | null; booked_at: string; status: string;
  creator_amount: number; partner_commission: number; payout_id: string | null;
};

const dayKey = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

export async function creatorStats(creatorId: string, days: number) {
  const supabase = createServerClient();
  const since = new Date(Date.now() - days * 864e5);
  const prevSince = new Date(Date.now() - 2 * days * 864e5);

  const [clicksRes, prevClicksRes, visitsRes, commRes, allCommRes, payoutsRes, programs] = await Promise.all([
    supabase.from('affiliate_clicks').select('id, provider, created_at, source_path').eq('creator_id', creatorId).eq('is_bot', false).gte('created_at', since.toISOString()).limit(20000),
    supabase.from('affiliate_clicks').select('id', { count: 'exact', head: true }).eq('creator_id', creatorId).eq('is_bot', false).gte('created_at', prevSince.toISOString()).lt('created_at', since.toISOString()),
    supabase.from('creator_visits').select('id', { count: 'exact', head: true }).eq('creator_id', creatorId).gte('created_at', since.toISOString()),
    supabase.from('creator_commissions').select('id, program_key, click_id, booked_at, status, creator_amount, partner_commission, payout_id').eq('creator_id', creatorId).gte('booked_at', since.toISOString()),
    supabase.from('creator_commissions').select('id, status, creator_amount, payout_id').eq('creator_id', creatorId).limit(20000),
    supabase.from('creator_payouts').select('id, amount, status, requested_at, paid_at').eq('creator_id', creatorId).order('requested_at', { ascending: false }),
    loadPrograms(),
  ]);

  const clicks = clicksRes.data ?? [];
  const comms = (commRes.data ?? []) as Commission[];
  const all = (allCommRes.data ?? []) as Commission[];
  const payouts = payoutsRes.data ?? [];
  const valid = comms.filter(c => c.status !== 'declined');

  // Tagesreihe
  const series: { day: string; clicks: number; bookings: number }[] = [];
  for (let i = days - 1; i >= 0; i--) series.push({ day: dayKey(new Date(Date.now() - i * 864e5)), clicks: 0, bookings: 0 });
  const idx = new Map(series.map((s, i) => [s.day, i]));
  for (const c of clicks) { const i = idx.get(dayKey(c.created_at)); if (i !== undefined) series[i].clicks++; }
  for (const c of valid) { const i = idx.get(dayKey(c.booked_at)); if (i !== undefined) series[i].bookings++; }

  // Top-Seiten
  const clickPath = new Map(clicks.map(c => [c.id, c.source_path || '/']));
  const pages = new Map<string, { path: string; clicks: number; bookings: number; earned: number }>();
  const page = (p: string) => { if (!pages.has(p)) pages.set(p, { path: p, clicks: 0, bookings: 0, earned: 0 }); return pages.get(p)!; };
  for (const c of clicks) page(c.source_path || '/').clicks++;
  for (const c of valid) {
    const p = (c.click_id && clickPath.get(c.click_id)) || null;
    if (!p) continue;
    const e = page(p); e.bookings++; e.earned = round2(e.earned + Number(c.creator_amount));
  }
  const topPages = [...pages.values()].sort((a, b) => b.earned - a.earned || b.clicks - a.clicks).slice(0, 6);

  // Nach Programm
  const byProgram = programs.filter(p => p.active || valid.some(c => c.program_key === p.key)).map(p => ({
    key: p.key, label: p.label,
    clicks: clicks.filter(c => p.providers.includes(c.provider)).length,
    earned: round2(valid.filter(c => c.program_key === p.key).reduce((s, c) => s + Number(c.creator_amount), 0)),
  }));

  // Guthaben (gesamt, unabhängig vom Zeitraum)
  const sum = (list: Commission[]) => round2(list.reduce((s, c) => s + Number(c.creator_amount), 0));
  const pendingAll = sum(all.filter(c => c.status === 'pending'));
  const available = sum(all.filter(c => c.status === 'approved' && !c.payout_id));
  const requested = round2(payouts.filter(p => p.status === 'requested').reduce((s, p) => s + Number(p.amount), 0));
  const paid = round2(payouts.filter(p => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0));

  return {
    days,
    clicks: clicks.length,
    clicksPrev: prevClicksRes.count ?? 0,
    visits: visitsRes.count ?? 0,
    bookings: valid.length,
    earnedPeriod: sum(valid),
    pending: pendingAll,
    available,
    requested,
    paid,
    series,
    topPages,
    byProgram,
    payouts,
  };
}

// ── Zugang zum Creator-Hub über den persönlichen Link ─────────────────────────
export const HUB_PROFILE_FIELDS = 'id, display_name, slug, creator_type, profile_image_url, status, onboarding_token_expires_at, ref_code, partner_enabled, commission_share, program_shares, terms_accepted_at';

export async function profileByHubToken(token: string) {
  if (!token || token.length < 32) return null;
  const supabase = createServerClient();
  let { data, error } = await supabase.from('creator_profiles')
    .select(`${HUB_PROFILE_FIELDS}, ${AWIN_FIELDS}`).eq('onboarding_token', token).maybeSingle();
  if (error) ({ data } = await supabase.from('creator_profiles').select(HUB_PROFILE_FIELDS).eq('onboarding_token', token).maybeSingle());
  if (!data || data.status === 'archived') return null;
  const exp = data.onboarding_token_expires_at;
  if (data.status !== 'published' && (!exp || new Date(exp) < new Date())) return null;
  return data;
}
