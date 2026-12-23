import Link from 'next/link';
import Container from '@/components/layout/Container';
import { loadCreatorContent } from '@/lib/creator-content-server';
import { contentHref, contentLabel, coverOf, initials } from '@/lib/creator-content';
import { BadgeCheck, ArrowRight, BookOpen, Lightbulb, Route, Users } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Startseite: neueste Beiträge unserer Creator (unter „Neu im Reiseblog“).
// Erscheint nur, wenn es freigegebene Creator-Beiträge gibt.
// ─────────────────────────────────────────────────────────────────────────────

const TYPE_ICON = { guide: BookOpen, tip: Lightbulb, route: Route };

function Avatar({ creator }) {
  return creator?.image
    ? <img src={creator.image} alt={creator.name ? `Profilbild von ${creator.name}` : 'Profilbild'} width={28} height={28} loading="lazy" className="lc-ava" />
    : <span className="lc-ava lc-ava-txt" aria-hidden="true">{initials(creator?.name)}</span>;
}

export default async function LatestCreatorContent() {
  const { items } = await loadCreatorContent({ limit: 4 });
  if (!items.length) return null;

  return (
    <section className="lc" aria-labelledby="lc-title">
      <style>{CSS}</style>
      <Container>
        <div className="lc-head">
          <div>
            <span className="lc-kicker"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />Creator</span>
            <h2 id="lc-title" className="lc-h2">Neu von unseren <span>Creatorn</span></h2>
            <p className="lc-sub">Echte Reiseerfahrungen: Guides, Geheimtipps und Routen von Reisenden, die selbst dort waren.</p>
          </div>
          <Link href="/creator" className="lc-all lc-all-top"><Users size={16} strokeWidth={2.4} aria-hidden="true" />Alle Creator</Link>
        </div>

        <ul className="lc-grid">
          {items.map(it => {
            const cover = coverOf(it);
            const Icon = TYPE_ICON[it.type] ?? BookOpen;
            return (
              <li key={it.id}>
                <Link href={contentHref(it.type, it.slug)} className="lc-card">
                  <span className="lc-img">
                    {cover ? <img src={cover} alt={it.title || contentLabel(it.type)} loading="lazy" decoding="async" /> : <span className="lc-noimg" aria-hidden="true" />}
                    <span className="lc-type"><Icon size={11} strokeWidth={2.4} aria-hidden="true" />{contentLabel(it.type)}</span>
                  </span>
                  <span className="lc-body">
                    {it.destination && <span className="lc-dest">{it.destination}</span>}
                    <span className="lc-title">{it.title}</span>
                    <span className="lc-by"><Avatar creator={it.creator} /><span>von <b>{it.creator.name}</b></span></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="lc-bottom">
          <Link href="/creator" className="lc-all"><Users size={16} strokeWidth={2.4} aria-hidden="true" />Alle Creator entdecken</Link>
          <Link href="/creator-werden" className="lc-join">Selbst Creator werden<ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" /></Link>
        </div>
        <nav className="lc-types" aria-label="Alle Beiträge nach Art">
          <span>Alle ansehen:</span>
          <Link href="/reiseguides"><BookOpen size={14} strokeWidth={2.4} aria-hidden="true" />Reiseguides</Link>
          <Link href="/reisetipps"><Lightbulb size={14} strokeWidth={2.4} aria-hidden="true" />Reisetipps</Link>
          <Link href="/reiserouten"><Route size={14} strokeWidth={2.4} aria-hidden="true" />Reiserouten</Link>
        </nav>
      </Container>
    </section>
  );
}

const CSS = `
.lc{position:relative;padding:clamp(56px,7vw,92px) 0;background:linear-gradient(180deg,#FFFFFF 0%,#FAF5FF 100%)}
.lc-head{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:clamp(24px,3.5vw,36px)}
.lc-kicker{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;background:linear-gradient(135deg,rgba(124,58,237,.1),rgba(14,165,233,.1));border:1px solid rgba(124,58,237,.25);color:#6D28D9;font:700 11.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:14px}
.lc-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(26px,3.4vw,40px);line-height:1.12;letter-spacing:-.025em;color:#0F172A}
.lc-h2 span{background:linear-gradient(135deg,#7C3AED,#0EA5E9);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.lc-sub{margin:12px 0 0;color:#64748B;font-size:clamp(15px,1.6vw,17px);line-height:1.65;max-width:560px}
.lc-all{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:14px;background:#0F172A;color:#fff;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;white-space:nowrap;transition:background .2s,transform .2s}
.lc-all:hover{background:#6D28D9;transform:translateY(-2px)}
.lc-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.lc-card{display:flex;flex-direction:column;height:100%;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #E9D5FF;text-decoration:none;color:inherit;box-shadow:0 4px 18px rgba(124,58,237,.06);transition:transform .3s,box-shadow .3s,border-color .3s}
.lc-card:hover{transform:translateY(-3px);box-shadow:0 16px 38px rgba(124,58,237,.16);border-color:#C4B5FD}
.lc-img{position:relative;display:block;aspect-ratio:4/3;overflow:hidden;background:#EDE9FE}
.lc-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.lc-card:hover .lc-img img{transform:scale(1.05)}
.lc-noimg{position:absolute;inset:0;background:linear-gradient(135deg,#7C3AED,#0EA5E9)}
.lc-type{position:absolute;top:10px;left:10px;display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.95);box-shadow:0 2px 8px rgba(0,0,0,.12);color:#6D28D9;font:700 10.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.lc-body{display:flex;flex-direction:column;gap:6px;padding:14px 16px 16px;flex:1}
.lc-dest{color:#0284C7;font:700 12px/1.2 var(--font-heading,Poppins),sans-serif}
.lc-title{font:700 16px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.lc-by{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:8px;color:#64748B;font-size:13px}
.lc-by b{color:#0F172A;font-weight:700}
.lc-ava{display:inline-block;flex-shrink:0;width:28px;height:28px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff}
.lc-ava-txt{display:inline-grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 11px/1 var(--font-heading,Poppins),sans-serif}
.lc-types{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;margin-top:16px;color:#64748B;font-size:13.5px}
.lc-types a{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:999px;background:#F5F3FF;border:1px solid #DDD6FE;color:#5B21B6;font:700 13.5px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.lc-types a:hover{background:#EDE9FE}
.lc-bottom{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px 22px;margin-top:clamp(24px,3.5vw,36px)}
.lc-bottom .lc-all{display:none}
.lc-join{display:inline-flex;align-items:center;gap:6px;color:#6D28D9;font:700 14.5px/1.2 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.lc-join:hover{text-decoration:underline}
@media (max-width:1000px){.lc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){
  .lc-head{display:block}
  .lc-all-top{display:none}
  .lc-bottom{flex-direction:column}
  .lc-bottom .lc-all{display:inline-flex;width:100%}
  .lc-grid{grid-template-columns:1fr;gap:12px}
  .lc-card{display:grid;grid-template-columns:112px minmax(0,1fr)}
  .lc-img{aspect-ratio:auto;min-height:112px}
  .lc-type{top:8px;left:8px;padding:4px 7px;font-size:9.5px}
  .lc-body{padding:12px 14px}
  .lc-title{font-size:15px;-webkit-line-clamp:2}
}
@media (hover:none){.lc-card:hover{transform:none}.lc-card:hover .lc-img img{transform:none}}
`;
