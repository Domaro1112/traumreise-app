'use client';

// Videos von Creatorn (Instagram, TikTok, YouTube) – Zwei-Klick-Lösung:
// Bis zum Klick auf „Abspielen“ wird nichts von der Plattform geladen
// (keine Cookies, keine Daten an Meta, TikTok oder Google). Erst der Klick
// öffnet den Player in einem Fenster.

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Play, X, ExternalLink } from 'lucide-react';
import { VIDEO_PLATFORMS, embedUrl, watchUrl } from '@/lib/creator-video';

function PlatformMark({ platform, size = 14 }) {
  if (platform === 'instagram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".9" fill="currentColor" />
      </svg>
    );
  }
  if (platform === 'tiktok') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.5 2.5 4.5 5 4.5" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" />
    </svg>
  );
}

function VideoCard({ video, onPlay, showCreator }) {
  const p = VIDEO_PLATFORMS[video.platform] ?? VIDEO_PLATFORMS.youtube;
  return (
    <article className={`cv-card is-${video.orientation}`}>
      <button type="button" className="cv-cover" onClick={() => onPlay(video)} aria-label={`Video „${video.title}“ abspielen (lädt ${p.label})`}>
        {video.cover_image_url
          ? <img src={video.cover_image_url} alt={video.title || 'Video'} loading="lazy" decoding="async" />
          : <span className={`cv-fallback is-${video.platform}`} aria-hidden="true"><PlatformMark platform={video.platform} size={44} /></span>}
        <span className="cv-shade" aria-hidden="true" />
        <span className="cv-badge"><PlatformMark platform={video.platform} />{p.label}</span>
        <span className="cv-play" aria-hidden="true"><Play size={26} fill="currentColor" /></span>
      </button>
      <div className="cv-body">
        <h3 className="cv-title">{video.title}</h3>
        {showCreator && video.creator?.slug && (
          <Link href={`/creator/${video.creator.slug}`} className="cv-creator">
            {video.creator.image && <img src={video.creator.image} alt={video.creator.name ? `Profilbild von ${video.creator.name}` : 'Profilbild'} className="cv-avatar" loading="lazy" />}
            <span>von {video.creator.name}</span>
          </Link>
        )}
      </div>
    </article>
  );
}

