import { createServerClient } from '@/lib/supabase/server';
import { FEATURE_IDS, COUNTRY_IDS, PROVIDER_IDS } from '@/lib/ferienparks-config';
import { isAllowedAffiliateUrl } from '@/lib/affiliate';
import { cdnDeep } from '@/lib/image-cdn';

const TABLE = 'holiday_parks';

export function isMissingParksTable(err) {
  const msg = String(err?.message ?? err ?? '');
  return /holiday_parks/.test(msg) && /does not exist|schema cache|not find/i.test(msg);
}

/** Sichtbare Parks in der Reihenfolge aus dem Admin. */
export async function listActiveHolidayParks() {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).select('*').eq('is_active', true)
    .order('sort_order', { ascending: true }).order('name', { ascending: true });
  if (error) throw new Error(error.message);
  // Bilder über den Bild-Proxy (verkleinert, im CDN zwischengespeichert)
  return (data ?? []).map(r => cdnDeep(r, 828));
}

export async function listAllHolidayParks() {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).select('*')
    .order('sort_order', { ascending: true }).order('name', { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

const slugify = s => String(s ?? '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

/** Prüft und bereinigt die Eingaben aus dem Admin. Gibt { error } oder { row } zurück. */
export function sanitizeHolidayPark(body, { partial = false } = {}) {
  const row = {};
  const str = (v, max) => (v == null ? null : String(v).trim().slice(0, max) || null);
  const list = v => (Array.isArray(v) ? v : String(v ?? '').split(/[\n,]/)).map(x => String(x).trim()).filter(Boolean);

  if (!partial || 'name' in body) {
    const name = str(body.name, 120);
    if (!name) return { error: 'Bitte einen Namen für den Park eintragen.' };
    row.name = name;
  }
  if (!partial || 'slug' in body || 'name' in body) {
    const slug = slugify(body.slug || body.name);
    if (!slug) return { error: 'Der Kurzname (für die Adresse) fehlt.' };
    row.slug = slug;
  }
  if (!partial || 'provider' in body) {
    if (!PROVIDER_IDS.includes(body.provider)) return { error: 'Bitte einen Anbieter wählen.' };
    row.provider = body.provider;
  }
  if (!partial || 'country' in body) {
    if (!COUNTRY_IDS.includes(body.country)) return { error: 'Bitte ein Land wählen.' };
    row.country = body.country;
  }
  if (!partial || 'lat' in body || 'lng' in body) {
    const lat = Number(String(body.lat ?? '').replace(',', '.'));
    const lng = Number(String(body.lng ?? '').replace(',', '.'));
    if (!Number.isFinite(lat) || lat < 35 || lat > 60 || !Number.isFinite(lng) || lng < -10 || lng > 26) {
      return { error: 'Die Lage stimmt nicht. Breitengrad zwischen 35 und 60, Längengrad zwischen -10 und 26 (z. B. 51.19 und 8.70).' };
    }
    row.lat = Math.round(lat * 10000) / 10000;
    row.lng = Math.round(lng * 10000) / 10000;
  }
  if ('region' in body) row.region = str(body.region, 60);
  if ('place' in body) row.place = str(body.place, 80);
  if ('summary' in body) row.summary = str(body.summary, 320);
  if ('badge' in body) row.badge = str(body.badge, 32);
  if ('highlights' in body) {
    const h = list(body.highlights);
    if (h.length > 4) return { error: 'Bitte höchstens 4 Highlights eintragen.' };
    const long = h.find(x => x.length > 70);
    if (long) return { error: `Ein Highlight ist zu lang (max. 70 Zeichen): „${long.slice(0, 30)}…“.` };
    row.highlights = h;
  }
  if ('features' in body) row.features = list(body.features).filter(f => FEATURE_IDS.includes(f));
  if ('booking_url' in body) {
    const url = str(body.booking_url, 1000);
    if (url && !isAllowedAffiliateUrl(url)) {
      return { error: 'Dieser Link wird nicht unterstützt. Erlaubt sind die Seiten der Anbieter (z. B. centerparcs.de, landal.de, eurocamp.de) oder ein Awin- bzw. CHECK24-Link.' };
    }
    row.booking_url = url;
  }
  if ('image_url' in body) {
    const img = str(body.image_url, 1000);
    if (img && !/^(https:\/\/|\/[^/])/i.test(img)) return { error: 'Die Bild-Adresse muss mit https:// beginnen.' };
    row.image_url = img;
  }
  if ('image_is_example' in body) row.image_is_example = !!body.image_is_example;
  if ('sort_order' in body) row.sort_order = Number.isFinite(Number(body.sort_order)) ? Math.round(Number(body.sort_order)) : 0;
  if ('is_active' in body) row.is_active = !!body.is_active;
  row.updated_at = new Date().toISOString();
  return { row };
}

function friendly(error) {
  if (/duplicate key|holiday_parks_slug_key/i.test(error.message)) return 'Es gibt schon einen Park mit diesem Kurznamen. Bitte den Namen leicht ändern.';
  return error.message;
}

export async function createHolidayPark(row) {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).insert(row).select().single();
  if (error) throw new Error(friendly(error));
  return data;
}

export async function updateHolidayPark(id, row) {
  const supabase = createServerClient();
  const { data, error } = await supabase.from(TABLE).update(row).eq('id', id).select().single();
  if (error) throw new Error(friendly(error));
  return data;
}

export async function deleteHolidayPark(id) {
  const supabase = createServerClient();
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}
