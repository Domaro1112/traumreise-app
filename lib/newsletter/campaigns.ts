import 'server-only';
import { createServerClient } from '@/lib/supabase/server';
import { sanitizeBlocks } from '@/lib/newsletter/blocks';

// Datenzugriff für Newsletter-Kampagnen (nur Server, service_role).

const BASE_FIELDS =
  'id, kind, title, subject, preheader, blocks, status, scheduled_at, started_at, sent_at, last_error, created_at, updated_at';
export const CAMPAIGN_FIELDS = `${BASE_FIELDS}, audience`;

export const AUDIENCES = ['subscribers', 'creators'] as const;
export type Audience = typeof AUDIENCES[number];

type Res = { data: any; error: { message: string } | null };
/**
 * Abfrage mit Zielgruppe; fehlt die Spalte „audience“ noch (SQL nicht ausgeführt),
 * wird ohne sie abgefragt und „Abonnenten“ angenommen – der Newsletter läuft weiter.
 */
async function withAudience(run: (fields: string) => PromiseLike<Res>): Promise<Res> {
  const r = await run(CAMPAIGN_FIELDS);
  if (!r.error || !/audience/i.test(r.error.message)) return r;
  const r2 = await run(BASE_FIELDS);
  const add = (row: any) => (row ? { ...row, audience: 'subscribers' } : row);
  return { ...r2, data: Array.isArray(r2.data) ? r2.data.map(add) : add(r2.data) };
}

export async function listCampaigns() {
  const supabase = createServerClient();
  const { data, error } = await withAudience(f => supabase
    .from('newsletter_campaigns')
    .select(f)
    .order('created_at', { ascending: false }));
  if (error) throw new Error(error.message);
  const rows: any[] = data ?? [];
  const stats = await sendStats(rows.map(r => r.id));
  return rows.map(r => ({ ...r, stats: stats[r.id] ?? { sent: 0, failed: 0 } }));
}

export async function getCampaign(id: string) {
  const supabase = createServerClient();
  const { data, error } = await withAudience(f => supabase.from('newsletter_campaigns').select(f).eq('id', id).maybeSingle());
  if (error) throw new Error(error.message);
  if (!data) return null;
  const stats = await sendStats([id]);
  return { ...data, stats: stats[id] ?? { sent: 0, failed: 0 } };
}

export async function getWelcomeCampaign() {
  const supabase = createServerClient();
  const { data, error } = await withAudience(f => supabase.from('newsletter_campaigns').select(f).eq('kind', 'welcome').maybeSingle());
  if (error) throw new Error(error.message);
  return data;
}

export async function createCampaign(fields: Record<string, unknown> = {}) {
  const supabase = createServerClient();
  const row: Record<string, unknown> = {
    kind: 'campaign',
    title: String(fields.title ?? '').slice(0, 200) || 'Neuer Newsletter',
    subject: String(fields.subject ?? '').slice(0, 200),
    preheader: String(fields.preheader ?? '').slice(0, 250),
    blocks: sanitizeBlocks(fields.blocks),
    status: 'draft',
  };
  if (fields.audience === 'creators') row.audience = 'creators';
  const { data, error } = await withAudience(f => supabase
    .from('newsletter_campaigns')
    .insert(f === CAMPAIGN_FIELDS ? row : { ...row, audience: undefined })
    .select(f)
    .single());
  if (error) throw new Error(error.message);
  return data;
}

/** Inhalt speichern – nur solange die Kampagne nicht versendet wird/wurde. */
export async function updateCampaignContent(id: string, fields: Record<string, unknown>) {
  const current = await getCampaign(id);
  if (!current) throw new Error('Kampagne nicht gefunden.');
  if (['sending', 'sent'].includes(current.status)) throw new Error('Versendete Kampagnen können nicht mehr geändert werden.');
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if ('title' in fields) patch.title = String(fields.title ?? '').slice(0, 200);
  if ('subject' in fields) patch.subject = String(fields.subject ?? '').slice(0, 200);
  if ('preheader' in fields) patch.preheader = String(fields.preheader ?? '').slice(0, 250);
  if ('blocks' in fields) patch.blocks = sanitizeBlocks(fields.blocks);
  if ('audience' in fields) patch.audience = fields.audience === 'creators' ? 'creators' : 'subscribers';
  const supabase = createServerClient();
  const { data, error } = await withAudience(f => {
    const p = f === CAMPAIGN_FIELDS ? patch : Object.fromEntries(Object.entries(patch).filter(([k]) => k !== 'audience'));
    return supabase.from('newsletter_campaigns').update(p).eq('id', id).select(f).single();
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function setCampaignStatus(id: string, patch: Record<string, unknown>, allowedFrom: string[]) {
  const supabase = createServerClient();
  const { data, error } = await withAudience(f => supabase
    .from('newsletter_campaigns')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .in('status', allowedFrom)
    .select(f)
    .maybeSingle());
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteCampaign(id: string) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('newsletter_campaigns')
    .delete()
    .eq('id', id)
    .eq('kind', 'campaign')
    .in('status', ['draft', 'scheduled', 'failed'])
    .select('id');
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error('Nur Entwürfe, geplante und fehlgeschlagene Kampagnen können gelöscht werden.');
}

export async function duplicateCampaign(id: string) {
  const src = await getCampaign(id);
  if (!src) throw new Error('Kampagne nicht gefunden.');
  return createCampaign({
    title: `${src.title || 'Newsletter'} (Kopie)`,
    subject: src.subject, preheader: src.preheader, blocks: src.blocks, audience: src.audience,
  });
}

export async function countConfirmedSubscribers(): Promise<number> {
  const supabase = createServerClient();
  const { count, error } = await supabase
    .from('newsletter_subscribers')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'confirmed');
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Wie viele Creator eine Creator-Rundmail bekämen (freigeschaltet, nicht abbestellt, mit Adresse). */
export async function countCreatorRecipients(): Promise<number> {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc('newsletter_count_creator_recipients');
  if (error) return 0;
  return Number(data ?? 0);
}

export async function countRecipients(audience: string): Promise<number> {
  return audience === 'creators' ? countCreatorRecipients() : countConfirmedSubscribers();
}

async function sendStats(ids: string[]) {
  const out: Record<string, { sent: number; failed: number }> = {};
  if (!ids.length) return out;
  const supabase = createServerClient();
  // Je Kampagne zwei Zählabfragen – bei wenigen Kampagnen völlig ausreichend
  await Promise.all(ids.map(async id => {
    const [sent, failed, cSent, cFailed] = await Promise.all([
      ...['sent', 'failed'].map(status =>
        supabase.from('newsletter_sends').select('id', { count: 'exact', head: true }).eq('campaign_id', id).eq('status', status)),
      // Creator-Rundmails (Tabelle fehlt evtl. noch → zählt dann 0)
      ...['sent', 'failed'].map(status =>
        supabase.from('newsletter_creator_sends').select('id', { count: 'exact', head: true }).eq('campaign_id', id).eq('status', status)),
    ]);
    out[id] = {
      sent: (sent.count ?? 0) + (cSent.error ? 0 : cSent.count ?? 0),
      failed: (failed.count ?? 0) + (cFailed.error ? 0 : cFailed.count ?? 0),
    };
  }));
  return out;
}
