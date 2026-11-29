import { createServerClient } from '@/lib/supabase/server';
import { LUGGAGE_SECTIONS, normalizeAmazonUrl } from '@/lib/luggage-config';

const TABLE = 'luggage_products';
const SECTION_IDS = LUGGAGE_SECTIONS.map(s => s.id);

/** Sichtbare Produkte, sortiert nach Bereich und Reihenfolge. */
export async function listActiveLuggageProducts() {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listAllLuggageProducts() {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).select('*').order('section').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Prüft und bereinigt die Eingaben aus dem Admin. Gibt { error } oder { row } zurück. */
export function sanitizeLuggageProduct(body, { partial = false } = {}) {
  const row = {};
  const str = (v, max) => (v == null ? null : String(v).trim().slice(0, max) || null);
  if (!partial || 'section' in body) {
    if (!SECTION_IDS.includes(body.section)) return { error: 'Bitte einen Bereich wählen.' };
    row.section = body.section;
  }
  if (!partial || 'name' in body) {
    const name = str(body.name, 120);
    if (!name) return { error: 'Bitte einen Produktnamen eintragen.' };
    row.name = name;
  }
  if (!partial || 'amazon_url' in body) {
    const r = normalizeAmazonUrl(body.amazon_url);
    if (r.error) return { error: r.error };
    row.amazon_url = r.url;
  }
  if ('description' in body) row.description = str(body.description, 400);
  if ('badge' in body) row.badge = str(body.badge, 40);
  if ('image_url' in body) row.image_url = str(body.image_url, 1000);
  if ('facts' in body) {
    const list = Array.isArray(body.facts) ? body.facts : String(body.facts ?? '').split(/[\n,]/);
    row.facts = list.map(f => String(f).trim().slice(0, 40)).filter(Boolean).slice(0, 5);
  }
  if ('sort_order' in body) row.sort_order = Number.isFinite(Number(body.sort_order)) ? Math.round(Number(body.sort_order)) : 0;
  if ('is_active' in body) row.is_active = !!body.is_active;
  row.updated_at = new Date().toISOString();
  return { row };
}

export async function createLuggageProduct(row) {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).insert(row).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateLuggageProduct(id, row) {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).update(row).eq('id', id).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteLuggageProduct(id) {
  const supabase = createServerClient();
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}
