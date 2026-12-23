'use client';

// Reiseblog-Übersicht:
// 1. kompakter Kopfbereich
// 2. Highlight: großer Aufmacher + drei neueste Artikel daneben
// 3. Artikel mit Seitenleiste (Suche, Kategorien, Themen, Newsletter, Reisefinder);
//    auf dem Handy stehen Suche und Kategorien oben, die Seitenleiste darunter
// 4. Checklisten & Tipps

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Container from '@/components/layout/Container';
import { focusStyle } from '@/lib/hero-config';
import { Search, X, Clock, CalendarDays, ArrowRight, BookOpen, Compass, CheckSquare, Sparkles, Hash, Flame, BadgeCheck } from 'lucide-react';
import { focusVars } from '@/lib/image-focus';
import { formatGermanDate, readingTimeShort } from '@/lib/format-date';
import NewsletterInline from '@/components/newsletter/NewsletterInline';
import CreatorContentPreview from '@/components/creator/CreatorContentPreview';

const PAGE_SIZE = 12;

// Bilder unter public/images/tipps/. Jede Kachel hat ein festes Ziel:
// href = eigene Seite, slug = Blogartikel. Fehlt der Artikel (gelöscht/unveröffentlicht),
// sucht die Kachel stattdessen nach dem Stichwort.
const CHECKLISTEN = [
  { title: 'Packliste Strand',   desc: 'Was du für den perfekten Strandurlaub wirklich brauchst.',      image: '/images/tipps/packliste.jpg',    href: '/koffer-gepaeck', cta: 'Zur Packliste', search: 'Packliste' },
  { title: 'Unterkunft wählen',  desc: 'Ferienhaus oder Hotel? So findest du die passende Unterkunft.',  image: '/images/tipps/unterkunft.jpg',   slug: 'ferienhaus-oder-hotel-familien-vergleich', search: 'Unterkunft' },
  { title: 'Günstig reisen',     desc: 'Die besten Strategien für günstige Flüge und Sparpreise.',      image: '/images/tipps/budget.jpg',       slug: 'guenstige-fluege-finden', search: 'Günstig' },
  { title: 'Krank im Urlaub',    desc: 'Was du im Notfall tun solltest – Schritt für Schritt erklärt.', image: '/images/tipps/versicherung.jpg', slug: 'im-urlaub-krank-werden-ratgeber', search: 'krank' },
];

const lower = v => String(v ?? '').toLowerCase();

// Ziel einer Checklisten-Kachel: eigene Seite oder fest zugeordneter Blogartikel
function tipTarget(articles, c) {
  if (c.href) return c.href;
  return c.slug && articles.some(a => a.slug === c.slug && !a.isCreator) ? `/reiseblog/${c.slug}` : null;
}
const byDate = (a, b) => String(b.date ?? '').localeCompare(String(a.date ?? ''));

function Meta({ a, light = false }) {
  return (
    <span className={`bp-meta${light ? ' is-light' : ''}`}>
      {a.date && <span><CalendarDays size={12} strokeWidth={2.2} aria-hidden="true" />{formatGermanDate(a.date)}</span>}
      {a.readingTime && <span><Clock size={12} strokeWidth={2.2} aria-hidden="true" />{readingTimeShort(a.readingTime)}</span>}
    </span>
  );
}

// Creator-Beiträge stehen mit in der Liste, sind aber klar gekennzeichnet
// und führen auf ihre eigene Seite (/reiseguides/…, /reisetipps/…, /reiserouten/…).
function Card({ a }) {
  return (
    <Link href={a.href ?? `/reiseblog/${a.slug}`} className={`bp-card${a.isCreator ? ' is-creator' : ''}`}>
      <span className="bp-card-img">
        {a.imageUrl
          ? <img src={a.imageUrl} className="hero-focus-img" alt={a.title || ''} loading="lazy" decoding="async" style={focusVars(a.imageUrl)} />
          : <span className="bp-card-noimg" aria-hidden="true" />}
        {a.isCreator
          ? <span className="bp-cat is-creator"><BadgeCheck size={12} strokeWidth={2.6} aria-hidden="true" />Creator · {a.typeLabel}</span>
          : a.category && <span className="bp-cat">{a.category}</span>}
      </span>
      <span className="bp-card-body">
        <Meta a={a} />
        <span className="bp-card-title">{a.title}</span>
        {a.excerpt && <span className="bp-card-ex">{a.excerpt}</span>}
        {a.isCreator && (
          <span className="bp-by">
            {a.creatorImage
              ? <img src={a.creatorImage} alt={a.creatorName ? `Profilbild von ${a.creatorName}` : 'Profilbild'} width={22} height={22} loading="lazy" className="bp-by-ava" />
              : <span className="bp-by-ava bp-by-txt" aria-hidden="true">{String(a.creatorName || '?').slice(0, 1).toUpperCase()}</span>}
            <span>von <b>{a.creatorName}</b></span>
          </span>
        )}
        <span className="bp-more">Weiterlesen<ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></span>
      </span>
    </Link>
  );
}

