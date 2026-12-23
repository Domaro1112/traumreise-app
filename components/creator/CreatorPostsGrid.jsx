'use client';

// Beiträge eines Creators auf seinem Profil (unter dem Aufmacher).
// Bleibt auch bei vielen Beiträgen übersichtlich: Filter nach Art, erst 6 Karten, dann „Mehr anzeigen“.
// Die Karten-Stile (cp-post …) kommen aus CreatorProfileScreen.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Lightbulb, Route, ArrowRight, ChevronDown } from 'lucide-react';
import ErlebtSiegel from '@/components/creator/ErlebtSiegel';

const ICON = { guide: BookOpen, tip: Lightbulb, route: Route };
const TABS = [
  { key: 'guide', label: 'Guides' },
  { key: 'route', label: 'Routen' },
  { key: 'tip', label: 'Tipps' },
];
const PAGE = 6;

/**
 * posts: [{ id, type, title, excerpt, destination, img, href, meta, isNew, typeLabel, typeBg, typeFg }]
 * featuredId: der Aufmacher darüber – erscheint bei „Alle“ nicht noch einmal
 */
export default function CreatorPostsGrid({ posts = [], featuredId = null }) {
  const [filter, setFilter] = useState('all');
  const [visible, setVisible] = useState(PAGE);

  const counts = useMemo(() => {
    const c = {};
    posts.forEach(p => { c[p.type] = (c[p.type] ?? 0) + 1; });
    return c;
  }, [posts]);
  const tabs = TABS.filter(t => counts[t.key]);
  const showTabs = posts.length > 4 && tabs.length > 1;

  const list = filter === 'all' ? posts.filter(p => p.id !== featuredId) : posts.filter(p => p.type === filter);
  if (!showTabs && list.length === 0) return null;
  const shown = list.slice(0, visible);
  const rest = list.length - shown.length;
  const size = list.length === 1 ? ' is-one' : list.length === 2 ? ' is-two' : '';

  const pick = key => { setFilter(key); setVisible(PAGE); };

  return (
    <div className="cpg">
      {showTabs && (
        <div className="cpg-tabs" role="group" aria-label="Beiträge filtern">
          <button type="button" className={`cpg-tab${filter === 'all' ? ' is-on' : ''}`} aria-pressed={filter === 'all'} onClick={() => pick('all')}>
            Alle<span className="cpg-n">{posts.length}</span>
          </button>
          {tabs.map(t => (
            <button key={t.key} type="button" className={`cpg-tab${filter === t.key ? ' is-on' : ''}`} aria-pressed={filter === t.key} onClick={() => pick(t.key)}>
              {t.label}<span className="cpg-n">{counts[t.key]}</span>
            </button>
          ))}
        </div>
      )}

      {shown.length > 0 && (
        <div className={`cp-posts${size}`}>
          {shown.map(item => {
            const Icon = ICON[item.type] ?? BookOpen;
            return (
              <Link key={item.id} href={item.href} className="cp-post">
                {item.img && (
                  <div className="cp-post-img">
                    <img src={item.img} alt={item.title || ''} loading="lazy" />
                    {item.isNew && <span className="cpg-new">Neu</span>}
                  </div>
                )}
                <div className="cp-post-body">
                  <span className="cpg-chips">
                    <span className="cp-type" style={{ background: item.typeBg, color: item.typeFg }}><Icon size={15} aria-hidden="true" />{item.typeLabel}</span>
                    {item.isNew && !item.img && <span className="cpg-new is-inline">Neu</span>}
                  </span>
                  <span className="cp-post-title">{item.title}</span>
                  <ErlebtSiegel experience={item.experience} variant="inline" />
                  {item.excerpt && <span className="cp-post-ex">{item.excerpt.length > 120 ? `${item.excerpt.slice(0, 118)}…` : item.excerpt}</span>}
                  <span className="cp-post-meta">
                    <span>{item.meta}</span>
                    <span className="cp-more">Lesen<ArrowRight size={16} aria-hidden="true" /></span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {rest > 0 && (
        <div className="cpg-morewrap">
          <button type="button" className="cpg-more" onClick={() => setVisible(v => v + PAGE)}>
            Mehr anzeigen <span className="cpg-more-n">({rest} weitere)</span><ChevronDown size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      <style>{`
.cpg-tabs{display:flex;gap:8px;margin-top:24px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}
.cpg-tabs::-webkit-scrollbar{display:none}
.cpg-tab{flex-shrink:0;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #E2E8F0;background:#fff;color:#334155;font:700 14px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;transition:background .2s,border-color .2s,color .2s}
.cpg-tab:hover{border-color:#94A3B8}
.cpg-tab.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.cpg-n{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#F1F5F9;color:#475569;font-size:12px}
.cpg-tab.is-on .cpg-n{background:rgba(255,255,255,.18);color:#fff}
.cpg .cp-post-img{position:relative}
.cpg-chips{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cpg-new{position:absolute;top:12px;left:12px;padding:5px 10px;border-radius:999px;background:#EA580C;color:#fff;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 12px rgba(234,88,12,.35)}
.cpg-new.is-inline{position:static;box-shadow:none}
.cpg-morewrap{display:flex;justify-content:center;margin-top:24px}
.cpg-more{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 24px;border-radius:14px;border:1px solid #CBD5E1;background:#fff;color:#0F172A;font:700 15px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;transition:border-color .2s,box-shadow .2s}
.cpg-more:hover{border-color:#0F172A;box-shadow:0 8px 20px rgba(15,23,42,.08)}
.cpg-more-n{color:#64748B;font-weight:600}
@media (max-width:640px){
  .cpg-tabs{margin-top:18px}
  .cpg-more{width:100%;justify-content:center}
  /* Viele Beiträge auf dem Handy: kompakte Zeilen statt hoher Karten */
  .cpg .cp-posts:not(.is-one):not(.is-two){gap:10px}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post{flex-direction:row;border-radius:16px}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post-img{flex:0 0 108px;aspect-ratio:auto;min-height:118px}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post-img img{position:absolute;inset:0;height:100%}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post-body{padding:12px 14px;gap:6px;min-width:0}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post-title{font-size:15.5px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post-ex{display:none}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-type{padding:4px 8px;font-size:12px}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cp-post-meta{font-size:12.5px;padding-top:0}
  .cpg .cp-posts:not(.is-one):not(.is-two) .cpg-new{top:8px;left:8px;padding:4px 7px;font-size:10px}
}
      `}</style>
    </div>
  );
}
