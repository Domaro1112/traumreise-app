import { revalidatePath } from 'next/cache';

// Öffentliche Seiten mit Creator-Inhalten neu aufbauen, damit Änderungen im Admin
// (Freigabe, Offline nehmen, Löschen, übernommene Änderungen) sofort sichtbar sind
// statt erst nach Ablauf des Zwischenspeichers.
export function revalidateCreatorPages(slug) {
  try {
    revalidatePath('/creator');
    if (slug) revalidatePath(`/creator/${slug}`);
    revalidatePath('/');
    revalidatePath('/reiseblog');
    revalidatePath('/reiseguides/[slug]', 'page');
    revalidatePath('/reisetipps/[slug]', 'page');
    revalidatePath('/reiserouten/[slug]', 'page');
    revalidatePath('/reiseziele/[slug]', 'page');
  } catch (e) {
    console.error('[creator-revalidate]', e);
  }
}
