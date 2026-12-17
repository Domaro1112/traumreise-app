import { createServerClient } from '@/lib/supabase/server';
import { LUGGAGE_SECTIONS, normalizeAmazonUrl, isAmazonShortLink, isAmazonPageUrl } from '@/lib/luggage-config';
import { cdnDeep } from '@/lib/image-cdn';

const TABLE = 'luggage_products';
const SECTION_IDS = LUGGAGE_SECTIONS.map(s => s.id);

/** Sichtbare Produkte, sortiert nach Bereich und Reihenfolge. */
export async function listActiveLuggageProducts() {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  if (error) throw new Error(/image_is_example/.test(error.message) ? 'Die Spalte für „Beispielbild“ fehlt noch. Bitte die letzte Zeile aus supabase/koffer-gepaeck.sql in Supabase ausführen.' : error.message);
  // Bilder über den Bild-Proxy (verkleinert, im CDN zwischengespeichert)
  return (data ?? []).map(r => cdnDeep(r, 828));
}

export async function listAllLuggageProducts() {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).select('*').order('section').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  if (error) throw new Error(/image_is_example/.test(error.message) ? 'Die Spalte für „Beispielbild“ fehlt noch. Bitte die letzte Zeile aus supabase/koffer-gepaeck.sql in Supabase ausführen.' : error.message);
  return data ?? [];
}

/** Folgt den Weiterleitungen eines Amazon-Kurzlinks bis zur Produktseite (max. 5 Schritte). */
async function resolveAmazonShortLink(raw) {
  let current = String(raw).trim();
  for (let i = 0; i < 5; i++) {
    if (!isAmazonShortLink(current)) return current;
    try {
      const res = await fetch(current, {
        method: 'GET', redirect: 'manual', cache: 'no-store',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ApeAroundBot/1.0)' },
        signal: AbortSignal.timeout(6000),
      });
      const loc = res.headers.get('location');
      if (!loc) return current;
      current = new URL(loc, current).toString();
    } catch { return current; }
  }
  return current;
}

/** Prüft und bereinigt die Eingaben aus dem Admin. Gibt { error } oder { row } zurück. */
export async function sanitizeLuggageProduct(body, { partial = false } = {}) {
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
    const raw = isAmazonShortLink(body.amazon_url) ? await resolveAmazonShortLink(body.amazon_url) : body.amazon_url;
    const r = normalizeAmazonUrl(raw);
    if (r.error) return { error: r.error };
    row.amazon_url = r.url;
  }
  if ('description' in body) row.description = str(body.description, 400);
  if ('badge' in body) row.badge = str(body.badge, 40);
  if ('image_url' in body) {
    const img = str(body.image_url, 1000);
    if (img && isAmazonPageUrl(img)) return { error: 'Im Feld „Produktbild“ steht ein Amazon-Produktlink. Der gehört ins Feld „Amazon-Link“. Für das Bild bitte ein eigenes Foto hochladen oder das Feld leer lassen.' };
    if (img && !/^(https:\/\/|\/[^/])/i.test(img)) return { error: 'Die Bild-Adresse muss mit https:// beginnen.' };
    row.image_url = img;
  }
  if ('facts' in body) {
    const list = Array.isArray(body.facts) ? body.facts : String(body.facts ?? '').split(/[\n,]/);
    const facts = list.map(f => String(f).trim()).filter(Boolean);
    const tooLong = facts.find(f => f.length > 80);
    if (tooLong) return { error: `Ein Eckdatum ist zu lang (max. 80 Zeichen): „${tooLong.slice(0, 30)}…“. Bitte kürzer fassen.` };
    if (facts.length > 5) return { error: 'Bitte höchstens 5 Eckdaten eintragen.' };
    row.facts = facts;
  }
  if ('sort_order' in body) row.sort_order = Number.isFinite(Number(body.sort_order)) ? Math.round(Number(body.sort_order)) : 0;
  if ('is_active' in body) row.is_active = !!body.is_active;
  if ('image_is_example' in body) row.image_is_example = !!body.image_is_example;
  row.updated_at = new Date().toISOString();
  return { row };
}

export async function createLuggageProduct(row) {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).insert(row).select().single();
  if (error) throw new Error(/image_is_example/.test(error.message) ? 'Die Spalte für „Beispielbild“ fehlt noch. Bitte die letzte Zeile aus supabase/koffer-gepaeck.sql in Supabase ausführen.' : error.message);
  return data;
}

export async function updateLuggageProduct(id, row) {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).update(row).eq('id', id).select().single();
  if (error) throw new Error(/image_is_example/.test(error.message) ? 'Die Spalte für „Beispielbild“ fehlt noch. Bitte die letzte Zeile aus supabase/koffer-gepaeck.sql in Supabase ausführen.' : error.message);
  return data;
}

export async function deleteLuggageProduct(id) {
  const supabase = createServerClient();
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(/image_is_example/.test(error.message) ? 'Die Spalte für „Beispielbild“ fehlt noch. Bitte die letzte Zeile aus supabase/koffer-gepaeck.sql in Supabase ausführen.' : error.message);
}
