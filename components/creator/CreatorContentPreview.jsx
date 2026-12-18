import Link from 'next/link';
import { ArrowRight, BadgeCheck, BookOpen, Lightbulb, Route } from 'lucide-react';
import { contentHref, contentLabel, coverOf, initials } from '@/lib/creator-content';

// ─────────────────────────────────────────────────────────────────────────────
// Creator-Beiträge als Vorschau
//   variant="sidebar": kleine Karte rechts (Blogartikel, Reiseziel, Beitrag)
//   variant="section": Rubrik im Inhalt (Reiseziel-Seite)
// ─────────────────────────────────────────────────────────────────────────────

const TYPE_ICON = { guide: BookOpen, tip: Lightbulb, route: Route };

// Immer rund – auch auf Seiten, auf denen die Stile dieser Datei nicht geladen sind
const AVA = { borderRadius: '50%', objectFit: 'cover', flexShrink: 0, display: 'inline-block' };

export function CreatorAvatar({ creator, size = 24 }) {
  return creator?.image
    ? <img src={creator.image} alt="" width={size} height={size} loading="lazy" className="ccp-ava" style={{ ...AVA, width: size, height: size }} />
    : <span className="ccp-ava ccp-ava-txt" style={{ ...AVA, width: size, height: size, fontSize: Math.round(size * 0.4) }} aria-hidden="true">{initials(creator?.name)}</span>;
}

function TypeChip({ type, light = false }) {
  const Icon = TYPE_ICON[type] ?? BookOpen;
  return <span className={`ccp-type${light ? ' is-light' : ''}`}><Icon size={11} strokeWidth={2.4} aria-hidden="true" />{contentLabel(type)}</span>;
}

