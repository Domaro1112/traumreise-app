import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import CreatorContentPreview from '@/components/creator/CreatorContentPreview';
import { listPublishedByType } from '@/lib/creator-content-server';
import { ArrowRight, BadgeCheck, BookOpen, Lightbulb, Route, Sparkles } from 'lucide-react';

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
    empty: 'Die ersten Reiseguides unserer Creator sind gerade in Arbeit. Schau bald wieder vorbei!',
  },
  tip: {
    path: '/reisetipps', icon: Lightbulb, label: 'Reisetipps', one: 'Reisetipp',
    image: 'hero-reisetipps', imageAlt: 'Fröhlicher ApeAround-Affe zeigt auf eine versteckte türkisblaue Badebucht',
    h1: ['Reisetipps', 'von echten Reisenden'],
    lede: 'Kurze Tipps zu genau einer Sache – der ruhige Strand, das gute Restaurant, der beste Aussichtspunkt. Von Creatorn, die selbst dort waren.',
    metaTitle: 'Reisetipps von echten Reisenden | ApeAround',
    metaDesc: 'Reisetipps der ApeAround Creator: Strände, Restaurants, Aussichtspunkte und praktische Hinweise – kurz und aus eigener Erfahrung.',
    empty: 'Die ersten Reisetipps unserer Creator sind gerade in Arbeit. Schau bald wieder vorbei!',
  },
  route: {
    path: '/reiserouten', icon: Route, label: 'Reiserouten', one: 'Reiseroute',
    image: 'hero-reiserouten', imageAlt: 'ApeAround-Affe mit Straßenkarte lehnt an einem Campingbus über einer Passstraße in den Bergen',
    h1: ['Reiserouten', 'zum Nachreisen'],
    lede: 'Roadtrips, Radtouren und Wanderungen mit Start, Ziel und Etappen – erprobt von Creatorn, die die Strecke selbst gefahren oder gelaufen sind.',
    metaTitle: 'Reiserouten zum Nachreisen | ApeAround',
    metaDesc: 'Reiserouten der ApeAround Creator: Roadtrips, Radtouren und Wanderungen mit Etappen und Tipps aus eigener Erfahrung.',
    empty: 'Die ersten Reiserouten unserer Creator sind gerade in Arbeit. Schau bald wieder vorbei!',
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
            {items.length === 0
              ? <p className="cti-empty">{t.empty}</p>
              : <CreatorContentPreview variant="section" items={items} title={`${items.length} ${items.length === 1 ? t.one : t.label}`} subtitle="Die neuesten zuerst." />}

            <div className="cti-cta">
              <div>
                <span className="cti-cta-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />Creator Club</span>
                <p className="cti-cta-title">Du hast selbst einen Tipp?</p>
                <p className="cti-cta-text">Werde Creator und teile Reiseguides, Tipps und Routen – mit eigener Seite und Sichtbarkeit bei passenden Reisezielen.</p>
              </div>
              <Link href="/creator-werden" className="cti-cta-btn">Creator werden<ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" /></Link>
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
.cti-list .ccp-section{background:#fff;border:1px solid #E2E8F0;border-radius:22px;padding:clamp(20px,3vw,32px);box-shadow:0 14px 40px rgba(15,23,42,.06)}
.cti-list .ccp-grid{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.cti-empty{margin:0 0 32px;padding:28px;border-radius:18px;background:#fff;border:1px solid #E2E8F0;color:#475569;text-align:center}
.cti-cta{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:clamp(20px,3vw,30px);border-radius:22px;background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff}
.cti-cta-kicker{display:inline-flex;align-items:center;gap:6px;color:#C4B5FD;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.cti-cta-title{margin:8px 0 6px;font:800 clamp(19px,2.2vw,24px)/1.25 var(--font-heading,Poppins),sans-serif}
.cti-cta-text{margin:0;color:#CBD5E1;font-size:15px;line-height:1.6;max-width:560px}
.cti-cta-btn{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:14px;background:#fff;color:#0F172A;font:800 15px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none}
@media (max-width:720px){
  .cti-hero{display:block;min-height:0;padding:0 0 clamp(100px,26vw,130px)}
  .cti-hero > .cti-hero-media{position:relative;left:auto;display:block;aspect-ratio:1100/761}
  .cti-hero-media img{object-position:center}
  .cti-hero > .cti-hero-shade{inset:auto 0 auto 0;top:0;height:calc((100vw * 761 / 1100) + 2px);background:linear-gradient(180deg,rgba(12,26,46,0) 55%,#0C1A2E 100%)}
  .cti-crumb{margin-top:-6px}
}
@media (max-width:720px){.cti-cta{flex-direction:column;align-items:stretch}.cti-cta-btn{width:100%}.cti-tabs{flex-wrap:nowrap;gap:6px}.cti-tab{flex:1 1 0;min-width:0;justify-content:center;gap:5px;padding:0 8px;font-size:13px;white-space:nowrap}.cti-tab svg{flex-shrink:0}}
@media (max-width:400px){.cti-tab svg{display:none}}
`;