function Highlight({ lead, side }) {
  return (
    <section className="bp-hl" aria-label="Highlights">
      <Container>
        <div className="bp-hl-grid">
          <Link href={lead.href ?? `/reiseblog/${lead.slug}`} className="bp-lead">
            {lead.imageUrl
              ? <img src={lead.imageUrl} className="hero-focus-img" alt={lead.title || ''} decoding="async" style={focusVars(lead.imageUrl)} />
              : <span className="bp-card-noimg" aria-hidden="true" style={{ position: 'absolute', inset: 0 }} />}
            <span className="bp-lead-shade" aria-hidden="true" />
            <span className="bp-lead-body">
              <span className="bp-lead-tags">
                <span className="bp-lead-badge"><Flame size={13} strokeWidth={2.4} aria-hidden="true" />{lead.featured || lead.highlightedAt ? 'Highlight' : 'Neu'}</span>
                {lead.isCreator
                  ? <span className="bp-cat is-creator bp-lead-creator"><BadgeCheck size={12} strokeWidth={2.6} aria-hidden="true" />Creator · {lead.typeLabel}</span>
                  : lead.category && <span className="bp-lead-cat">{lead.category}</span>}
              </span>
              <span className="bp-lead-title">{lead.title}</span>
              {lead.excerpt && <span className="bp-lead-ex">{lead.excerpt}</span>}
              {lead.isCreator && lead.creatorName && <span className="bp-lead-by">von <b>{lead.creatorName}</b></span>}
              <span className="bp-lead-foot">
                <span className="bp-lead-cta">{lead.isCreator ? 'Beitrag lesen' : 'Artikel lesen'}<ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" /></span>
                <Meta a={lead} light />
              </span>
            </span>
          </Link>

          {side.length > 0 && (
            <div className="bp-side-list">
              <p className="bp-side-head"><Sparkles size={14} strokeWidth={2.4} aria-hidden="true" />Neu im Blog</p>
              {side.map(a => (
                <Link key={a.slug} href={a.href ?? `/reiseblog/${a.slug}`} className="bp-mini">
                  <span className="bp-mini-img">
                    {a.imageUrl
                      ? <img src={a.imageUrl} className="hero-focus-img" alt={a.title || ''} loading="lazy" style={focusVars(a.imageUrl)} />
                      : <span className="bp-card-noimg" aria-hidden="true" style={{ position: 'absolute', inset: 0 }} />}
                  </span>
                  <span className="bp-mini-body">
                    {a.isCreator
                      ? <span className="bp-mini-cat is-creator"><BadgeCheck size={12} strokeWidth={2.6} aria-hidden="true" />Creator · {a.typeLabel}</span>
                      : a.category && <span className="bp-mini-cat">{a.category}</span>}
                    <span className="bp-mini-title">{a.title}</span>
                    <Meta a={a} />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default function BlogPageClient({ articles: ownArticles, heroFocus, creatorItems = [], creatorPosts = [] }) {
  const [category, setCategory] = useState('Alle');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const listRef = useRef(null);

  // Eigene Artikel + Creator-Beiträge (Kategorie „Creator“) in einer Liste
  const articles = useMemo(() => [...ownArticles, ...creatorPosts], [ownArticles, creatorPosts]);
  const sorted = useMemo(() => [...articles].sort(byDate), [articles]);
  // Aufmacher: im Admin als Highlight markierter Creator-Beitrag, sonst eigener Highlight- oder neuester Artikel.
  // „Neu im Blog“: die neuesten Beiträge – eigene und von Creatorn (mit Kennzeichnung).
  const ownSorted = useMemo(() => [...ownArticles].sort(byDate), [ownArticles]);
  const lead = useMemo(() => {
    const creatorHl = creatorPosts.filter(a => a.highlightedAt)
      .sort((a, b) => String(b.highlightedAt).localeCompare(String(a.highlightedAt)))[0];
    return creatorHl ?? ownSorted.find(a => a.featured) ?? ownSorted[0] ?? sorted[0];
  }, [creatorPosts, ownSorted, sorted]);
  const side = useMemo(() => sorted.filter(a => a !== lead).slice(0, 3), [sorted, lead]);

  // Links wie /reiseblog?kategorie=Creator&q=Kreta öffnen die Liste gefiltert
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const k = p.get('kategorie'); const s = p.get('q');
    if (!k && !s) return;
    if (k) setCategory(k);
    if (s) setQuery(s);
    setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
  }, []);

  // Kategorien und häufigste Themen aus den echten Artikeln
  const categories = useMemo(() => {
    const c = {};
    articles.forEach(a => { if (a.category) c[a.category] = (c[a.category] ?? 0) + 1; });
    return Object.entries(c).sort((x, y) => (x[0] === 'Creator') - (y[0] === 'Creator') || y[1] - x[1]);
  }, [articles]);
  const topics = useMemo(() => {
    const t = {};
    articles.forEach(a => (a.tags ?? []).forEach(tag => { const k = String(tag).trim(); if (k && k.length < 24) t[k] = (t[k] ?? 0) + 1; }));
    return Object.entries(t).filter(([, n]) => n > 1).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k]) => k);
  }, [articles]);

  const q = query.trim().toLowerCase();
  const filtering = q !== '' || category !== 'Alle';
  // „Alle Artikel“ zeigt wirklich alle – auch die oben im Highlight und Creator-Beiträge
  const shown = useMemo(() => {
    return sorted.filter(a => {
      if (category !== 'Alle' && a.category !== category) return false;
      if (!q) return true;
      return [a.title, a.destination, a.country, a.category, ...(a.tags ?? []), a.excerpt, a.creatorName].join(' ').toLowerCase().includes(q);
    });
  }, [sorted, category, q]);

  const scrollToList = () => setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  const pickCategory = c => { setCategory(c); setVisible(PAGE_SIZE); scrollToList(); };
  const pickTopic = t => { setCategory('Alle'); setQuery(t); setVisible(PAGE_SIZE); scrollToList(); };
  const reset = () => { setCategory('Alle'); setQuery(''); setVisible(PAGE_SIZE); };

  // Als Funktion (nicht als Komponente), damit das Feld beim Tippen den Fokus behält
  const searchBox = id => (
    <form className="bp-search" role="search" onSubmit={e => { e.preventDefault(); scrollToList(); }}>
      <label htmlFor={id} className="bp-sr">Artikel durchsuchen</label>
      <Search size={17} strokeWidth={2.2} aria-hidden="true" className="bp-search-ic" />
      <input id={id} type="search" value={query} onChange={e => { setQuery(e.target.value); setVisible(PAGE_SIZE); }}
        placeholder="Ziel, Thema oder Stichwort…" autoComplete="off" enterKeyHint="search" />
      {query && <button type="button" onClick={() => setQuery('')} aria-label="Suche löschen" className="bp-search-x"><X size={15} /></button>}
    </form>
  );

  return (
    <>
      <style>{CSS}</style>

      {/* ── Kopfbereich ───────────────────────────────────────────────── */}
      <section className="bp-hero hero-focus-bg" style={{ ...focusStyle(heroFocus), backgroundImage: `linear-gradient(90deg, rgba(8,15,30,.78) 0%, rgba(8,15,30,.45) 45%, rgba(8,15,30,.1) 100%), url('/images/blog/reiseblog-hero.jpg'), linear-gradient(135deg, #0C1A3A 0%, #0B3D6B 40%, #0EA5E9 100%)`, backgroundSize: 'cover' }}>
        <Container>
          <div className="bp-hero-in">
            <span className="bp-eyebrow"><BookOpen size={13} strokeWidth={2.2} aria-hidden="true" />Reiseblog</span>
            <h1 className="bp-h1">Reise-Ratgeber & <span>Insider-Tipps</span></h1>
            <p className="bp-lede">Ehrliche Ratgeber, Spartipps und Inspiration für deinen nächsten Urlaub – plus echte Erfahrungen unserer Creator. Kostenlos.</p>
            <div className="bp-stats">
              <span><b>{articles.length}</b> Artikel</span>
              <span><b>{categories.filter(([c]) => c !== 'Creator').length}</b> Themen</span>
              {creatorPosts.length > 0 && (
                <button type="button" className="bp-stat-btn" onClick={() => pickCategory('Creator')} title="Nur Creator-Beiträge anzeigen">
                  <b>{creatorPosts.length}</b><span className="bp-stat-creator"><BadgeCheck size={13} strokeWidth={2.6} aria-hidden="true" />von Creatorn</span>
                </button>
              )}
              <span><b>100 %</b> kostenlos</span>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Highlight ─────────────────────────────────────────────────── */}
      {lead && <Highlight lead={lead} side={side} />}

      {/* ── Artikel + Seitenleiste ────────────────────────────────────── */}
      <section className="bp-main" id="blog-artikel" ref={listRef}>
        <Container>
          {/* Handy: Suche + Kategorien oben */}
          <div className="bp-mobile-tools">
            {searchBox('bp-q-m')}
            <div className="bp-chips" role="tablist" aria-label="Kategorien">
              {[['Alle', articles.length], ...categories].map(([c, n]) => (
                <button key={c} type="button" role="tab" aria-selected={category === c} className={`bp-chip${category === c ? ' is-on' : ''}`} onClick={() => pickCategory(c)}>
                  {c}<span>{n}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bp-layout">
            <div className="bp-content">
              <div className="bp-content-head">
                <h2 className="bp-h2">{filtering ? (category !== 'Alle' ? category : 'Suchergebnisse') : 'Alle Artikel'}</h2>
                <p className="bp-count">
                  {shown.length} {shown.length === 1 ? 'Artikel' : 'Artikel'}{q ? <> für „{query.trim()}“</> : null}
                  {filtering && <button type="button" className="bp-reset" onClick={reset}><X size={13} />Filter zurücksetzen</button>}
                </p>
              </div>

              {category === 'Creator' && (
                <nav aria-label="Creator-Beiträge nach Art" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 10px', margin: '0 0 18px', padding: '12px 14px', borderRadius: '14px', background: '#F5F3FF', border: '1px solid #DDD6FE', fontSize: '13.5px', color: '#475569' }}>
                  <span>Alle Creator-Beiträge nach Art:</span>
                  {[['/reiseguides', 'Reiseguides'], ['/reisetipps', 'Reisetipps'], ['/reiserouten', 'Reiserouten']].map(([href, label]) => (
                    <Link key={href} href={href} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', minHeight: '34px', padding: '0 13px', borderRadius: '999px', background: '#fff', border: '1px solid #DDD6FE', color: '#5B21B6', fontWeight: 700, textDecoration: 'none' }}>
                      {label}<ArrowRight size={13} strokeWidth={2.5} aria-hidden="true" />
                    </Link>
                  ))}
                </nav>
              )}

              {shown.length === 0 ? (
                <div className="bp-empty">
                  <Compass size={34} strokeWidth={1.4} aria-hidden="true" />
                  <p>Keine Artikel gefunden. Versuch ein anderes Stichwort oder eine andere Kategorie.</p>
                  <button type="button" className="bp-btn" onClick={reset}>Alle Artikel zeigen</button>
                </div>
              ) : (
                <>
                  <div className="bp-grid">
                    {shown.slice(0, visible).map(a => <Card key={a.slug} a={a} />)}
                  </div>
                  {shown.length > visible && (
                    <div className="bp-loadmore">
                      <button type="button" className="bp-btn" onClick={() => setVisible(v => v + PAGE_SIZE)}>
                        Weitere Artikel laden <span>({shown.length - visible})</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            <aside className="bp-aside" aria-label="Blog durchsuchen und filtern">
              <div className="bp-box bp-desk-only">
                <p className="bp-box-h">Suche</p>
                {searchBox('bp-q-d')}
              </div>

              <div className="bp-box bp-desk-only">
                <p className="bp-box-h">Kategorien</p>
                <ul className="bp-cats">
                  {[['Alle', articles.length], ...categories].map(([c, n]) => (
                    <li key={c}>
                      <button type="button" className={category === c ? 'is-on' : ''} onClick={() => pickCategory(c)} aria-pressed={category === c}>
                        <span>{c === 'Alle' ? 'Alle Artikel' : c}</span><span className="bp-n">{n}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {topics.length > 0 && (
                <div className="bp-box">
                  <p className="bp-box-h"><Hash size={14} strokeWidth={2.4} aria-hidden="true" />Beliebte Themen</p>
                  <div className="bp-tags">
                    {topics.map(t => <button key={t} type="button" onClick={() => pickTopic(t)} className={lower(query) === lower(t) ? 'is-on' : ''}>{t}</button>)}
                  </div>
                </div>
              )}

              {creatorItems.length > 0 && <CreatorContentPreview items={creatorItems} title="Von unseren Creatorn" />}

              <NewsletterInline source="blog" compact title="Reisetipps per Mail" text="Neue Artikel, Spartipps und Angebote – einmal im Monat, kostenlos und jederzeit abbestellbar." />

              <Link href="/#reiseplaner" className="bp-finder">
                <Compass size={22} strokeWidth={2} aria-hidden="true" />
                <span><b>Noch kein Ziel?</b><br />Der Reisefinder schlägt dir in 2 Minuten passende Reiseziele vor.</span>
                <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </Container>
      </section>

      {/* ── Checklisten & Tipps ───────────────────────────────────────── */}
      {!filtering && (
        <section className="bp-tips">
          <Container>
            <p className="bp-kicker"><CheckSquare size={14} strokeWidth={2.4} aria-hidden="true" />Hilfreiche Tools</p>
            <h2 className="bp-h2">Checklisten & Tipps</h2>
            <div className="bp-tip-grid">
              {CHECKLISTEN.map(c => {
                const href = tipTarget(articles, c);
                const inner = (
                  <>
                    <span className="bp-tip-img"><img src={c.image} alt={c.title || ''} loading="lazy" /></span>
                    <span className="bp-tip-body">
                      <span className="bp-tip-title">{c.title}</span>
                      <span className="bp-tip-desc">{c.desc}</span>
                      <span className="bp-more">{href ? (c.cta ?? 'Zum Artikel') : 'Artikel suchen'}<ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></span>
                    </span>
                  </>
                );
                return href
                  ? <Link key={c.title} href={href} className="bp-tip">{inner}</Link>
                  : <button key={c.title} type="button" className="bp-tip" onClick={() => pickTopic(c.search)}>{inner}</button>;
              })}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

const CSS = `
.bp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
/* Kopf */
.bp-hero{position:relative;isolation:isolate;background-size:cover;background-color:#0B1730;padding:clamp(56px,7vw,96px) 0 clamp(96px,11vw,150px);color:#fff}
/* Weicher Übergang: das Bild läuft unten in den hellen Hintergrund der Kacheln aus */
.bp-hero::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:clamp(140px,16vw,220px);z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(241,245,255,0) 0%,rgba(241,245,255,.35) 45%,rgba(241,245,255,.85) 80%,#F1F5FF 100%)}
.bp-hero-in{position:relative;max-width:640px}
.bp-eyebrow{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;background:rgba(12,26,58,.55);border:1px solid rgba(56,189,248,.5);color:#BAE6FD;font:700 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase;margin-bottom:18px}
.bp-h1{margin:0 0 14px;color:#fff;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(32px,5vw,56px);line-height:1.05;letter-spacing:-.03em;text-shadow:0 2px 18px rgba(0,0,0,.35)}
.bp-h1 span{background:linear-gradient(120deg,#67E8F9,#38BDF8 50%,#FBBF24);-webkit-background-clip:text;background-clip:text;color:transparent}
.bp-lede{margin:0;color:rgba(226,232,240,.9);font-size:clamp(15px,1.8vw,18px);line-height:1.6;max-width:540px}
.bp-stats{display:flex;gap:24px;flex-wrap:wrap;margin-top:24px;color:rgba(226,232,240,.85);font-size:14px}
.bp-stats b{display:block;color:#fff;font:800 22px/1.1 var(--font-heading,Poppins),sans-serif}
.bp-stat-btn{all:unset;cursor:pointer;color:rgba(226,232,240,.85);font-size:14px;text-align:left}
.bp-stat-btn:focus-visible{outline:2px solid #fff;outline-offset:4px;border-radius:6px}
.bp-stat-creator{display:inline-flex;align-items:center;gap:4px;color:#DDD6FE;text-decoration:underline;text-decoration-color:rgba(221,214,254,.45);text-underline-offset:3px}
.bp-stat-btn:hover .bp-stat-creator{color:#fff;text-decoration-color:#fff}

/* Highlight */
.bp-hl{padding:clamp(28px,4vw,48px) 0 0;background:linear-gradient(180deg,#F1F5FF 0%,#FFFFFF 100%)}
.bp-hl-grid{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:22px;margin-top:calc(-1 * clamp(96px,11vw,150px))}
.bp-lead{position:relative;display:block;min-height:clamp(380px,40vw,500px);border-radius:28px;overflow:hidden;isolation:isolate;color:#fff;text-decoration:none;box-shadow:0 26px 60px rgba(15,23,42,.28)}
.bp-lead img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
.bp-lead:hover img{transform:scale(1.06)}
.bp-lead-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(2,6,23,.15) 0%,rgba(2,6,23,0) 30%,rgba(2,6,23,.6) 62%,rgba(2,6,23,.92) 100%)}
.bp-lead-body{position:absolute;left:0;right:0;bottom:0;padding:clamp(22px,3vw,36px);display:flex;flex-direction:column;gap:10px}
.bp-lead-tags{display:flex;gap:8px;flex-wrap:wrap}
.bp-lead-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:#F59E0B;color:#1F1300;font:800 12px/1 var(--font-heading,Poppins),sans-serif;text-transform:uppercase;letter-spacing:.06em}
.bp-lead-cat{padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 12.5px/1 var(--font-heading,Poppins),sans-serif}
.bp-lead-title{font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(26px,3.2vw,40px);line-height:1.1;letter-spacing:-.02em;text-shadow:0 2px 18px rgba(0,0,0,.35)}
.bp-lead-ex{color:rgba(241,245,249,.9);font-size:15.5px;line-height:1.55;max-width:60ch;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bp-lead-foot{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:4px}
.bp-lead-cta{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:14px;background:#fff;color:#0F172A;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;transition:background .25s,color .25s}
.bp-lead:hover .bp-lead-cta{background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff}
.bp-side-list{display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:24px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 18px 44px rgba(15,23,42,.08)}
.bp-side-head{display:flex;align-items:center;gap:7px;margin:0 0 4px;color:#0EA5E9;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.bp-mini{display:grid;grid-template-columns:104px minmax(0,1fr);gap:14px;align-items:center;padding:8px;margin:0 -8px;border-radius:16px;text-decoration:none;color:inherit;transition:background .2s}
.bp-mini:hover{background:#F0F9FF}
.bp-mini-img{position:relative;aspect-ratio:1/1;border-radius:14px;overflow:hidden;background:#E2E8F0}
.bp-mini-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bp-mini-body{display:flex;flex-direction:column;gap:5px;min-width:0}
.bp-mini-cat{color:#0284C7;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.bp-mini-cat.is-creator{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;color:#6D28D9}
.bp-cat.bp-lead-creator{position:static;padding:6px 12px;font-size:12px;box-shadow:none}
.bp-lead-by{display:block;margin-top:2px;font-size:14px;color:rgba(255,255,255,.85)}
.bp-lead-by b{color:#fff}
.bp-mini-title{font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:15px;line-height:1.3;color:#0F172A;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}

.bp-meta{display:flex;gap:12px;flex-wrap:wrap;color:#64748B;font-size:12.5px}
.bp-meta span{display:inline-flex;align-items:center;gap:4px}
.bp-meta.is-light{color:rgba(226,232,240,.85)}

/* Hauptbereich */
.bp-main{padding:clamp(40px,5vw,64px) 0 clamp(48px,6vw,80px);scroll-margin-top:90px}
.bp-layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:36px;align-items:start}
.bp-content-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:20px}
.bp-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(22px,2.6vw,30px);letter-spacing:-.02em;color:#0F172A}
.bp-count{margin:0;display:flex;align-items:center;gap:12px;flex-wrap:wrap;color:#64748B;font-size:14px}
.bp-reset{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:9px;border:1px solid #E2E8F0;background:#fff;color:#0F172A;font-size:13px;font-weight:600;cursor:pointer}
.bp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.bp-card{display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;text-decoration:none;color:inherit;box-shadow:0 2px 14px rgba(15,23,42,.06);transition:transform .3s ease,box-shadow .3s ease,border-color .3s ease}
.bp-card:hover{transform:translateY(-4px);box-shadow:0 18px 44px rgba(14,165,233,.16);border-color:#BAE6FD}
.bp-card-img{position:relative;aspect-ratio:16/10;overflow:hidden;background:#E2E8F0}
.bp-card-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s ease}
.bp-card:hover .bp-card-img img{transform:scale(1.05)}
.bp-cat{position:absolute;top:12px;left:12px;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.94);color:#0F172A;font:700 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.04em;text-transform:uppercase;box-shadow:0 2px 8px rgba(0,0,0,.12)}
.bp-cat.is-creator{display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff}
.bp-card.is-creator{border-color:#E9D5FF}
.bp-card-noimg{position:absolute;inset:0;background:linear-gradient(135deg,#7C3AED,#0EA5E9)}
.bp-by{display:flex;align-items:center;gap:8px;color:#64748B;font-size:12.5px}
.bp-by b{color:#0F172A;font-weight:700}
.bp-by-ava{width:22px;height:22px;border-radius:50%;object-fit:cover;flex-shrink:0}
.bp-by-txt{display:inline-grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 10px/1 var(--font-heading,Poppins),sans-serif}
.bp-card-body{display:flex;flex-direction:column;gap:8px;padding:18px 20px 20px;flex:1}
.bp-card-title{font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:18px;line-height:1.3;color:#0F172A}
.bp-card-ex{color:#475569;font-size:14px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bp-more{display:inline-flex;align-items:center;gap:6px;margin-top:auto;padding-top:6px;color:#0284C7;font-weight:700;font-size:14px}
.bp-loadmore{display:flex;justify-content:center;margin-top:32px}
.bp-btn{min-height:48px;padding:0 24px;border-radius:14px;border:1.5px solid #CBD5E1;background:#fff;color:#0F172A;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer}
.bp-btn span{color:#64748B;font-weight:600}
.bp-btn:hover{border-color:#0EA5E9}
.bp-empty{display:flex;flex-direction:column;align-items:center;gap:12px;padding:48px 20px;border:1.5px dashed #CBD5E1;border-radius:20px;text-align:center;color:#64748B}

/* Seitenleiste */
.bp-aside{display:flex;flex-direction:column;gap:18px}
.bp-box{padding:20px;border-radius:20px;background:#F8FAFC;border:1px solid #E2E8F0}
.bp-box-h{display:flex;align-items:center;gap:6px;margin:0 0 12px;font:800 13px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#0F172A}
.bp-search{position:relative;display:flex;align-items:center}
.bp-search-ic{position:absolute;left:14px;color:#64748B;pointer-events:none}
.bp-search input{width:100%;min-height:48px;padding:0 40px 0 42px;border-radius:14px;border:1.5px solid #CBD5E1;background:#fff;font-size:16px;font-family:inherit;color:#0F172A}
.bp-search input:focus{outline:3px solid rgba(14,165,233,.3);border-color:#0EA5E9}
.bp-search input::-webkit-search-cancel-button{display:none}
.bp-search-x{position:absolute;right:8px;width:32px;height:32px;border-radius:9px;border:0;background:#F1F5F9;color:#475569;display:grid;place-items:center;cursor:pointer}
.bp-cats{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.bp-cats button{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:42px;padding:0 12px;border-radius:11px;border:0;background:transparent;color:#334155;font-size:14.5px;font-weight:600;cursor:pointer;text-align:left}
.bp-cats button:hover{background:#EFF6FF}
.bp-cats button.is-on{background:#0F172A;color:#fff}
.bp-n{min-width:26px;height:22px;padding:0 7px;border-radius:999px;display:inline-grid;place-items:center;background:#E2E8F0;color:#475569;font-size:12px}
.bp-cats button.is-on .bp-n{background:rgba(255,255,255,.2);color:#fff}
.bp-tags{display:flex;flex-wrap:wrap;gap:7px}
.bp-tags button{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #E2E8F0;background:#fff;color:#334155;font-size:13px;font-weight:600;cursor:pointer}
.bp-tags button:hover,.bp-tags button.is-on{border-color:#0EA5E9;color:#0284C7;background:#F0F9FF}
.bp-finder{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:18px;border-radius:20px;background:linear-gradient(135deg,#FEF3C7,#FDE68A);color:#422006;text-decoration:none;font-size:13.5px;line-height:1.45}
.bp-finder b{font-size:15px}
.bp-finder:hover{filter:brightness(.98)}

/* Handy-Werkzeuge */
.bp-mobile-tools{display:none}
.bp-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:12px -16px 0;padding:0 16px 4px;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}
.bp-chips::-webkit-scrollbar{display:none}
.bp-chip{flex-shrink:0;display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;color:#334155;font:600 13.5px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer}
.bp-chip span{color:#94A3B8;font-size:12px}
.bp-chip.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.bp-chip.is-on span{color:rgba(255,255,255,.7)}

/* Checklisten */
.bp-tips{padding:clamp(48px,6vw,72px) 0;background:#F8FAFF}
.bp-kicker{display:flex;align-items:center;gap:6px;margin:0 0 6px;color:#0EA5E9;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase}
.bp-tip-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-top:22px}
.bp-tip{display:flex;flex-direction:column;padding:0;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;text-decoration:none;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:transform .3s,box-shadow .3s}
.bp-tip:hover{transform:translateY(-3px);box-shadow:0 14px 32px rgba(15,23,42,.1)}
.bp-tip-img{aspect-ratio:16/10;overflow:hidden;background:linear-gradient(135deg,#BAE6FD,#7DD3FC)}
.bp-tip-img img{width:100%;height:100%;object-fit:cover}
.bp-tip-body{display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;flex:1}
.bp-tip-title{font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:16px;color:#0F172A}
.bp-tip-desc{color:#64748B;font-size:13.5px;line-height:1.55}

@media (max-width:1100px){
  .bp-layout{grid-template-columns:minmax(0,1fr) 280px;gap:28px}
  .bp-grid{grid-template-columns:1fr}
  .bp-tip-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:900px){
  .bp-hl-grid{grid-template-columns:1fr}
  .bp-layout{grid-template-columns:1fr}
  .bp-aside{position:static}
  .bp-desk-only{display:none}
  .bp-mobile-tools{display:block;margin-bottom:22px}
  .bp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:640px){
  .bp-hero{padding-bottom:124px}
  .bp-hero::after{height:110px}
  .bp-hl-grid{margin-top:-80px;gap:16px}
  .bp-lead{min-height:0;aspect-ratio:3/4;border-radius:22px}
  .bp-lead-title{font-size:26px}
  .bp-lead-ex{font-size:14.5px}
  .bp-side-list{padding:16px;border-radius:20px}
  .bp-mini{grid-template-columns:84px minmax(0,1fr)}
  .bp-grid{grid-template-columns:1fr;gap:16px}
  .bp-tip-grid{grid-template-columns:1fr 1fr;gap:12px}
  .bp-tip-body{padding:12px 14px 14px}
  .bp-tip-title{font-size:14.5px}
  .bp-tip-desc{display:none}
}
@media (hover:none){.bp-card:hover,.bp-tip:hover{transform:none}.bp-lead:hover img{transform:none}}
@media (prefers-reduced-motion:reduce){.bp-card,.bp-card-img img,.bp-lead img,.bp-tip{transition:none}}
`;