function PlayerDialog({ video, onClose }) {
  const closeRef = useRef(null);
  const p = VIDEO_PLATFORMS[video.platform] ?? VIDEO_PLATFORMS.youtube;
  const src = embedUrl(video.platform, video.video_id);

  useEffect(() => {
    const prev = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
      if (prev && typeof prev.focus === 'function') prev.focus();
    };
  }, [onClose]);

  return (
    <div className="cv-overlay" role="dialog" aria-modal="true" aria-label={video.title} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`cv-dialog is-${video.orientation} is-${video.platform}`}>
        <div className="cv-dialog-bar">
          <span className="cv-dialog-title">{video.title}</span>
          <button ref={closeRef} type="button" className="cv-close" onClick={onClose} aria-label="Video schließen"><X size={22} /></button>
        </div>
        <div className="cv-frame">
          {src && (
            <iframe
              src={src}
              title={`${video.title} (${p.label})`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )}
        </div>
        <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className="cv-orig">
          Auf {p.label} ansehen<ExternalLink size={15} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

/**
 * @param {{ videos: Array, showCreator?: boolean, bleed?: number }} props  bleed = seitlicher Rand des Containers auf dem Handy
 * Ein Video: { id, platform, video_id, url, orientation, title, cover_image_url, creator?: { name, slug, image } }
 */
export default function CreatorVideos({ videos = [], showCreator = false, bleed = 16 }) {
  const [active, setActive] = useState(null);
  const close = useCallback(() => setActive(null), []);
  if (!videos.length) return null;

  const portrait = videos.filter(v => v.orientation !== 'landscape');
  const landscape = videos.filter(v => v.orientation === 'landscape');
  const platforms = [...new Set(videos.map(v => VIDEO_PLATFORMS[v.platform]?.label).filter(Boolean))];

  return (
    <div className="cv-root" style={{ '--cv-bleed': `${bleed}px` }}>
      <style>{CSS}</style>
      {portrait.length > 0 && (
        <div className="cv-row">
          {portrait.map(v => <VideoCard key={v.id} video={v} onPlay={setActive} showCreator={showCreator} />)}
        </div>
      )}
      {landscape.length > 0 && (
        <div className="cv-row is-wide">
          {landscape.map(v => <VideoCard key={v.id} video={v} onPlay={setActive} showCreator={showCreator} />)}
        </div>
      )}
      <p className="cv-note">
        Die Videos werden erst geladen, wenn du auf „Abspielen“ tippst. Dann werden Daten an {platforms.join(', ').replace(/, ([^,]*)$/, ' bzw. $1')} übertragen.{' '}
        <Link href="/datenschutz">Mehr zum Datenschutz</Link>
      </p>
      {active && <PlayerDialog video={active} onClose={close} />}
    </div>
  );
}

const CSS = `
.cv-root{display:flex;flex-direction:column;gap:20px}
.cv-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,220px));gap:20px}
.cv-row.is-wide{grid-template-columns:repeat(auto-fill,minmax(300px,400px))}
.cv-card{display:flex;flex-direction:column;gap:10px;min-width:0}
.cv-cover{position:relative;display:block;width:100%;padding:0;border:0;border-radius:16px;overflow:hidden;background:#0F172A;cursor:pointer;aspect-ratio:9/16;-webkit-tap-highlight-color:transparent}
.cv-card.is-landscape .cv-cover{aspect-ratio:16/9}
.cv-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s ease}
.cv-cover:hover img{transform:scale(1.04)}
.cv-cover:focus-visible{outline:3px solid #0EA5E9;outline-offset:3px}
.cv-fallback{position:absolute;inset:0;display:grid;place-items:center;color:#fff}
.cv-fallback.is-instagram{background:linear-gradient(135deg,#F58529,#DD2A7B 45%,#8134AF 75%,#515BD4)}
.cv-fallback.is-tiktok{background:linear-gradient(135deg,#111827,#25F4EE 140%)}
.cv-fallback.is-youtube{background:linear-gradient(135deg,#B91C1C,#FF0000)}
.cv-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,23,42,.35) 0%,rgba(15,23,42,0) 30%,rgba(15,23,42,0) 60%,rgba(15,23,42,.45) 100%)}
.cv-badge{position:absolute;top:10px;left:10px;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:rgba(15,23,42,.72);color:#fff;font-size:12.5px;font-weight:600;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.cv-play{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.94);color:#0F172A;box-shadow:0 8px 24px rgba(0,0,0,.28);transition:transform .2s ease}
.cv-play svg{margin-left:3px}
.cv-cover:hover .cv-play{transform:scale(1.08)}
.cv-body{display:flex;flex-direction:column;gap:6px;padding:0 2px}
.cv-title{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:15.5px;font-weight:600;line-height:1.35;color:#0F172A;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cv-creator{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;color:#0369A1;font-weight:600;text-decoration:none;min-height:32px}
.cv-avatar{width:26px;height:26px;border-radius:50%;object-fit:cover}
.cv-note{margin:0;font-size:13px;line-height:1.55;color:#64748B}
.cv-note a{color:#0369A1;font-weight:600}
.cv-overlay{position:fixed;inset:0;z-index:2147483000;background:rgba(2,6,23,.86);display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))}
.cv-dialog{width:min(100%,400px);max-height:100%;display:flex;flex-direction:column;gap:10px}
.cv-dialog.is-landscape{width:min(100%,1000px)}
.cv-dialog-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;color:#fff}
.cv-dialog-title{font-weight:600;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cv-close{flex-shrink:0;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer}
.cv-close:focus-visible{outline:3px solid #7DD3FC;outline-offset:2px}
.cv-frame{position:relative;width:100%;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:9/16;max-height:calc(100dvh - 140px);margin:0 auto}
.cv-dialog.is-landscape .cv-frame{aspect-ratio:16/9}
.cv-dialog.is-instagram .cv-frame{background:#fff;aspect-ratio:auto;height:min(760px,calc(100dvh - 140px))}
.cv-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.cv-orig{align-self:center;display:inline-flex;align-items:center;gap:6px;min-height:40px;color:#E2E8F0;font-size:14px;font-weight:600;text-decoration:none}
@media (max-width:640px){
  .cv-row,.cv-row.is-wide{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 calc(-1 * var(--cv-bleed,16px));padding:0 var(--cv-bleed,16px) 6px;scroll-padding-left:var(--cv-bleed,16px);scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .cv-row::-webkit-scrollbar{display:none}
  .cv-card{flex:0 0 62%;max-width:240px;scroll-snap-align:start}
  .cv-row.is-wide .cv-card{flex-basis:86%;max-width:none}
  .cv-play{width:54px;height:54px;margin:-27px 0 0 -27px}
}
@media (prefers-reduced-motion:reduce){.cv-cover img,.cv-play{transition:none}}
`;
