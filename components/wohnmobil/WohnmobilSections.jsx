import Link from 'next/link';
import { Caravan, ArrowRight, CheckCircle2, ClipboardCheck, Compass, Mountain, Users, Home, ArrowLeftRight, CalendarDays, Tent, Sparkles } from 'lucide-react';
import LandingPageHero from '@/components/layout/LandingPageHero';
import SectionTitle from '@/components/ui/SectionTitle';
import { bg } from '@/lib/camping-config';
import { focusVars } from '@/lib/image-focus';
import {
  WOHNMOBIL_HERO, WOHNMOBIL_TIPS_IMAGE, WOHNMOBIL_PICKUP, WOHNMOBIL_BENEFITS, WOHNMOBIL_COUNTRIES, WOHNMOBIL_MORE, WOHNMOBIL_TIPS, TUI_HOME, tuiLink,
} from '@/lib/wohnmobil-config';

const WRAP = { maxWidth: '1200px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 40px)' };
const SECTION = background => ({ padding: 'clamp(56px, 7vw, 92px) 0', background });
const REL = 'sponsored nofollow noopener noreferrer';

const AdTag = ({ light = false }) => (
  <span style={{ display: 'inline-block', fontSize: '10px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', borderRadius: '6px', padding: '2px 7px',
    color: light ? 'rgba(255,255,255,0.85)' : '#64748B', background: light ? 'rgba(15,23,42,0.35)' : '#F1F5F9', border: `1px solid ${light ? 'rgba(255,255,255,0.35)' : '#E2E8F0'}` }}>
    Anzeige
  </span>
);

// ── 1. Hero ────────────────────────────────────────────────────────────────
export function WohnmobilHero({ focus, tui }) {
  // Zweite Bildebene als Ersatz, falls das Titelbild noch nicht hochgeladen ist
  const image = `'${WOHNMOBIL_HERO.image}'), url('${WOHNMOBIL_HERO.fallback}'`;
  return (
    <LandingPageHero
      focus={focus}
      backgroundImage={image}
      backgroundPosition="center center"
      overlayGradient="linear-gradient(90deg, rgba(15,23,42,0.66) 0%, rgba(15,23,42,0.32) 50%, rgba(15,23,42,0.04) 100%)"
      mobileOverlayGradient="linear-gradient(180deg, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.38) 60%, rgba(15,23,42,0.6) 100%)"
    >
      <div style={{ ...WRAP, padding: 'clamp(36px, 4vw, 56px) clamp(16px, 4vw, 40px)', position: 'relative', zIndex: 1, width: '100%' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', background: 'rgba(12,26,58,0.55)', border: '1px solid rgba(56,189,248,0.55)', borderRadius: '20px', padding: '5px 14px', marginBottom: '20px', backdropFilter: 'blur(6px)' }}>
          <Caravan size={13} strokeWidth={2} color="#7DD3FC" />
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#BAE6FD', letterSpacing: '0.5px' }}>Wohnmobil mieten</span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(30px, 4.4vw, 50px)', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', lineHeight: 1.1, margin: '0 0 16px', maxWidth: '720px' }}>
          Wohnmobil mieten – <span style={{ color: '#38BDF8' }}>mit dem Camper</span> die Welt entdecken
        </h1>
        <p style={{ fontSize: 'clamp(15px, 1.5vw, 18px)', color: 'rgba(255,255,255,0.93)', margin: '0 0 28px', maxWidth: '580px', lineHeight: 1.65 }}>
          Von den Rocky Mountains bis zu Norwegens Fjorden: die schönsten Länder für eine Wohnmobil-Reise, ehrliche Tipps vor der Buchung und der direkte Weg zu deinem Camper.
        </p>
        <div className="wm-hero-ctas">
          <a href="#laender" className="wm-btn wm-btn-primary"><Compass size={17} strokeWidth={2.4} /> Camper-Länder ansehen</a>
          {tui && (
            <a href={TUI_HOME} target="_blank" rel={REL} className="wm-btn wm-btn-ghost">
              <Caravan size={17} strokeWidth={2.2} /> Wohnmobil bei TUI CAMPER suchen
            </a>
          )}
        </div>
        {tui && <div style={{ marginTop: '10px' }}><AdTag light /></div>}
      </div>
      <style>{`
        .wm-hero-ctas { display: flex; flex-wrap: wrap; gap: 12px; }
        .wm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 13px 22px; border-radius: 14px; font-family: var(--font-heading); font-size: 15px; font-weight: 800; text-decoration: none; transition: transform .15s ease; text-align: center; }
        .wm-btn:hover { transform: translateY(-2px); }
        .wm-btn-primary { background: linear-gradient(135deg, #F97316 0%, #FBBF24 100%); color: #FFFFFF; box-shadow: 0 6px 24px rgba(249,115,22,0.35); }
        .wm-btn-ghost { background: rgba(255,255,255,0.14); color: #FFFFFF; border: 1.5px solid rgba(255,255,255,0.55); backdrop-filter: blur(6px); }
        .wm-btn-dark { background: #0F172A; color: #FFFFFF; }
        @media (max-width: 480px) { .wm-btn { flex: 1 1 100%; } }
      `}</style>
    </LandingPageHero>
  );
}

// ── 2. Vorteile ────────────────────────────────────────────────────────────
const BENEFIT_ICONS = [Home, Compass, Mountain, Users];
export function WohnmobilBenefits() {
  return (
    <section style={SECTION('#FFFFFF')}>
      <div style={WRAP}>
        <SectionTitle label="Warum Wohnmobil?" title="Reisen mit dem" titleHighlight="Haus auf Rädern" align="center"
          subtitle="Für wen sich ein gemieteter Camper lohnt – und warum so viele nach der ersten Tour wieder losfahren." />
        <div className="wm-benefits">
          {WOHNMOBIL_BENEFITS.map((b, i) => {
            const Icon = BENEFIT_ICONS[i % BENEFIT_ICONS.length];
            return (
              <div key={b.title} className="wm-benefit">
                <span className="wm-benefit-icon"><Icon size={20} strokeWidth={2} color="#0284C7" /></span>
                <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>{b.title}</h3>
                <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: 1.65 }}>{b.text}</p>
              </div>
            );
          })}
        </div>
      </div>
      <style>{`
        .wm-benefits { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 16px; }
        .wm-benefit { background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 18px; padding: 22px; min-width: 0; }
        .wm-benefit-icon { width: 42px; height: 42px; border-radius: 12px; background: #E0F2FE; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
      `}</style>
    </section>
  );
}

