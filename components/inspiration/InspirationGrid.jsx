'use client';

// Reiseinspirationen: Filter nach Kategorie, große Titelkachel und Bildkacheln
// im Magazin-Stil (Text auf dem Bild). Partnerlinks sind als „Anzeige“ markiert.
// Nach den ersten Kacheln steht eine kompakte Newsletter-Anmeldung.

import { Fragment, useMemo, useState } from 'react';
import { MapPin, ArrowUpRight, ArrowRight, Clock, Tag } from 'lucide-react';
import { buildInspirationHref, getCtaLabel, PROVIDER_LABELS, INSPIRATION_CATEGORIES } from '@/lib/inspiration-items';
import NewsletterInline from '@/components/newsletter/NewsletterInline';

const BADGE_COLORS = {
  Beliebt: '#FB923C', Traumziel: '#A78BFA', Geheimtipp: '#34D399', Trending: '#22D3EE', Luxus: '#FBBF24',
};
const NEWSLETTER_AFTER = 6; // Newsletter nach so vielen Kacheln

function linkProps(item) {
  const href = buildInspirationHref(item);
  const isPartner = href.startsWith('/go/') || href.startsWith('http');
  const newTab = isPartner && item.open_in_new_tab !== false;
  return {
    href, isPartner,
    attrs: { href, target: newTab ? '_blank' : undefined, rel: isPartner ? 'sponsored noopener' : undefined },
  };
}

function Meta({ item }) {
  if (!item.price_hint && !item.duration_hint) return null;
  return (
    <span className="ig-meta">
      {item.price_hint && <span className="ig-chip is-price"><Tag size={12} strokeWidth={2.4} aria-hidden="true" />{/^ab\b/i.test(item.price_hint) ? item.price_hint : `ab ${item.price_hint}`}</span>}
      {item.duration_hint && <span className="ig-chip"><Clock size={12} strokeWidth={2.4} aria-hidden="true" />{item.duration_hint}</span>}
    </span>
  );
}

function Tile({ item, featured = false, eager = false }) {
  const { attrs, isPartner } = linkProps(item);
  const cta = getCtaLabel(item);
  const provider = PROVIDER_LABELS[item.provider_key];
  const place = [item.destination, item.country].filter(Boolean).join(', ');
  const Arrow = isPartner ? ArrowUpRight : ArrowRight;
  return (
    <a {...attrs} className={`ig-tile${featured ? ' is-featured' : ''}`}
      aria-label={`${item.title}${place ? ` – ${place}` : ''}: ${cta}${isPartner ? ' (Anzeige)' : ''}`}>
      <img src={item.image_url} alt={item.image_alt || item.title} loading={eager ? 'eager' : 'lazy'} decoding="async" className="ig-img"
        onError={e => { e.currentTarget.style.display = 'none'; }} />
      <span className="ig-shade" aria-hidden="true" />
      <span className="ig-top">
        <span className="ig-tags">
          {item.badge && <span className="ig-badge" style={{ '--ig-c': BADGE_COLORS[item.badge] ?? '#E2E8F0' }}><span className="ig-dot" aria-hidden="true" />{item.badge}</span>}
          {item.category && <span className="ig-cat">{item.category}</span>}
        </span>
        {isPartner && <span className="ig-ad">Anzeige</span>}
      </span>
      <span className="ig-body">
        {place && <span className="ig-place"><MapPin size={13} strokeWidth={2.4} aria-hidden="true" />{place}</span>}
        <span className="ig-title">{item.title}</span>
        {(item.subtitle || item.description) && <span className="ig-desc">{item.subtitle || item.description}</span>}
        <Meta item={item} />
        <span className="ig-foot">
          <span className="ig-cta">{cta}<Arrow size={15} strokeWidth={2.6} aria-hidden="true" /></span>
          {isPartner && provider && <span className="ig-via">über {provider}</span>}
        </span>
      </span>
    </a>
  );
}

