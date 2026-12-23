import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import { contentHref, coverOf, initials } from '@/lib/creator-content';
import { listPublishedByType } from '@/lib/creator-content-server';
import { ArrowRight, BadgeCheck, BookOpen, Lightbulb, Route, Sparkles, Check, MapPin, Compass, Clock } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Übersichtsseite aller Creator-Beiträge einer Art:
// /reiseguides, /reisetipps und /reiserouten
// ─────────────────────────────────────────────────────────────────────────────

export const TYPE_PAGES = {
  guide: {
    path: '/reiseguides', icon: BookOpen, label: 'Reiseguides', one: 'Reiseguide',
    image: 'hero-reiseguides', imageAlt: 'ApeAround-Affe schreibt auf einer Terrasse am Mittelmeer bei Sonnenuntergang in sein Reisetagebuch',
    h1: ['Reiseguides', 'aus eigener Erfahrung'],
    lede: 'Ausführliche Berichte über Regionen, Städte und Reisen – mit Anreise, Highlights und Geheimtipps von Creatorn, die selbst dort waren.',
    metaTitle: 'Reiseguides von echten Reisenden | ApeAround',
    metaDesc: 'Reiseguides der ApeAround Creator: ausführliche Berichte über Regionen, Städte und Reisen mit Anreise, Highlights und Geheimtipps aus eigener Erfahrung.',
    empty: 'Bald findest du hier ausführliche Berichte von Creatorn, die selbst dort waren. Bis dahin kannst du in unseren Reisezielen stöbern oder unsere Creator kennenlernen.',
  },
  tip: {
    path: '/reisetipps', icon: Lightbulb, label: 'Reisetipps', one: 'Reisetipp',
    image: 'hero-reisetipps', imageAlt: 'Fröhlicher ApeAround-Affe zeigt auf eine versteckte türkisblaue Badebucht',
    h1: ['Reisetipps', 'von echten Reisenden'],
    lede: 'Kurze Tipps zu genau einer Sache – der ruhige Strand, das gute Restaurant, der beste Aussichtspunkt. Von Creatorn, die selbst dort waren.',
    metaTitle: 'Reisetipps von echten Reisenden | ApeAround',
    metaDesc: 'Reisetipps der ApeAround Creator: Strände, Restaurants, Aussichtspunkte und praktische Hinweise – kurz und aus eigener Erfahrung.',
    empty: 'Bald findest du hier kurze Tipps von Creatorn, die selbst dort waren. Bis dahin kannst du in unseren Reisezielen stöbern oder unsere Creator kennenlernen.',
  },
  route: {
    path: '/reiserouten', icon: Route, label: 'Reiserouten', one: 'Reiseroute',
    image: 'hero-reiserouten', imageAlt: 'ApeAround-Affe mit Straßenkarte lehnt an einem Campingbus über einer Passstraße in den Bergen',
    h1: ['Reiserouten', 'zum Nachreisen'],
    lede: 'Roadtrips, Radtouren und Wanderungen mit Start, Ziel und Etappen – erprobt von Creatorn, die die Strecke selbst gefahren oder gelaufen sind.',
    metaTitle: 'Reiserouten zum Nachreisen | ApeAround',
    metaDesc: 'Reiserouten der ApeAround Creator: Roadtrips, Radtouren und Wanderungen mit Etappen und Tipps aus eigener Erfahrung.',
    empty: 'Bald findest du hier erprobte Strecken von Creatorn, die selbst unterwegs waren. Bis dahin kannst du in unseren Reisezielen stöbern oder unsere Creator kennenlernen.',
  },
};

export function typeIndexMetadata(type) {
  const t = TYPE_PAGES[type];
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: { canonical: t.path },
    openGraph: { title: t.metaTitle, description: t.metaDesc, type: 'website', siteName: 'ApeAround', locale: 'de_DE', url: t.path },
  };
}

