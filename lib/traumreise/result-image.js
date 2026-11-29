import 'server-only';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { getDestinationImage } from '@/data/destinationImages';
import { moodOptions } from '@/data/finderOptions';

const normName = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Bild zu einem Ergebnis des Reisefinders – wie auf der Ergebnisseite:
 * 1. Titelbild des Reiseziels aus dem Admin, 2. eigenes Bild passend zu Ziel/Region/Stimmung.
 */
export async function getResultImage(dest, moodIds = []) {
  try {
    const list = await listPublishedDestinations();
    const keys = [normName(String(dest?.catalogId ?? '').replace(/-/g, ' ')), normName(dest?.destination)].filter(Boolean);
    for (const d of list) {
      const img = d.heroImage;
      if (!img || /unsplash\.com/i.test(img)) continue;
      const names = [normName((d.slug ?? '').replace(/-/g, ' ')), normName(d.name)];
      if (keys.some(k => names.includes(k))) return img;
    }
  } catch { /* ohne Datenbank: Bilder je Region */ }
  const mood = moodOptions.find(m => m.id === moodIds?.[0]) || moodOptions[0];
  return getDestinationImage(dest?.destination, mood?.imageUrl, dest?.country, { interest: moodIds?.[0], resultType: 'travel-finder' });
}