export default function InspirationGrid({ items = [] }) {
  const [active, setActive] = useState('Alle');

  // Nur Kategorien anzeigen, zu denen es auch Ideen gibt – mit Anzahl
  const filters = useMemo(() => {
    const counts = {};
    items.forEach(i => { if (i.category) counts[i.category] = (counts[i.category] ?? 0) + 1; });
    const known = INSPIRATION_CATEGORIES.filter(c => counts[c]);
    const extra = Object.keys(counts).filter(c => !INSPIRATION_CATEGORIES.includes(c));
    return [{ name: 'Alle', count: items.length }, ...[...known, ...extra].map(c => ({ name: c, count: counts[c] }))];
  }, [items]);

  const featured = active === 'Alle' ? (items.find(i => i.is_featured) ?? null) : null;
  const list = (active === 'Alle' ? items : items.filter(i => i.category === active)).filter(i => i !== featured);

  return (
    <div className="ig">
      <style>{CSS}</style>
      <div className="ig-filter-wrap">
        <div className="ig-filters" role="tablist" aria-label="Kategorien">
          {filters.map(f => (
            <button key={f.name} type="button" role="tab" aria-selected={active === f.name}
              className={`ig-filter${active === f.name ? ' is-active' : ''}`} onClick={() => setActive(f.name)}>
              {f.name}<span className="ig-count">{f.count}</span>
            </button>
          ))}
        </div>
      </div>

      {featured && <Tile item={featured} featured eager />}

      {list.length > 0 ? (
        <div className="ig-grid">
          {list.map((item, i) => (
            <Fragment key={item.id ?? i}>
              <Tile item={item} eager={!featured && i < 3} />
              {i === Math.min(NEWSLETTER_AFTER, list.length) - 1 && (
                <div className="ig-span"><NewsletterInline source="inspiration" /></div>
              )}
            </Fragment>
          ))}
        </div>
      ) : (
        <p className="ig-empty">In dieser Kategorie gibt es gerade keine Ideen.</p>
      )}

      <p className="ig-note">Mit „Anzeige“ markierte Kacheln führen zu Partnern. Bei einer Buchung erhalten wir eine Provision – für dich ändert sich der Preis nicht. Preisangaben sind Richtwerte, maßgeblich ist das Angebot des Anbieters.</p>
    </div>
  );
}