// ── 3. Länder ──────────────────────────────────────────────────────────────
export function WohnmobilCountries({ media = {}, tui }) {
  return (
    <section id="laender" style={{ ...SECTION('#F8FAFC'), scrollMarginTop: '80px' }}>
      <div style={WRAP}>
        <SectionTitle label="Camper-Länder" title="Die schönsten Länder für deine" titleHighlight="Wohnmobil-Reise" align="center"
          subtitle="Unsere Favoriten von Nordamerika bis Neuseeland – mit der besten Reisezeit auf einen Blick." />
        {tui && <p style={{ textAlign: 'center', margin: '-36px 0 28px', fontSize: '12px', color: '#94A3B8' }}>Die Links „Wohnmobile ansehen“ sind Partnerlinks (Anzeige).</p>}
        <div className="wm-grid">
          {WOHNMOBIL_COUNTRIES.map(c => {
            const m = media[c.id];
            const img = c.image || m?.image;
            return (
              <article key={c.id} className="camp-card">
                {img
                  ? <div className={`camp-img${c.image ? '' : ' hero-focus-bg'}`} style={{ ...(c.image ? {} : focusVars(img)), backgroundImage: bg(img) }} role="img" aria-label={`Wohnmobil in ${c.name}`} />
                  : <div className="wm-noimg" aria-hidden="true"><Caravan size={26} strokeWidth={1.8} color="#0284C7" /></div>}
                <div className="camp-body">
                  <h3 className="camp-title">{c.name}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '2px 0 10px' }}>
                    <span className="wm-chip"><CalendarDays size={12} /> {c.season}</span>
                    {c.left && <span className="wm-chip"><ArrowLeftRight size={12} /> Linksverkehr</span>}
                  </div>
                  <p className="camp-text">{c.text}</p>
                  <div className="wm-links">
                    {tui && (
                      <a href={tuiLink(c.path)} target="_blank" rel={REL} className="wm-link">
                        Wohnmobile ansehen <ArrowRight size={13} strokeWidth={2.5} />
                      </a>
                    )}
                    {m?.slug && (
                      <Link href={`/reiseziele/${m.slug}`} className="wm-link" style={{ color: '#475569' }}>
                        Reiseziel {c.name} <ArrowRight size={13} strokeWidth={2.5} />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          {tui && (
            <div className="wm-more-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <Caravan size={20} strokeWidth={2} color="#0284C7" aria-hidden="true" />
                <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '19px', fontWeight: 800, color: '#0F172A' }}>Weitere Mietländer</h3>
                <AdTag />
              </div>
              <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
                Auch näher an zu Hause kannst du ein Wohnmobil mieten – ideal für den ersten Camper-Urlaub oder eine Tour durch Europa.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {WOHNMOBIL_MORE.map(c => (
                  <a key={c.name} href={tuiLink(c.path)} target="_blank" rel={REL} className="wm-pill">{c.name}</a>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
      <style>{`
        .wm-grid { display: grid; grid-template-columns: 1fr; gap: 20px; }
        @media (min-width: 640px) { .wm-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wm-more-card { grid-column: span 2; } }
        @media (min-width: 1000px) { .wm-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        .wm-more-card { background: linear-gradient(135deg, #F0F9FF 0%, #FFFFFF 70%); border: 1.5px solid #BAE6FD; border-radius: 20px; padding: clamp(20px, 3vw, 30px); display: flex; flex-direction: column; justify-content: center; min-width: 0; }
        .wm-noimg { height: 64px; background: linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 100%); display: flex; align-items: center; padding: 0 22px; }
        .wm-noimg + .camp-body { margin-top: 0; padding-top: 16px; }
        .wm-chip { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #0369A1; background: #E0F2FE; border-radius: 999px; padding: 3px 10px; }
        .wm-grid .camp-body { flex: 1; display: flex; flex-direction: column; }
        .wm-links { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; margin-top: auto; padding-top: 12px; }
        @media (min-width: 640px) { .wm-links { min-height: 94px; box-sizing: border-box; } }
        .wm-link { display: inline-flex; align-items: center; gap: 5px; min-height: 40px; font-size: 13.5px; font-weight: 700; color: #0284C7; text-decoration: none; }
        .wm-pill { display: inline-flex; align-items: center; min-height: 40px; padding: 8px 14px; border-radius: 999px; border: 1.5px solid #BAE6FD; background: #F0F9FF; color: #0369A1; font-size: 14px; font-weight: 600; text-decoration: none; }
        .wm-pill:hover { border-color: #38BDF8; }
      `}</style>
    </section>
  );
}

// ── 4. Tipps ───────────────────────────────────────────────────────────────
export function WohnmobilTips() {
  return (
    <section style={SECTION('#FFFFFF')}>
      <div style={WRAP}>
        <SectionTitle label="Vor der Buchung" title="Tipps für deine" titleHighlight="erste Camper-Reise" align="center" />
        <div className="wm-tips-layout">
        <div className="wm-tips-side">
          <div className="wm-tips-img" style={{ backgroundImage: bg(WOHNMOBIL_TIPS_IMAGE) }} role="img" aria-label="Reiseplanung im Wohnmobil mit Straßenkarte" />
          <div className="wm-pickup">
            <h3><ClipboardCheck size={18} strokeWidth={2.2} color="#EA580C" aria-hidden="true" /> Checkliste für die Abholung</h3>
            <ul>
              {WOHNMOBIL_PICKUP.map(item => (
                <li key={item}><CheckCircle2 size={16} strokeWidth={2.2} color="#16A34A" aria-hidden="true" /><span>{item}</span></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wm-tips">
          {WOHNMOBIL_TIPS.map((t, i) => (
            <div key={t.title} className="wm-tip">
              <span className="wm-tip-num">{i + 1}</span>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ margin: '0 0 4px', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>{t.title}</h3>
                <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: 1.65 }}>{t.text}</p>
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
      <style>{`
        .wm-tips-layout { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 24px; align-items: start; }
        .wm-tips-side { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .wm-tips-img { aspect-ratio: 4 / 3; border-radius: 20px; background-size: cover; background-position: center; box-shadow: 0 12px 32px rgba(15,23,42,0.12); }
        .wm-pickup { background: #FFF7ED; border: 1.5px solid #FED7AA; border-radius: 18px; padding: 18px 20px; }
        .wm-pickup h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: #0F172A; }
        .wm-pickup ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
        .wm-pickup li { display: flex; gap: 9px; align-items: flex-start; font-size: 14px; line-height: 1.5; color: #475569; }
        .wm-pickup li svg { flex-shrink: 0; margin-top: 2px; }
        .wm-tips { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; }
        @media (max-width: 900px) { .wm-tips-layout { grid-template-columns: 1fr; } }
        .wm-tip { display: flex; gap: 14px; align-items: flex-start; padding: 18px; border-radius: 16px; border: 1.5px solid #E2E8F0; background: #FFFFFF; }
        .wm-tip-num { width: 32px; height: 32px; flex-shrink: 0; border-radius: 10px; background: #FFF7ED; color: #EA580C; font-weight: 800; display: flex; align-items: center; justify-content: center; font-family: var(--font-heading); }
      `}</style>
    </section>
  );
}

// ── 5. Querverweise: Campingurlaub & Reisefinder ──────────────────────────
export function WohnmobilCrossLinks() {
  return (
    <section style={SECTION('#F0F9FF')}>
      <div style={WRAP}>
        <div className="wm-cross">
          <Link href="/campingurlaub" className="wm-cross-card">
            <Tent size={22} color="#0284C7" />
            <h3>Lieber an einem Ort bleiben?</h3>
            <p>Campingplätze, Mobilheime und Glamping in Europa – alles zum klassischen Campingurlaub.</p>
            <span className="wm-link">Zum Campingurlaub <ArrowRight size={13} strokeWidth={2.5} /></span>
          </Link>
          <Link href="/#reiseplaner" className="wm-cross-card">
            <Sparkles size={22} color="#F97316" />
            <h3>Noch kein Reiseziel?</h3>
            <p>Unser Reisefinder schlägt dir passende Ziele vor. Schreib einfach dazu, dass du mit dem Camper reisen möchtest.</p>
            <span className="wm-link" style={{ color: '#EA580C' }}>Zum Reisefinder <ArrowRight size={13} strokeWidth={2.5} /></span>
          </Link>
        </div>
      </div>
      <style>{`
        .wm-cross { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; }
        .wm-cross-card { display: flex; flex-direction: column; gap: 8px; background: #FFFFFF; border: 1.5px solid #BAE6FD; border-radius: 18px; padding: 22px; text-decoration: none; min-width: 0; }
        .wm-cross-card h3 { margin: 4px 0 0; font-family: var(--font-heading); font-size: 18px; font-weight: 800; color: #0F172A; }
        .wm-cross-card p { margin: 0; font-size: 14px; color: #475569; line-height: 1.6; }
      `}</style>
    </section>
  );
}

// ── 6. Blogartikel ─────────────────────────────────────────────────────────
export function WohnmobilArticles({ articles = [] }) {
  if (!articles.length) return null;
  return (
    <section style={SECTION('#FFFFFF')}>
      <div style={WRAP}>
        <SectionTitle label="Aus dem Reiseblog" title="Wohnmobil-Tipps" titleHighlight="zum Weiterlesen" align="center" />
        <div className="camp-grid">
          {articles.map(a => (
            <Link key={a.slug} href={`/reiseblog/${a.slug}`} className="camp-card" style={{ textDecoration: 'none' }}>
              <div className="camp-img hero-focus-bg" style={{ ...focusVars(a.coverImageUrl || a.heroImageUrl), backgroundImage: bg(a.coverImageUrl || a.heroImageUrl || WOHNMOBIL_HERO.fallback) }} aria-hidden="true" />
              <div className="camp-body">
                <h3 className="camp-title">{a.title}</h3>
                {a.excerpt && <p className="camp-text" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.excerpt}</p>}
                <span className="wm-link" style={{ marginTop: '8px' }}>Artikel lesen <ArrowRight size={13} strokeWidth={2.5} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