export default async function CreatorTypeIndex({ type }) {
  const t = TYPE_PAGES[type];
  const items = await listPublishedByType(type);
  const TypeIcon = t.icon;

  return (
    <>
      <Header />
      <main className="cti">
        <style>{CSS}</style>
        <section className="cti-hero">
          <picture className="cti-hero-media">
            <source media="(max-width: 720px)" srcSet={`/images/creator/${t.image}-mobil.webp`} />
            <img src={`/images/creator/${t.image}.webp`} alt={t.imageAlt} width={1915} height={822} fetchPriority="high" />
          </picture>
          <span className="cti-hero-shade" aria-hidden="true" />
          <Container>
            <nav className="cti-crumb" aria-label="Brotkrümelnavigation">
              <Link href="/">ApeAround</Link><span aria-hidden="true">/</span>
              <Link href="/creator">Creator</Link><span aria-hidden="true">/</span><span>{t.label}</span>
            </nav>
            <span className="cti-kicker"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />ApeAround Creator</span>
            <h1 className="cti-h1">{t.h1[0]} <span>{t.h1[1]}</span></h1>
            <p className="cti-lede">{t.lede}</p>
            <nav className="cti-tabs" aria-label="Beitragsarten">
              {Object.entries(TYPE_PAGES).map(([key, p]) => {
                const Icon = p.icon;
                return (
                  <Link key={key} href={p.path} className={`cti-tab${key === type ? ' is-on' : ''}`} aria-current={key === type ? 'page' : undefined}>
                    <Icon size={15} strokeWidth={2.3} aria-hidden="true" />{p.label}
                  </Link>
                );
              })}
            </nav>
          </Container>
        </section>

        <section className="cti-list" aria-label={t.label}>
          <Container>
            {items.length === 0 ? (
              <div className="cti-empty">
                <span className="cti-empty-icon" aria-hidden="true"><TypeIcon size={28} strokeWidth={2} /></span>
                <div className="cti-empty-body">
                  <span className="cti-empty-kicker">Bald hier</span>
                  <h2 className="cti-empty-title">Die ersten {t.label} entstehen gerade</h2>
                  <p className="cti-empty-text">{t.empty}</p>
                  <div className="cti-empty-actions">
                    <Link href="/reiseziele" className="cti-btn cti-btn-dark"><Compass size={16} strokeWidth={2.4} aria-hidden="true" />Reiseziele entdecken</Link>
                    <Link href="/creator" className="cti-btn cti-btn-light">Unsere Creator<ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" /></Link>
                  </div>
                </div>
                <div className="cti-ghosts" aria-hidden="true">
                  <span className="cti-ghost" /><span className="cti-ghost" /><span className="cti-ghost" />
                </div>
              </div>
            ) : (
              <div className="cti-box">
                <div className="cti-box-head">
                  <h2 className="cti-box-title">{items.length} {items.length === 1 ? t.one : t.label}</h2>
                  <span className="cti-box-sub">Die neuesten zuerst</span>
                </div>
                <ul className="cti-grid">
                  {items.map(it => {
                    const cover = coverOf(it);
                    return (
                      <li key={it.id}>
                        <Link href={contentHref(it.type, it.slug)} className="cti-card">
                          <span className="cti-card-img">
                            {cover ? <img src={cover} alt={it.title || ''} loading="lazy" decoding="async" /> : <span className="cti-card-noimg" aria-hidden="true"><TypeIcon size={30} strokeWidth={1.8} /></span>}
                            <span className="cti-card-type"><TypeIcon size={12} strokeWidth={2.4} aria-hidden="true" />{t.one}</span>
                          </span>
                          <span className="cti-card-body">
                            {(it.destination || it.country) && (
                              <span className="cti-card-dest"><MapPin size={13} strokeWidth={2.4} aria-hidden="true" />{it.destination || it.country}</span>
                            )}
                            <span className="cti-card-title">{it.title}</span>
                            {it.excerpt && <span className="cti-card-text">{it.excerpt}</span>}
                            <span className="cti-card-foot">
                              <span className="cti-card-by">
                                {it.creator?.image
                                  ? <img src={it.creator.image} alt={it.creator?.name ? `Profilbild von ${it.creator.name}` : 'Profilbild'} width={28} height={28} loading="lazy" className="cti-ava" />
                                  : <span className="cti-ava cti-ava-txt" aria-hidden="true">{initials(it.creator?.name)}</span>}
                                <span>von <b>{it.creator?.name}</b></span>
                              </span>
                              {it.readingMinutes ? <span className="cti-card-min"><Clock size={12} strokeWidth={2.4} aria-hidden="true" />{it.readingMinutes} Min.</span> : null}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="cti-cta">
              <div className="cti-cta-content">
                <span className="cti-cta-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />Creator Club</span>
                <p className="cti-cta-title">Du hast selbst einen {type === 'route' ? 'Routentipp' : 'Tipp'}?</p>
                <p className="cti-cta-text">Werde Creator und teile Reiseguides, Tipps und Routen aus eigener Erfahrung.</p>
                <ul className="cti-cta-list">
                  <li><Check size={15} strokeWidth={2.8} aria-hidden="true" />Eigene Profilseite</li>
                  <li><Check size={15} strokeWidth={2.8} aria-hidden="true" />Sichtbar bei passenden Reisezielen</li>
                  <li><Check size={15} strokeWidth={2.8} aria-hidden="true" />Kostenlos mitmachen</li>
                </ul>
                <Link href="/creator-werden" className="cti-cta-btn">Creator werden<ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" /></Link>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}

const CSS = `
.cti{padding-top:72px;background:#F8FAFC}
.cti-hero{position:relative;overflow:hidden;min-height:clamp(460px,42vw,580px);display:flex;align-items:center;padding:clamp(40px,6vw,72px) 0 clamp(110px,11vw,150px);background:#0C1A2E}
.cti-hero-media{position:absolute;top:0;right:0;bottom:0;left:30%;z-index:0}
.cti-hero-media img{width:100%;height:100%;object-fit:cover;object-position:100% 30%;display:block}
.cti-hero-shade{position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,#0C1A2E 0%,#0C1A2E 30%,rgba(12,26,46,.86) 37%,rgba(12,26,46,.35) 50%,rgba(12,26,46,0) 64%)}
.cti-hero > .container,.cti-hero > div:not(.cti-hero-shade){position:relative;z-index:2}
.cti-hero::after{z-index:1}
.cti-h1,.cti-lede{text-shadow:0 2px 18px rgba(0,0,0,.3)}
.cti-hero::after{content:'';position:absolute;left:0;right:0;bottom:0;height:clamp(70px,9vw,110px);background:linear-gradient(180deg,rgba(248,250,252,0),#F8FAFC);pointer-events:none}
.cti-crumb{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;color:rgba(226,232,240,.75);font-size:13px}
.cti-crumb a{color:rgba(226,232,240,.85);text-decoration:none}
.cti-crumb a:hover{color:#fff;text-decoration:underline}
.cti-kicker{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(167,139,250,.16);border:1px solid rgba(167,139,250,.35);color:#DDD6FE;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.cti-h1{margin:16px 0 12px;font:800 clamp(30px,4.4vw,50px)/1.1 var(--font-heading,Poppins),sans-serif;color:#fff;letter-spacing:-.02em;max-width:540px}
.cti-h1 span{background:linear-gradient(90deg,#A78BFA,#38BDF8);-webkit-background-clip:text;background-clip:text;color:transparent}
.cti-lede{margin:0;max-width:520px;color:#CBD5E1;font-size:clamp(15.5px,1.6vw,18px);line-height:1.65}
.cti-tabs{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}
.cti-tab{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 16px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#E2E8F0;font:700 14px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.cti-tab:hover{background:rgba(255,255,255,.14);color:#fff}
.cti-tab.is-on{background:#fff;color:#0F172A;border-color:#fff}
.cti-list{position:relative;z-index:2;margin-top:calc(-1 * clamp(56px,7vw,80px));padding-bottom:clamp(56px,8vw,96px)}
/* Leerer Zustand */
.cti-empty{position:relative;overflow:hidden;display:flex;align-items:center;gap:clamp(18px,3vw,32px);margin-bottom:clamp(24px,3vw,32px);padding:clamp(22px,3.4vw,40px);border-radius:24px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 18px 50px rgba(15,23,42,.08)}
.cti-empty-icon{flex-shrink:0;display:grid;place-items:center;width:72px;height:72px;border-radius:22px;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;box-shadow:0 12px 28px rgba(124,58,237,.3)}
.cti-empty-body{flex:1;min-width:0}
.cti-empty-kicker{display:inline-block;padding:5px 11px;border-radius:999px;background:#F5F3FF;color:#6D28D9;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.1em;text-transform:uppercase}
.cti-empty-title{margin:10px 0 6px;font:800 clamp(20px,2.4vw,26px)/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.cti-empty-text{margin:0;max-width:520px;color:#475569;font-size:15px;line-height:1.6}
.cti-empty-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.cti-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;border-radius:13px;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;transition:transform .2s,background .2s}
.cti-btn:hover{transform:translateY(-1px)}
.cti-btn-dark{background:#0F172A;color:#fff}
.cti-btn-light{background:#F1F5F9;color:#0F172A}
.cti-ghosts{flex-shrink:0;position:relative;width:240px;height:150px}
.cti-ghost{position:absolute;width:150px;height:120px;border-radius:16px;border:2px dashed #CBD5E1;background:linear-gradient(180deg,#F1F5F9 0 55%,#fff 55%)}
.cti-ghost:nth-child(1){left:0;top:24px;transform:rotate(-7deg);opacity:.55}
.cti-ghost:nth-child(2){left:46px;top:8px;transform:rotate(2deg);opacity:.8}
.cti-ghost:nth-child(3){left:92px;top:22px;transform:rotate(8deg);border-color:#C4B5FD;background:linear-gradient(180deg,#EDE9FE 0 55%,#fff 55%)}
/* Liste */
.cti-box{margin-bottom:clamp(24px,3vw,32px);padding:clamp(18px,3vw,32px);border-radius:24px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 18px 50px rgba(15,23,42,.08)}
.cti-box-head{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px 16px;margin-bottom:clamp(16px,2.4vw,22px)}
.cti-box-title{margin:0;font:800 clamp(20px,2.4vw,26px)/1.2 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.cti-box-sub{color:#64748B;font-size:14px}
.cti-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(14px,2vw,22px)}
.cti-card{display:flex;flex-direction:column;height:100%;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;text-decoration:none;color:inherit;transition:transform .2s,box-shadow .2s,border-color .2s}
.cti-card:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(15,23,42,.1);border-color:#DDD6FE}
.cti-card-img{position:relative;display:block;aspect-ratio:16/10;background:#EEF2F7;overflow:hidden}
.cti-card-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}
.cti-card:hover .cti-card-img img{transform:scale(1.04)}
.cti-card-noimg{position:absolute;inset:0;display:grid;place-items:center;color:#A78BFA;background:linear-gradient(135deg,#F5F3FF,#E0F2FE)}
.cti-card-type{position:absolute;top:12px;left:12px;display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.95);color:#6D28D9;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 12px rgba(15,23,42,.12)}
.cti-card-body{flex:1;display:flex;flex-direction:column;gap:7px;padding:16px 18px 18px}
.cti-card-dest{display:inline-flex;align-items:center;gap:5px;color:#0284C7;font-size:13px;font-weight:700}
.cti-card-title{font:800 17px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.cti-card-text{color:#475569;font-size:14px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cti-card-foot{margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid #F1F5F9;font-size:13px;color:#64748B}
.cti-card-by{display:inline-flex;align-items:center;gap:8px;min-width:0}
.cti-card-by b{color:#0F172A}
.cti-ava{width:28px;height:28px;border-radius:50%;object-fit:cover;flex-shrink:0}
.cti-ava-txt{display:grid;place-items:center;background:#EDE9FE;color:#6D28D9;font-weight:800;font-size:12px}
.cti-card-min{display:inline-flex;align-items:center;gap:4px;flex-shrink:0}
/* Creator-Club */
.cti-cta{position:relative;overflow:hidden;isolation:isolate;border-radius:24px;background:#0F172A;color:#fff}
.cti-cta::before{content:'';position:absolute;top:0;right:0;bottom:0;width:58%;z-index:-1;background:url('/images/creator/creator-club.jpg') 80% 32%/cover no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.6) 30%,#000 62%);mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.6) 30%,#000 62%)}
.cti-cta-content{max-width:min(540px,56%);padding:clamp(24px,3.6vw,44px)}
.cti-cta-kicker{display:inline-flex;align-items:center;gap:6px;color:#C4B5FD;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.cti-cta-title{margin:10px 0 8px;font:800 clamp(21px,2.6vw,28px)/1.2 var(--font-heading,Poppins),sans-serif}
.cti-cta-text{margin:0;color:#CBD5E1;font-size:15px;line-height:1.6}
.cti-cta-list{list-style:none;margin:16px 0 22px;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.cti-cta-list li{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:13.5px;font-weight:600;color:#E2E8F0}
.cti-cta-list svg{color:#34D399}
.cti-cta-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 24px;border-radius:13px;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 15px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;box-shadow:0 10px 24px rgba(124,58,237,.35);transition:transform .2s}
.cti-cta-btn:hover{transform:translateY(-1px)}
@media (max-width:980px){.cti-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cti-ghosts{display:none}}
@media (hover:none){.cti-card:hover,.cti-btn:hover,.cti-cta-btn:hover{transform:none}}
@media (max-width:720px){
  .cti-hero{display:block;min-height:0;padding:0 0 clamp(100px,26vw,130px)}
  .cti-hero > .cti-hero-media{position:relative;left:auto;display:block;aspect-ratio:1100/761}
  .cti-hero-media img{object-position:center}
  .cti-hero > .cti-hero-shade{inset:auto 0 auto 0;top:0;height:calc((100vw * 761 / 1100) + 2px);background:linear-gradient(180deg,rgba(12,26,46,0) 55%,#0C1A2E 100%)}
  .cti-crumb{margin-top:-6px}
}
@media (max-width:720px){.cti-empty{flex-direction:column;align-items:flex-start}.cti-empty-actions,.cti-empty-actions .cti-btn{width:100%}.cti-grid{grid-template-columns:1fr}.cti-cta::before{left:0;width:auto;bottom:auto;height:clamp(180px,50vw,240px);background-position:72% 30%;-webkit-mask-image:linear-gradient(180deg,#000 40%,transparent 100%);mask-image:linear-gradient(180deg,#000 40%,transparent 100%)}.cti-cta-content{max-width:none;padding-top:clamp(140px,40vw,190px)}.cti-cta-btn{width:100%}.cti-tabs{flex-wrap:nowrap;gap:6px}.cti-tab{flex:1 1 0;min-width:0;justify-content:center;gap:5px;padding:0 8px;font-size:13px;white-space:nowrap}.cti-tab svg{flex-shrink:0}}
@media (max-width:400px){.cti-tab svg{display:none}}
`;