const CSS = `
.ig-filter-wrap{position:sticky;top:81px;z-index:5;margin:0 -8px 32px;padding:10px 8px;background:rgba(255,255,255,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.ig-filters{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.ig-filters::-webkit-scrollbar{display:none}
.ig-filter{flex-shrink:0;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;color:#334155;font:600 14px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;transition:all .2s ease}
.ig-filter:hover{border-color:#7DD3FC}
.ig-filter.is-active{background:#0F172A;border-color:#0F172A;color:#fff}
.ig-count{min-width:22px;height:22px;padding:0 6px;border-radius:999px;display:inline-grid;place-items:center;background:#F1F5F9;color:#64748B;font-size:12px}
.ig-filter.is-active .ig-count{background:rgba(255,255,255,.18);color:#fff}

.ig-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.ig-span{grid-column:1/-1;margin:8px 0}
.ig-tile{position:relative;display:block;aspect-ratio:4/5;border-radius:24px;overflow:hidden;isolation:isolate;background:linear-gradient(135deg,#0EA5E9,#6366F1);color:#fff;text-decoration:none;box-shadow:0 10px 30px rgba(15,23,42,.14);transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s ease;-webkit-tap-highlight-color:transparent}
.ig-tile:hover{transform:translateY(-6px);box-shadow:0 26px 60px rgba(14,165,233,.25)}
.ig-tile:focus-visible{outline:3px solid #0EA5E9;outline-offset:3px}
.ig-tile.is-featured{aspect-ratio:auto;min-height:clamp(420px,52vw,560px);margin-bottom:28px;border-radius:28px}
.ig-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transform:scale(1.02);transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
.ig-tile:hover .ig-img{transform:scale(1.09)}
.ig-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(2,6,23,.45) 0%,rgba(2,6,23,0) 26%,rgba(2,6,23,0) 42%,rgba(2,6,23,.6) 70%,rgba(2,6,23,.92) 100%)}
.ig-tile.is-featured .ig-shade{background:linear-gradient(90deg,rgba(2,6,23,.88) 0%,rgba(2,6,23,.55) 40%,rgba(2,6,23,0) 75%),linear-gradient(180deg,rgba(2,6,23,.35) 0%,rgba(2,6,23,0) 30%)}
.ig-top{position:absolute;top:16px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.ig-tags{display:flex;flex-wrap:wrap;gap:6px}
.ig-badge,.ig-cat{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:rgba(15,23,42,.55);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:700 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.ig-cat{text-transform:none;letter-spacing:0;font-weight:600}
.ig-dot{width:8px;height:8px;border-radius:50%;background:var(--ig-c)}
.ig-ad{flex-shrink:0;padding:4px 8px;border-radius:7px;background:rgba(255,255,255,.9);color:#475569;font-size:10.5px;font-weight:700}
.ig-body{position:absolute;left:0;right:0;bottom:0;padding:22px;display:flex;flex-direction:column;gap:6px}
.ig-tile.is-featured .ig-body{top:0;justify-content:center;max-width:620px;padding:clamp(28px,4vw,56px)}
.ig-place{display:inline-flex;align-items:center;gap:5px;color:#BAE6FD;font-size:13px;font-weight:600}
.ig-title{font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(21px,2vw,25px);line-height:1.12;letter-spacing:-.015em;text-shadow:0 2px 16px rgba(0,0,0,.35)}
.ig-tile.is-featured .ig-title{font-size:clamp(30px,4vw,48px)}
.ig-desc{color:rgba(241,245,249,.88);font-size:14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ig-tile.is-featured .ig-desc{font-size:16px;-webkit-line-clamp:3}
.ig-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.ig-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:9px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);font-size:12.5px;font-weight:600}
.ig-chip.is-price{background:rgba(251,191,36,.2);border-color:rgba(251,191,36,.45);color:#FDE68A}
.ig-foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:10px}
.ig-cta{display:inline-flex;align-items:center;gap:7px;padding:11px 17px;border-radius:13px;background:#fff;color:#0F172A;font:700 14px/1 var(--font-heading,Poppins),sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.25);transition:background .25s ease,color .25s ease,gap .25s ease}
.ig-tile:hover .ig-cta{background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;gap:10px}
.ig-via{font-size:12px;color:rgba(226,232,240,.75)}
.ig-empty{text-align:center;color:#64748B;padding:48px 0}
.ig-note{margin:36px auto 0;max-width:680px;text-align:center;font-size:12.5px;line-height:1.55;color:#94A3B8}

@media (max-width:1024px){.ig-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}}
@media (max-width:640px){
  .ig-filter-wrap{top:81px;margin:0 -16px 22px;padding:10px 0}
  .ig-filters{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:0 16px;scroll-padding-left:16px;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}
  .ig-grid{grid-template-columns:1fr;gap:16px}
  .ig-tile{aspect-ratio:4/4.6;border-radius:22px}
  .ig-tile.is-featured{min-height:0;aspect-ratio:3/4;margin-bottom:16px}
  .ig-tile.is-featured .ig-body{top:auto;justify-content:flex-end;padding:22px}
  .ig-tile.is-featured .ig-shade{background:linear-gradient(180deg,rgba(2,6,23,.4) 0%,rgba(2,6,23,0) 30%,rgba(2,6,23,.65) 65%,rgba(2,6,23,.95) 100%)}
  .ig-tile.is-featured .ig-title{font-size:30px}
  .ig-body{padding:18px}
}
@media (hover:none){.ig-tile:hover{transform:none}.ig-tile:hover .ig-img{transform:scale(1.02)}}
@media (prefers-reduced-motion:reduce){.ig-tile,.ig-img,.ig-cta,.ig-filter{transition:none}}
`;
