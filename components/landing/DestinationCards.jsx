import Link from 'next/link';
import { ArrowUpRight, ArrowRight, MapPin } from 'lucide-react';
import Container from '@/components/layout/Container';
import { buildHomepageSuggestionHref } from '@/lib/homepage-suggestions';

// Startseite „Traumziele“: große Bildkacheln im Magazin-Stil.
// Desktop: eine große Kachel links, drei kleinere rechts (Bento-Raster).
// Handy: wischbare Reihe hoher Kacheln. Partnerlinks sind als „Anzeige“ markiert.

const BADGE_COLORS = {
  Beliebt:    '#FB923C',
  Traumziel:  '#A78BFA',
  Geheimtipp: '#34D399',
  Trending:   '#22D3EE',
};

// Knopftext passend zum Anbieter
function ctaLabel(s) {
  if (s.link_mode === 'internal') return 'Entdecken';
  if (s.link_mode === 'funnel') return 'Reise planen';
  switch (s.provider_key) {
    case 'check24':
    case 'check24_urlaub':    return 'Reisen vergleichen';
    case 'check24_hotel':     return 'Hotels vergleichen';
    case 'check24_mietwagen': return 'Mietwagen vergleichen';
    case 'getyourguide':      return 'Erlebnisse ansehen';
    default:                  return 'Angebote ansehen';
  }
}

