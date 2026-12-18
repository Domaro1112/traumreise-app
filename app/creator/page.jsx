import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import { listPublishedCreators, loadCreatorContent } from '@/lib/creator-content-server';
import { initials } from '@/lib/creator-content';
import CreatorContentPreview from '@/components/creator/CreatorContentPreview';
import { BadgeCheck, ArrowRight, MapPin, Sparkles } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Creator-Verzeichnis: alle freigegebenen Creator zum Durchstöbern
// ─────────────────────────────────────────────────────────────────────────────

export const revalidate = 300;

export const metadata = {
  title: 'Unsere Creator – echte Reisende, echte Tipps | ApeAround',
  description: 'Entdecke die Creator von ApeAround: Reiseblogger, Familien, Camper und Insider teilen Reiseguides, Tipps und Routen aus eigener Erfahrung.',
  alternates: { canonical: '/creator' },
  openGraph: {
    title: 'Unsere Creator | ApeAround',
    description: 'Echte Reisende, echte Tipps: Reiseguides, Reisetipps und Routen von den Creatorn bei ApeAround.',
    type: 'website', siteName: 'ApeAround', locale: 'de_DE',
  },
};

const beitraege = n => `${n} ${n === 1 ? 'Beitrag' : 'Beiträge'}`;

export default async function CreatorDirectoryPage() {
  const [creators, latest] = await Promise.all([
    listPublishedCreators(),
    loadCreatorContent({ limit: 3 }),
  ]);
  const totalPosts = creators.reduce((s, c) => s + c.posts, 0);

  return (
    <>
      <Header />
      <main className="cd-main">
        <style>{CSS}</style>

        <section className="cd-hero">
          <picture className="cd-hero-media">
            <source media="(max-width: 720px)" srcSet="/images/creator/creator-header-mobil-2.jpg" />
            <img
              src="/images/creator/creator-header-2.jpg"
              alt="Fröhliche ApeAround-Affen als Reise-Creator an einer Mittelmeerküste: Vlogger mit Kamera, Fotograf, Wanderer, Koch, Vanlife und mit Hund"
              width={1915}
              height={821}
              fetchPriority="high"
            />
          </picture>
          <span className="cd-hero-shade" aria-hidden="true" />
          <Container>
            <span className="cd-kicker"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />ApeAround Creator</span>
            <h1 className="cd-h1">Echte Reisende, <span>echte Tipps</span></h1>
            <p className="cd-lede">Unsere Creator teilen Reiseguides, Geheimtipps und Routen aus eigener Erfahrung – von Familienurlaub bis Roadtrip.</p>
            {creators.length > 0 && (
              <div className="cd-stats">
                <span><b>{creators.length}</b> {creators.length === 1 ? 'Creator' : 'Creator'}</span>
                <span><b>{totalPosts}</b> {totalPosts === 1 ? 'Beitrag' : 'Beiträge'}</span>
              </div>
            )}
          </Container>
        </section>

        <section className="cd-list" aria-label="Alle Creator">
          <Container>
            {creators.length === 0 ? (
              <p className="cd-empty">Unsere ersten Creator sind gerade dabei, ihre Profile einzurichten. Schau bald wieder vorbei!</p>
            ) : (
              <ul className="cd-grid">
                {creators.map(c => (
                  <li key={c.slug}>
                    <Link href={`/creator/${c.slug}`} className="cd-card">
                      <span className="cd-cover">
                        {c.cover
                          ? <img src={c.cover} alt="" loading="lazy" decoding="async" />
                          : <span className="cd-cover-fallback" aria-hidden="true" />}
                      </span>
                      <span className="cd-ava-wrap">
                        {c.image
                          ? <img src={c.image} alt="" className="cd-ava" loading="lazy" decoding="async" width={76} height={76} />
                          : <span className="cd-ava cd-ava-txt" aria-hidden="true">{initials(c.name)}</span>}
                      </span>
                      <span className="cd-body">
                        <span className="cd-name">{c.name}</span>
                        {c.type && <span className="cd-type">{c.type}</span>}
                        {c.bio && <span className="cd-bio">{c.bio}</span>}
                        <span className="cd-foot">
                          <span className="cd-count">{c.posts > 0 ? beitraege(c.posts) : 'Neu dabei'}</span>
                          {c.places.length > 0 && (
                            <span className="cd-places"><MapPin size={12} strokeWidth={2.4} aria-hidden="true" />{c.places.join(', ')}</span>
                          )}
                        </span>
                        <span className="cd-more">Profil ansehen<ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {latest.items.length > 0 && (
              <div className="cd-latest">
                <CreatorContentPreview
                  variant="section"
                  items={latest.items}
                  title="Neueste Beiträge"
                  subtitle="Frisch veröffentlicht von unseren Creatorn."
                  moreHref="/reiseblog?kategorie=Creator"
                  moreLabel="Alle Creator-Beiträge im Reiseblog"
                />
              </div>
            )}

            <div className="cd-cta">
              <div>
                <span className="cd-cta-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />Creator Club</span>
                <p className="cd-cta-title">Du teilst gern Reisetipps?</p>
                <p className="cd-cta-text">Werde Creator: eigene Seite, Sichtbarkeit bei passenden Reisezielen und Provision mit deiner eigenen Awin-ID. Kostenlos, ohne Mindest-Follower.</p>
              </div>
              <Link href="/creator-werden" className="cd-cta-btn">Creator werden<ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" /></Link>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}

const CSS = `
.cd-main{padding-top:72px;background:#F8FAFC}
.cd-hero{position:relative;overflow:hidden;min-height:clamp(480px,46vw,620px);display:flex;align-items:center;padding:clamp(56px,7vw,88px) 0 clamp(130px,13vw,170px);background:#0C1A2E}
.cd-hero-media{position:absolute;top:0;right:0;bottom:0;left:26%;z-index:0}
.cd-hero-media img{width:100%;height:100%;object-fit:cover;object-position:100% 35%;display:block}
.cd-hero-shade{position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,#0C1A2E 0%,#0C1A2E 26%,rgba(12,26,46,.88) 33%,rgba(12,26,46,.4) 45%,rgba(12,26,46,0) 58%)}
.cd-hero .cd-lede{color:#E2E8F0;text-shadow:0 1px 12px rgba(0,0,0,.35)}
.cd-hero .cd-h1{text-shadow:0 2px 24px rgba(0,0,0,.35);max-width:500px}
.cd-hero .cd-lede{max-width:440px}
.cd-hero .cd-stats span{background:rgba(12,20,40,.55);backdrop-filter:blur(6px)}
.cd-hero::after{content:'';position:absolute;left:0;right:0;bottom:0;height:clamp(80px,10vw,130px);background:linear-gradient(180deg,rgba(248,250,252,0),#F8FAFC);pointer-events:none}
.cd-hero > *:not(.cd-hero-media):not(.cd-hero-shade){position:relative;z-index:1}
.cd-hero > .cd-hero-media,.cd-hero > .cd-hero-shade{position:absolute}
.cd-hero::after{z-index:1}
.cd-kicker{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(167,139,250,.16);border:1px solid rgba(167,139,250,.35);color:#DDD6FE;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.cd-h1{margin:18px 0 12px;font:800 clamp(30px,5vw,52px)/1.1 var(--font-heading,Poppins),sans-serif;color:#fff;letter-spacing:-.02em}
.cd-h1 span{background:linear-gradient(90deg,#A78BFA,#38BDF8);-webkit-background-clip:text;background-clip:text;color:transparent}
.cd-lede{margin:0;max-width:620px;color:#CBD5E1;font-size:clamp(15.5px,1.6vw,18px);line-height:1.65}
.cd-stats{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.cd-stats span{padding:8px 14px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#E2E8F0;font-size:14px}
.cd-stats b{color:#fff;font-weight:800}
.cd-list{padding:0 0 clamp(56px,8vw,96px);margin-top:calc(-1 * clamp(56px,7vw,90px));position:relative;z-index:2}
.cd-empty{margin:0;padding:28px;border-radius:18px;background:#fff;border:1px solid #E2E8F0;color:#475569;text-align:center}
.cd-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
.cd-card{display:flex;flex-direction:column;height:100%;border-radius:20px;overflow:hidden;background:#fff;border:1px solid #E9D5FF;text-decoration:none;color:inherit;box-shadow:0 10px 30px rgba(15,23,42,.06);transition:transform .3s,box-shadow .3s,border-color .3s}
.cd-card:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(124,58,237,.16);border-color:#C4B5FD}
.cd-cover{position:relative;display:block;height:110px;background:#EDE9FE}
.cd-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cd-cover-fallback{position:absolute;inset:0;background:linear-gradient(135deg,#7C3AED 0%,#0EA5E9 100%)}
.cd-ava-wrap{display:block;padding:0 20px;margin-top:-38px;position:relative}
.cd-ava{display:block;width:76px;height:76px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 4px #fff,0 6px 16px rgba(15,23,42,.15);background:#fff}
.cd-ava-txt{display:grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 24px/1 var(--font-heading,Poppins),sans-serif}
.cd-body{display:flex;flex-direction:column;gap:6px;padding:12px 20px 20px;flex:1}
.cd-name{font:800 18px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.cd-type{align-self:flex-start;padding:4px 10px;border-radius:999px;background:#F5F3FF;color:#6D28D9;font:700 11.5px/1.2 var(--font-heading,Poppins),sans-serif}
.cd-bio{color:#475569;font-size:14px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cd-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:auto;padding-top:8px;color:#64748B;font-size:12.5px}
.cd-count{font-weight:700;color:#0F172A}
.cd-places{display:inline-flex;align-items:center;gap:4px;min-width:0}
.cd-more{display:inline-flex;align-items:center;gap:6px;margin-top:6px;color:#6D28D9;font-size:13.5px;font-weight:700}
.cd-latest{margin-top:clamp(44px,6vw,64px)}
.cd-cta{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:clamp(20px,4vw,32px);padding:clamp(22px,4vw,34px);border-radius:22px;background:linear-gradient(135deg,#0C1A2E 0%,#1E1B4B 100%);box-shadow:0 20px 50px rgba(12,26,46,.2)}
/* Bild rechts, läuft nach links weich ins Dunkle aus (fehlt die Datei, bleibt der Kasten wie bisher) */
.cd-cta::before{content:'';position:absolute;top:0;right:0;bottom:0;width:60%;z-index:-1;background:url('/images/creator/creator-club.jpg') 80% 32%/cover no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.55) 30%,#000 65%);mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.55) 30%,#000 65%);opacity:.9}
.cd-cta>*{position:relative}
@media (min-width:721px){
  .cd-cta{flex-direction:column;align-items:flex-start;justify-content:center;gap:22px;min-height:clamp(260px,26vw,320px)}
  .cd-cta>div{max-width:min(520px,52%)}
}
.cd-cta-btn{position:relative}
.cd-cta-kicker{display:inline-flex;align-items:center;gap:6px;color:#C4B5FD;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.cd-cta-title{margin:10px 0 6px;font:800 clamp(20px,2.6vw,26px)/1.2 var(--font-heading,Poppins),sans-serif;color:#fff}
.cd-cta-text{margin:0;max-width:560px;color:#CBD5E1;font-size:14.5px;line-height:1.6}
.cd-cta-btn{flex-shrink:0;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 24px;border-radius:12px;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:700 15px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;box-shadow:0 8px 22px rgba(124,58,237,.35)}
@media (max-width:720px){
  .cd-hero{display:block;min-height:0;padding:0 0 clamp(100px,26vw,130px)}
  .cd-hero > .cd-hero-media{position:relative;left:auto;display:block;aspect-ratio:1100/613}
  .cd-hero-media img{object-position:center}
  .cd-hero > .cd-hero-shade{inset:auto 0 auto 0;top:0;height:calc((100vw * 613 / 1100) + 2px);background:linear-gradient(180deg,rgba(12,20,40,0) 55%,#0C1A2E 100%)}
  .cd-hero .cd-kicker{margin-top:4px}
  .cd-hero .cd-h1{margin-top:14px}
  .cd-cta{flex-direction:column;align-items:flex-start;padding-top:clamp(150px,42vw,200px)}
  .cd-cta::before{left:0;width:auto;bottom:auto;height:clamp(190px,52vw,250px);background-position:72% 30%;-webkit-mask-image:linear-gradient(180deg,#000 45%,transparent 100%);mask-image:linear-gradient(180deg,#000 45%,transparent 100%)}
  .cd-cta-btn{width:100%;justify-content:center}
}
@media (max-width:560px){.cd-grid{grid-template-columns:1fr}}
@media (hover:none){.cd-card:hover{transform:none}}
`;
