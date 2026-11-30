import 'server-only';
import { createClient } from '@supabase/supabase-js';

const BUCKET = 'destinations';

function getStorageClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase env vars missing.');
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Public CDN URL for a storage path. Requires the bucket to be public. */
export function getPublicUrl(path) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !path) return null;
  return `${url}/storage/v1/object/public/${BUCKET}/${path}`;
}

/** Extract the storage path from a full public URL. Returns null if not a Supabase URL. */
export function pathFromPublicUrl(url) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !base) return null;
  const prefix = `${base}/storage/v1/object/public/${BUCKET}/`;
  // ?v=… (Versionsnummer gegen den Bild-Cache) gehört nicht zum Dateipfad
  return url.startsWith(prefix) ? url.slice(prefix.length).split(/[?#]/)[0] : null;
}

/**
 * Öffentliche URL mit Versionsnummer. Ein ersetztes Bild behält seinen Dateinamen –
 * ohne die Versionsnummer würden Browser und Supabase-CDN noch bis zu einer Stunde
 * das alte Bild ausliefern.
 */
function versionedUrl(path) {
  const url = getPublicUrl(path);
  return url ? `${url}?v=${Date.now().toString(36)}` : url;
}

/**
 * Upload a File object to Supabase Storage.
 * Filenames are always auto-generated from type + slug — the original filename is ignored.
 *
 * @param {File} file
 * @param {string} slug          destination slug (used as folder name)
 * @param {'hero'|'og'|'twitter'|'gallery'} type
 * @param {number} [galleryIndex=0]  0-based position for gallery images (→ gallery-01, gallery-02 …)
 * @returns {{ path: string, url: string, filename: string }}
 */
export async function uploadDestinationImage(file, slug, type, galleryIndex = 0) {
  const supabase = getStorageClient();

  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';

  let filename;
  if (type === 'hero')         filename = `hero.${ext}`;
  else if (type === 'og')      filename = `open-graph.${ext}`;
  else if (type === 'twitter') filename = `twitter.${ext}`;
  else {
    const n = String((galleryIndex ?? 0) + 1).padStart(2, '0');
    filename = `gallery-${n}.${ext}`;
  }

  // Semantic folder: destinations/{slug}/hero.jpg
  const path = `${slug}/${filename}`;

  const bytes  = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: file.type || 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(error.message);

  return { path, url: versionedUrl(path), filename };
}

/**
 * Upload a File for a blog article.
 * Uses the same bucket as destinations but under the blog/ prefix.
 *
 * @param {File} file
 * @param {string} slug            blog article slug
 * @param {'cover'|'hero'|'gallery'} type
 * @param {number} [galleryIndex=0]
 * @returns {{ path: string, url: string, filename: string }}
 *
 * Storage paths:
 *   blog/{slug}/cover.jpg
 *   blog/{slug}/hero.jpg
 *   blog/{slug}/gallery-01.jpg
 */
export async function uploadBlogImage(file, slug, type, galleryIndex = 0) {
  const supabase = getStorageClient();

  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';

  let filename;
  if (type === 'cover')      filename = `cover.${ext}`;
  else if (type === 'hero')  filename = `hero.${ext}`;
  else {
    const n = String((galleryIndex ?? 0) + 1).padStart(2, '0');
    filename = `gallery-${n}.${ext}`;
  }

  const path = `blog/${slug}/${filename}`;
  const bytes  = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: file.type || 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(error.message);

  return { path, url: versionedUrl(path), filename };
}

/**
 * Upload eines Creator-Bildes aus dem Admin.
 * Pfade: creators/{slug}/profil-<zeit>.jpg, hero-<zeit>.jpg, galerie-NN-<zeit>.jpg
 * Der Zeitstempel sorgt dafür, dass ein ersetztes Bild sofort neu angezeigt wird.
 *
 * @param {File} file
 * @param {string} slug
 * @param {'profile'|'hero'|'gallery'} type
 * @param {number} [galleryIndex=0]
 */
export async function uploadCreatorImage(file, slug, type, galleryIndex = 0) {
  const supabase = getStorageClient();
  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';
  const stamp = Date.now().toString(36);

  let filename;
  if (type === 'profile')   filename = `profil-${stamp}.${ext}`;
  else if (type === 'hero') filename = `hero-${stamp}.${ext}`;
  else filename = `galerie-${String((galleryIndex ?? 0) + 1).padStart(2, '0')}-${stamp}.${ext}`;

  const path = `creators/${slug}/${filename}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: file.type || 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(error.message);
  return { path, url: versionedUrl(path), filename };
}

/**
 * Produktbild für die Seite „Koffer & Gepäck“: koffer/{slug}-<zeit>.jpg
 * @param {File} file
 * @param {string} slug
 */
export async function uploadLuggageImage(file, slug) {
  const supabase = getStorageClient();
  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';
  const path = `koffer/${slug}-${Date.now().toString(36)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, { contentType: file.type || 'image/jpeg', upsert: true });
  if (error) throw new Error(error.message);
  return { path, url: getPublicUrl(path), filename: path.split('/').pop() };
}

export async function uploadParkImage(file, slug) {
  const supabase = getStorageClient();
  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';
  const path = `ferienparks/${slug}-${Date.now().toString(36)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, { contentType: file.type || 'image/jpeg', upsert: true });
  if (error) throw new Error(error.message);
  return { path, url: getPublicUrl(path), filename: path.split('/').pop() };
}

/**
 * Delete a file from Supabase Storage by its storage path.
 */
export async function deleteStorageFile(path) {
  const supabase = getStorageClient();
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw new Error(error.message);
}

/**
 * List all files for a given destination slug folder.
 */
export async function listDestinationFiles(slug) {
  const supabase = getStorageClient();
  const { data, error } = await supabase.storage.from(BUCKET).list(slug, {
    sortBy: { column: 'name', order: 'asc' },
  });
  if (error) return [];
  return (data ?? [])
    .filter(item => item.name && !item.name.startsWith('.'))
    .map(item => ({
      name:     item.name,
      path:     `${slug}/${item.name}`,
      url:      getPublicUrl(`${slug}/${item.name}`),
      size:     item.metadata?.size ?? 0,
      mimetype: item.metadata?.mimetype ?? 'image/jpeg',
    }));
}