export default function CreatorContentPreview({ items = [], variant = 'sidebar', title, subtitle, className = '', moreHref, moreLabel, headingLevel = 2 }) {
  if (!items.length) return null;

  if (variant === 'section') {
    return (
      <section className={`ccp-section ${className}`} aria-label={title || 'Von unseren Creatorn'}>
        <style>{CSS}</style>
        <div className="ccp-sec-head">
          <span className="ccp-kicker"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />Creator</span>
          {headingLevel === 3
            ? <h3 className="ccp-sec-h">{title || 'Von unseren Creatorn'}</h3>
            : <h2 className="ccp-sec-h">{title || 'Von unseren Creatorn'}</h2>}
          {subtitle && <p className="ccp-sec-sub">{subtitle}</p>}
        </div>
        <div className="ccp-grid">
          {items.map(it => {
            const cover = coverOf(it);
            return (
              <Link key={it.id} href={contentHref(it.type, it.slug)} className="ccp-card">
                <span className="ccp-card-img">
                  {cover ? <img src={cover} alt="" loading="lazy" decoding="async" /> : <span className="ccp-noimg" aria-hidden="true" />}
                  <TypeChip type={it.type} light />
                </span>
                <span className="ccp-card-body">
                  <span className="ccp-card-title">{it.title}</span>
                  {it.excerpt && <span className="ccp-card-ex">{it.excerpt}</span>}
                  <span className="ccp-by"><CreatorAvatar creator={it.creator} size={26} /><span>von <b>{it.creator.name}</b></span></span>
                </span>
              </Link>
            );
          })}
        </div>
        {moreHref && (
          <Link href={moreHref} className="ccp-sec-more">{moreLabel || 'Alle Creator-Beiträge'}<ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" /></Link>
        )}
      </section>
    );
  }

  return (
    <div className={`ccp-side ${className}`}>
      <style>{CSS}</style>
      <div className="ccp-side-head">
        <span className="ccp-kicker"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />Creator</span>
        <p className="ccp-side-h">{title || 'Von unseren Creatorn'}</p>
      </div>
      <ul className="ccp-list">
        {items.map(it => {
          const cover = coverOf(it);
          return (
            <li key={it.id}>
              <Link href={contentHref(it.type, it.slug)} className="ccp-mini">
                <span className="ccp-mini-img">{cover ? <img src={cover} alt="" loading="lazy" decoding="async" /> : <span className="ccp-noimg" aria-hidden="true" />}</span>
                <span className="ccp-mini-body">
                  <TypeChip type={it.type} />
                  <span className="ccp-mini-title">{it.title}</span>
                  <span className="ccp-by is-small"><CreatorAvatar creator={it.creator} size={20} /><span>{it.creator.name}</span></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href="/creator-werden" className="ccp-side-foot">Selbst Creator werden<ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></Link>
    </div>
  );
}

const CSS = `
.ccp-ava{display:inline-block;flex-shrink:0;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff}
.ccp-ava-txt{display:inline-grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font-weight:800;font-family:var(--font-heading,Poppins),sans-serif}
.ccp-kicker{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:linear-gradient(135deg,rgba(124,58,237,.12),rgba(14,165,233,.12));border:1px solid rgba(124,58,237,.25);color:#6D28D9;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.ccp-type{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;color:#6D28D9;font:700 10.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.ccp-type.is-light{position:absolute;top:10px;left:10px;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(0,0,0,.12)}
.ccp-noimg{display:block;width:100%;height:100%;background:linear-gradient(135deg,#7C3AED,#0EA5E9)}
.ccp-by{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:6px;color:#64748B;font-size:13px}
.ccp-by b{color:#0F172A;font-weight:700}
.ccp-by.is-small{font-size:12px;gap:6px;padding-top:2px;color:#475569;font-weight:600}

.ccp-side{padding:20px;border-radius:20px;background:linear-gradient(160deg,#FAF5FF 0%,#F0F9FF 100%);border:1px solid #E9D5FF}
.ccp-side-head{display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin-bottom:14px}
.ccp-side-h{margin:0;font:800 17px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.01em}
.ccp-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.ccp-mini{display:grid;grid-template-columns:76px minmax(0,1fr);gap:12px;align-items:center;padding:8px;border-radius:14px;background:#fff;border:1px solid #EDE9FE;text-decoration:none;color:inherit;transition:border-color .2s,box-shadow .2s}
.ccp-mini:hover{border-color:#C4B5FD;box-shadow:0 8px 22px rgba(124,58,237,.12)}
.ccp-mini-img{position:relative;align-self:stretch;min-height:76px;border-radius:10px;overflow:hidden;background:#EDE9FE}
.ccp-mini-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ccp-mini-body{display:flex;flex-direction:column;gap:4px;min-width:0}
.ccp-mini-title{font:700 14px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ccp-side-foot{display:inline-flex;align-items:center;gap:6px;margin-top:14px;color:#6D28D9;font-size:13px;font-weight:700;text-decoration:none}
.ccp-side-foot:hover{text-decoration:underline}

.ccp-section{margin-bottom:40px}
.ccp-sec-more{display:inline-flex;align-items:center;gap:6px;margin-top:16px;padding:10px 16px;border-radius:12px;background:#F5F3FF;border:1px solid #E9D5FF;color:#6D28D9;font:700 14px/1.2 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.ccp-sec-more:hover{background:#EDE9FE}
.ccp-sec-head{display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin-bottom:18px}
.ccp-sec-h{margin:0;font:800 clamp(22px,2.6vw,28px)/1.2 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.02em}
.ccp-sec-sub{margin:0;color:#64748B;font-size:15px;line-height:1.6}
.ccp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.ccp-card{display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #E9D5FF;text-decoration:none;color:inherit;box-shadow:0 2px 14px rgba(124,58,237,.06);transition:transform .3s,box-shadow .3s,border-color .3s}
.ccp-card:hover{transform:translateY(-3px);box-shadow:0 16px 38px rgba(124,58,237,.16);border-color:#C4B5FD}
.ccp-card-img{position:relative;aspect-ratio:16/10;overflow:hidden;background:#EDE9FE}
.ccp-card-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.ccp-card:hover .ccp-card-img img{transform:scale(1.05)}
.ccp-card-body{display:flex;flex-direction:column;gap:6px;padding:14px 16px 16px;flex:1}
.ccp-card-title{font:700 16.5px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.ccp-card-ex{color:#475569;font-size:13.5px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@media (max-width:640px){.ccp-grid{grid-template-columns:1fr}.ccp-side{padding:16px}}
@media (hover:none){.ccp-card:hover{transform:none}.ccp-card:hover .ccp-card-img img{transform:none}}
`;
