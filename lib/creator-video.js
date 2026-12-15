// Creator-Videos: Links von Instagram, TikTok und YouTube erkennen und einbetten.
// Wird im Browser (Hub, Player) und auf dem Server (API) genutzt.

export const VIDEO_PLATFORMS = {
  instagram: { label: 'Instagram', company: 'Meta Platforms Ireland Ltd.', color: '#E1306C' },
  tiktok:    { label: 'TikTok',    company: 'TikTok Technology Ltd.',      color: '#111827' },
  youtube:   { label: 'YouTube',   company: 'Google Ireland Ltd.',          color: '#FF0000' },
};

export const MAX_VIDEOS_PER_CREATOR = 30;

/** Kurzlinks, die erst auf dem Server aufgelöst werden müssen (enthalten keine Video-ID). */
export function isTikTokShortLink(raw) {
  try {
    const u = new URL(String(raw).trim());
    const host = u.hostname.replace(/^www\./, '');
    return host === 'vm.tiktok.com' || host === 'vt.tiktok.com' || (host === 'tiktok.com' && u.pathname.startsWith('/t/'));
  } catch {
    return false;
  }
}

/**
 * Erkennt Plattform und Video-ID aus einem geteilten Link.
 * @returns {{ platform: string, videoId: string, orientation: 'portrait'|'landscape', url: string } | null}
 */
export function parseVideoUrl(raw) {
  let u;
  try {
    let s = String(raw || '').trim();
    if (!s) return null;
    if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
    u = new URL(s);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
  const parts = u.pathname.split('/').filter(Boolean);

  // Instagram: /reel/CODE, /reels/CODE, /p/CODE, /tv/CODE (auch /nutzer/reel/CODE)
  if (host === 'instagram.com' || host === 'instagr.am') {
    const i = parts.findIndex(p => ['reel', 'reels', 'p', 'tv'].includes(p));
    const code = i >= 0 ? parts[i + 1] : null;
    if (!code || !/^[A-Za-z0-9_-]{5,40}$/.test(code)) return null;
    return { platform: 'instagram', videoId: code, orientation: 'portrait', url: `https://www.instagram.com/reel/${code}/` };
  }

  // TikTok: /@nutzer/video/1234567890
  if (host === 'tiktok.com') {
    const i = parts.indexOf('video');
    const id = i >= 0 ? parts[i + 1] : null;
    if (!id || !/^\d{8,25}$/.test(id)) return null;
    const user = parts.find(p => p.startsWith('@')) || '@tiktok';
    return { platform: 'tiktok', videoId: id, orientation: 'portrait', url: `https://www.tiktok.com/${user}/video/${id}` };
  }

  // YouTube: watch?v=, youtu.be/, /shorts/, /embed/, /live/
  const ytId = s => (s && /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null);
  if (host === 'youtu.be') {
    const id = ytId(parts[0]);
    return id ? { platform: 'youtube', videoId: id, orientation: 'landscape', url: `https://www.youtube.com/watch?v=${id}` } : null;
  }
  if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
    if (parts[0] === 'shorts') {
      const id = ytId(parts[1]);
      return id ? { platform: 'youtube', videoId: id, orientation: 'portrait', url: `https://www.youtube.com/shorts/${id}` } : null;
    }
    const id = ytId(u.searchParams.get('v')) || (['embed', 'live', 'v'].includes(parts[0]) ? ytId(parts[1]) : null);
    return id ? { platform: 'youtube', videoId: id, orientation: 'landscape', url: `https://www.youtube.com/watch?v=${id}` } : null;
  }

  return null;
}

/** Adresse des Players (wird erst nach dem Klick geladen). */
export function embedUrl(platform, videoId) {
  const id = encodeURIComponent(videoId);
  if (platform === 'youtube')   return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
  if (platform === 'tiktok')    return `https://www.tiktok.com/embed/v2/${id}?lang=de-DE`;
  if (platform === 'instagram') return `https://www.instagram.com/p/${id}/embed/`;
  return null;
}

/** Link zum Original auf der Plattform. */
export function watchUrl(video) {
  if (video.url) return video.url;
  if (video.platform === 'youtube')   return `https://www.youtube.com/watch?v=${video.video_id}`;
  if (video.platform === 'instagram') return `https://www.instagram.com/reel/${video.video_id}/`;
  return `https://www.tiktok.com/@tiktok/video/${video.video_id}`;
}