function Tile({ s, featured, index }) {
  const href = buildHomepageSuggestionHref(s);
  const isPartner = href.startsWith('/go/') || href.startsWith('http');
  const newTab = isPartner && s.open_in_new_tab !== false;
  const badgeColor = BADGE_COLORS[s.badge] ?? '#E2E8F0';
  const Arrow = isPartner ? ArrowUpRight : ArrowRight;

  return (
    <a
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={isPartner ? 'sponsored noopener' : undefined}
      className={`dc-tile${featured ? ' is-featured' : ''}`}
      aria-label={`${s.title}${s.country ? `, ${s.country}` : ''} – ${ctaLabel(s)}${isPartner ? ' (Anzeige)' : ''}`}
    >
      <img
        src={s.image_url}
        alt={s.image_alt || `${s.title}${s.country ? `, ${s.country}` : ''}`}
        loading={index < 2 ? 'eager' : 'lazy'}
        decoding="async"
        className="dc-img"
      />
      <span className="dc-shade" aria-hidden="true" />

      <span className="dc-top">
        {s.badge && (
          <span className="dc-badge" style={{ '--dc-badge': badgeColor }}>
            <span className="dc-dot" aria-hidden="true" />{s.badge}
          </span>
        )}
        {isPartner && <span className="dc-ad">Anzeige</span>}
      </span>

      <span className="dc-body">
        {s.country && <span className="dc-country"><MapPin size={13} strokeWidth={2.4} aria-hidden="true" />{s.country}</span>}
        <span className="dc-title">{s.title}</span>
        {s.description && <span className="dc-desc">{s.description}</span>}
        <span className="dc-cta">{ctaLabel(s)}<Arrow size={16} strokeWidth={2.6} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

export default function DestinationCards({ suggestions = [] }) {
  const list = suggestions.slice(0, 4);
  if (!list.length) return null;

  return (
    <section className="dc-section" aria-labelledby="dc-h">
      <style>{CSS}</style>
      <span className="dc-glow dc-glow-a" aria-hidden="true" />
      <span className="dc-glow dc-glow-b" aria-hidden="true" />
      <Container>
        <div className="dc-head">
          <span className="dc-eyebrow">Lass dich inspirieren</span>
          <h2 id="dc-h" className="dc-h2">Traumziele, die dir <span>gefallen könnten</span></h2>
          <p className="dc-sub">Von tropischen Stränden bis zu pulsierenden Metropolen – unsere aktuellen Lieblingsziele mit direktem Weg zu den besten Angeboten.</p>
        </div>

        <div className={`dc-grid n${list.length}`}>
          {list.map((s, i) => <Tile key={s.id ?? i} s={s} featured={i === 0 && list.length > 1} index={i} />)}
        </div>

        <div className="dc-foot">
          <Link href="/inspiration" className="dc-more">Mehr Inspiration<ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" /></Link>
          <Link href="/#reiseplaner" className="dc-more is-ghost">Passendes Ziel finden</Link>
        </div>
        <p className="dc-note">Mit „Anzeige“ markierte Kacheln führen zu Partnern. Bei einer Buchung erhalten wir eine Provision – für dich ändert sich der Preis nicht.</p>
      </Container>
    </section>
  );
}

const CSS = `
.dc-section{position:relative;overflow:hidden;background:radial-gradient(120% 80% at 50% 0%,#11264A 0%,#0B1730 55%,#070F22 100%);padding:clamp(72px,9vw,112px) 0;color:#fff}
.dc-glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.35;pointer-events:none}
.dc-glow-a{width:520px;height:520px;background:#0EA5E9;top:-200px;left:-160px}
.dc-glow-b{width:460px;height:460px;background:#F59E0B;bottom:-240px;right:-140px;opacity:.18}
.dc-head{position:relative;text-align:center;max-width:720px;margin:0 auto clamp(36px,5vw,56px)}
.dc-eyebrow{display:inline-block;padding:6px 16px;border-radius:999px;border:1px solid rgba(125,211,252,.35);background:rgba(14,165,233,.12);color:#7DD3FC;font:700 12px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:18px}
.dc-h2{margin:0 0 14px;color:#fff;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(30px,4.6vw,52px);line-height:1.08;letter-spacing:-.025em}
.dc-h2 span{background:linear-gradient(120deg,#67E8F9 0%,#38BDF8 45%,#FBBF24 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.dc-sub{margin:0;color:rgba(226,232,240,.78);font-size:clamp(15px,1.8vw,17px);line-height:1.65}

.dc-grid{position:relative;display:grid;gap:18px;grid-template-columns:1.25fr 1fr 1fr;grid-template-rows:repeat(2,minmax(240px,1fr));min-height:600px}
.dc-grid .dc-tile.is-featured{grid-row:span 2}
.dc-grid.n4 .dc-tile:nth-child(4){grid-column:span 2}
.dc-grid.n3{grid-template-columns:1.3fr 1fr}
.dc-grid.n2{grid-template-columns:1fr 1fr;grid-template-rows:1fr}
.dc-grid.n2 .dc-tile.is-featured{grid-row:auto}
.dc-grid.n1{grid-template-columns:1fr;grid-template-rows:1fr}

.dc-tile{position:relative;display:block;border-radius:26px;overflow:hidden;background:#1E293B;color:#fff;text-decoration:none;isolation:isolate;box-shadow:0 20px 50px rgba(0,0,0,.35);outline:1px solid rgba(255,255,255,.08);outline-offset:-1px;transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s ease;-webkit-tap-highlight-color:transparent}
.dc-tile:hover{transform:translateY(-6px);box-shadow:0 30px 70px rgba(14,165,233,.28),0 10px 30px rgba(0,0,0,.4)}
.dc-tile:focus-visible{outline:3px solid #7DD3FC;outline-offset:3px}
.dc-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.02);transition:transform 1.2s cubic-bezier(.2,.8,.2,1);z-index:-2}
.dc-tile:hover .dc-img{transform:scale(1.1)}
.dc-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(2,6,23,.45) 0%,rgba(2,6,23,0) 28%,rgba(2,6,23,0) 45%,rgba(2,6,23,.55) 72%,rgba(2,6,23,.9) 100%)}
.dc-top{position:absolute;top:16px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.dc-badge{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(15,23,42,.55);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:700 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.08em;text-transform:uppercase}
.dc-dot{width:8px;height:8px;border-radius:50%;background:var(--dc-badge);box-shadow:0 0 0 3px color-mix(in srgb,var(--dc-badge) 30%,transparent)}
.dc-ad{padding:4px 8px;border-radius:7px;background:rgba(255,255,255,.88);color:#475569;font-size:10.5px;font-weight:700}
.dc-body{position:absolute;left:0;right:0;bottom:0;padding:22px 24px 24px;display:flex;flex-direction:column;gap:6px}
.dc-country{display:inline-flex;align-items:center;gap:5px;color:#BAE6FD;font-size:13px;font-weight:600}
.dc-title{font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(24px,2.4vw,30px);line-height:1.05;letter-spacing:-.02em;text-shadow:0 2px 18px rgba(0,0,0,.35)}
.dc-tile.is-featured .dc-title{font-size:clamp(32px,3.6vw,46px)}
.dc-desc{color:rgba(241,245,249,.88);font-size:14.5px;line-height:1.5;max-width:46ch}
.dc-cta{align-self:flex-start;margin-top:10px;display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:14px;background:#fff;color:#0F172A;font:700 14px/1 var(--font-heading,Poppins),sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:background .25s ease,color .25s ease,gap .25s ease}
.dc-tile:hover .dc-cta{background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;gap:11px}

.dc-foot{position:relative;display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin-top:clamp(32px,4vw,44px)}
.dc-more{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 26px;border-radius:14px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;font:700 15px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;box-shadow:0 10px 30px rgba(14,165,233,.35)}
.dc-more.is-ghost{background:transparent;border:1.5px solid rgba(255,255,255,.3);box-shadow:none}
.dc-more.is-ghost:hover{border-color:#7DD3FC}
.dc-note{position:relative;margin:18px auto 0;max-width:620px;text-align:center;font-size:12.5px;color:rgba(203,213,225,.6);line-height:1.5}

@media (max-width:1024px){
  .dc-grid,.dc-grid.n3,.dc-grid.n4{grid-template-columns:1fr 1fr;grid-template-rows:none;min-height:0}
  .dc-grid .dc-tile{min-height:340px}
  .dc-grid .dc-tile.is-featured{grid-row:auto;grid-column:span 2;min-height:420px}
  .dc-grid.n4 .dc-tile:nth-child(4){grid-column:span 2;min-height:360px}
}
@media (max-width:640px){
  .dc-grid,.dc-grid.n2,.dc-grid.n3,.dc-grid.n4{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:4px 16px 18px;scroll-padding-left:16px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .dc-grid::-webkit-scrollbar{display:none}
  .dc-grid .dc-tile,.dc-grid .dc-tile.is-featured{flex:0 0 82%;min-height:0;aspect-ratio:3/4.2;scroll-snap-align:start;border-radius:22px}
  .dc-tile.is-featured .dc-title,.dc-title{font-size:28px}
  .dc-body{padding:18px 18px 20px}
  .dc-desc{font-size:14px}
  .dc-foot{flex-direction:column;align-items:stretch}
}
@media (hover:none){.dc-tile:hover{transform:none}.dc-tile:hover .dc-img{transform:scale(1.02)}}
@media (prefers-reduced-motion:reduce){.dc-tile,.dc-img,.dc-cta{transition:none}.dc-tile:hover .dc-img{transform:scale(1.02)}}
`;
