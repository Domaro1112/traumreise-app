import 'server-only';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { getDestinationImage } from '@/data/destinationImages';
import { moodOptions } from '@/data/finderOptions';

const normName = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

async function ownImageFor(dest) {
  try {
    const list = await listPublishedDestinations({ cdn: false });
    const keys = [normName(String(dest?.catalogId ?? '').replace(/-/g, ' ')), normName(dest?.destination)].filter(Boolean);
    for (const d of list) {
      const img = d.heroImage;
      if (!img || /unsplash\.com/i.test(img)) continue;
      const names = [normName((d.slug ?? '').replace(/-/g, ' ')), normName(d.name)];
      if (keys.some(k => names.includes(k))) return img;
    }
  } catch { /* ohne Datenbank: Bilder je Region */ }
  return null;
}

/**
 * Bild zu einem Ergebnis des Reisefinders – wie auf der Ergebnisseite:
 * 1. Titelbild des Reiseziels aus dem Admin, 2. eigenes Bild passend zu Region und Jahreszeit.
 * @param {object} dest
 * @param {string[]} [moodIds]
 * @param {string|null} [season]
 * @returns {Promise<string>}
 */
export async function getResultImage(dest, moodIds = [], season = null) {
  return (await getResultImages([dest], moodIds, season))[0];
}

/**
 * Bilder für mehrere Ergebnisse – ohne Doppelungen, in derselben Reihenfolge wie auf der Ergebnisseite.
 * @param {Array<object>} dests
 * @param {string[]} [moodIds]
 * @param {string|null} [season]
 * @returns {Promise<string[]>}
 */
export async function getResultImages(dests = [], moodIds = [], season = null) {
  const used = new Set();
  const out = [];
  for (let i = 0; i < dests.length; i++) {
    const dest = dests[i];
    const own = await ownImageFor(dest);
    if (own) { used.add(own); out.push(own); continue; }
    const moodId = moodIds?.length ? moodIds[i % moodIds.length] : undefined;
    const mood = moodOptions.find(m => m.id === moodId) || moodOptions[0];
    const img = getDestinationImage(dest?.destination, mood?.imageUrl, dest?.country, {
      interest: moodId, catalogId: dest?.catalogId, season, avoid: used, resultType: 'travel-finder',
    });
    used.add(img);
    out.push(img);
  }
  return out;
}
