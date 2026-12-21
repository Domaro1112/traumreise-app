import Link from 'next/link';
import { Tent, Search, Caravan, Check, X, ArrowRight, MapPin } from 'lucide-react';
import LandingPageHero from '@/components/layout/LandingPageHero';
import SectionTitle from '@/components/ui/SectionTitle';
import {
  CAMPING_HERO, CAMPING_TYPES, CAMPING_REGIONS, CAMPING_PROS, CAMPING_CONS,
  CAMPING_HINTS, CAMPINGINFO_HOME, bg, goLink, activeCamperPartners,
} from '@/lib/camping-config';
import { focusVars } from '@/lib/image-focus';

const WRAP = { maxWidth: '1200px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 40px)' };
const SECTION = (background) => ({ padding: 'clamp(56px, 7vw, 92px) 0', background });

// ── 1. Hero ────────────────────────────────────────────────────────────────
export function CampingHero({ focus, earning }) {
  const camper = activeCamperPartners(earning)[0];
  return (
    <LandingPageHero
      focus={focus}
      backgroundImage={CAMPING_HERO.image}
      backgroundPosition="right center"
      overlayGradient="linear-gradient(90deg, rgba(15,23,42,0.62) 0%, rgba(15,23,42,0.30) 48%, rgba(15,23,42,0.02) 100%)"
      mobileOverlayGradient="linear-gradient(180deg, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.35) 60%, rgba(15,23,42,0.55) 100%)"
    >
      <div style={{ ...WRAP, padding: 'clamp(36px, 4vw, 56px) clamp(16px, 4vw, 40px)', position: 'relative', zIndex: 1, width: '100%' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', background: 'rgba(12,26,58,0.55)', border: '1px solid rgba(56,189,248,0.55)', borderRadius: '20px', padding: '5px 14px', marginBottom: '20px', backdropFilter: 'blur(6px)' }}>
          <Tent size={13} strokeWidth={2} color="#7DD3FC" />
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#BAE6FD', letterSpacing: '0.5px' }}>Campingurlaub</span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(30px, 4.4vw, 50px)', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', lineHeight: 1.1, margin: '0 0 16px', maxWidth: '720px' }}>
          Campingurlaub – <span style={{ color: '#38BDF8' }}>frei, günstig</span> und mitten in der Natur
        </h1>
        <p className="hero-lead" style={{ fontSize: 'clamp(15px, 1.5vw, 18px)', color: 'rgba(255,255,255,0.93)', margin: '0 0 28px', maxWidth: '580px', lineHeight: 1.65 }}>
          Zelt, Wohnmobil oder Mobilheim: Finde die Camping-Art, die zu dir passt, entdecke beliebte Regionen und buche deinen Platz entspannt online.
        </p>
        <div className="camp-hero-ctas">
          <a href={CAMPING_HERO.searchUrl} target="_blank" rel="sponsored noopener noreferrer" className="camp-btn camp-btn-primary">
            <Search size={17} strokeWidth={2.4} /> Campingplatz finden
          </a>
          {camper && (
            <a href={camper.url} target="_blank" rel="sponsored noopener noreferrer" className="camp-btn camp-btn-ghost">
              <Caravan size={17} strokeWidth={2.2} /> Camper mieten
            </a>
          )}
        </div>
      </div>
      <style>{`
        .camp-hero-ctas { display: flex; flex-wrap: wrap; gap: 12px; }
        .camp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 14px 24px; border-radius: 14px; font-family: var(--font-heading); font-size: 15px; font-weight: 800; text-decoration: none; transition: transform .15s ease; }
        .camp-btn:hover { transform: translateY(-2px); }
        .camp-btn-primary { background: linear-gradient(135deg, #F97316 0%, #FBBF24 100%); color: #FFFFFF; box-shadow: 0 6px 24px rgba(249,115,22,0.35); }
        .camp-btn-ghost { background: rgba(255,255,255,0.14); color: #FFFFFF; border: 1.5px solid rgba(255,255,255,0.55); backdrop-filter: blur(6px); }
        @media (max-width: 480px) { .camp-btn { flex: 1 1 100%; } }
      `}</style>
    </LandingPageHero>
  );
}

// ── Gemeinsame Karten-Styles (Bild mit Fade ins Weiß) ─────────────────────
export function CampingCardStyles() {
  return (
    <style>{`
      .camp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 20px; }
      .camp-card { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 2px 8px rgba(15,23,42,0.05); transition: transform .2s ease, box-shadow .2s ease; }
      .camp-card:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15,23,42,0.10); }
      .camp-img { position: relative; aspect-ratio: 16 / 9; background-size: cover; background-position: center; background-color: #E2E8F0; }
      .camp-img::after { content: ''; position: absolute; left: 0; right: 0; top: 0; bottom: -2px; background: linear-gradient(to bottom, rgba(255,255,255,0) 45%, rgba(255,255,255,0.75) 80%, #FFFFFF 98%); }
      .camp-body { padding: 0 22px 24px; margin-top: -16px; position: relative; }
      .camp-title { font-family: var(--font-heading); font-size: 17px; font-weight: 700; color: #0F172A; margin: 0 0 8px; }
      .camp-text { font-size: 13.5px; color: #64748B; line-height: 1.75; margin: 0; }
      @media (max-width: 560px) { .camp-img { aspect-ratio: 2 / 1; } .camp-body { padding: 0 18px 20px; } }
    `}</style>
  );
}

// ── 2. Camping-Arten ───────────────────────────────────────────────────────
export function CampingTypes() {
  return (
    <section style={SECTION('#F8FAFC')}>
      <div style={WRAP}>
        <SectionTitle label="Camping-Arten" title="Welche Camping-Art" titleHighlight="passt zu dir?"
          subtitle="Vom einfachen Zelt bis zum Mobilheim mit Terrasse – jede Art hat ihren eigenen Charme." align="center" />
        <div className="camp-grid">
          {CAMPING_TYPES.map(t => (
            <article key={t.id} className="camp-card">
              <div className="camp-img" style={{ backgroundImage: bg(t.image, t.fallback) }} aria-hidden="true" />
              <div className="camp-body">
                <h3 className="camp-title">{t.title}</h3>
                <p className="camp-text">{t.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 3. Regionen ────────────────────────────────────────────────────────────
export function CampingRegions({ media = {} }) {
  return (
    <section style={SECTION('#FFFFFF')}>
      <div style={WRAP}>
        <SectionTitle label="Beliebte Regionen" title="Camping-Regionen" titleHighlight="in Deutschland & Europa"
          subtitle="Vom Ostseestrand bis zum Gardasee – hier findest du besonders schöne Campingplätze." align="center" />
        <div className="camp-region-grid">
          {CAMPING_REGIONS.map(r => {
            const m = media[r.id] ?? {};
            return (
              <article key={r.id} className="camp-region">
                <div className="camp-region-img" style={{ backgroundImage: bg(r.image || m.image || r.fallback) }}>
                  <div className="camp-region-shade" aria-hidden="true" />
                  <div className="camp-region-label">
                    <span className="camp-region-country"><MapPin size={11} strokeWidth={2.4} /> {r.country}</span>
                    <h3 className="camp-region-name">{r.name}</h3>
                  </div>
                </div>
                <div className="camp-region-body">
                  <p className="camp-text">{r.text}</p>
                  <div className="camp-region-actions">
                    <a href={goLink('campinginfo', r.campinginfoUrl || CAMPINGINFO_HOME)} target="_blank" rel="sponsored noopener noreferrer" className="camp-region-btn">
                      Campingplätze ansehen <ArrowRight size={14} strokeWidth={2.5} />
                    </a>
                    {r.url && (
                      <a href={goLink('pincamp', r.url)} target="_blank" rel="sponsored noopener noreferrer" className="camp-region-link camp-region-link-muted">
                        Weitere Plätze bei PiNCAMP
                      </a>
                    )}
                    {m.slug && (
                      <Link href={`/reiseziele/${m.slug}`} className="camp-region-link">Reiseziel ansehen</Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="camp-more">
          <div>
            <p className="camp-more-title">Deine Region ist nicht dabei?</p>
            <p className="camp-more-text">Durchsuche über 23.000 Campingplätze in ganz Europa – mit Bewertungen anderer Camper, Fotos und Preisen.</p>
          </div>
          <a href={CAMPING_HERO.reviewsUrl} target="_blank" rel="sponsored noopener noreferrer" className="camp-more-btn">
            Alle Campingplätze durchsuchen <ArrowRight size={14} strokeWidth={2.5} />
          </a>
        </div>
        <p style={{ textAlign: 'center', fontSize: '12px', color: '#94A3B8', margin: '22px 0 0' }}>
          Weiterleitung zu einem Buchungsportal · Für dich kostenlos · Bei einer Buchung erhalten wir ggf. eine Provision.
        </p>
      </div>
      <style>{`
        .camp-region-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        @media (max-width: 900px) { .camp-region-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 560px) { .camp-region-grid { grid-template-columns: 1fr; } }
        .camp-region { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; transition: transform .2s ease, box-shadow .2s ease; }
        .camp-region:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15,23,42,0.10); }
        .camp-region-img { position: relative; aspect-ratio: 4 / 3; background-size: cover; background-position: center; background-color: #CBD5E1; }
        .camp-region-shade { position: absolute; inset: 0; background: linear-gradient(to top, rgba(15,23,42,0.72) 0%, rgba(15,23,42,0.25) 40%, rgba(15,23,42,0) 65%); }
        .camp-region-label { position: absolute; left: 18px; right: 18px; bottom: 14px; }
        .camp-region-country { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: rgba(255,255,255,0.88); }
        .camp-region-name { font-family: var(--font-heading); font-size: 22px; font-weight: 800; color: #FFFFFF !important; margin: 2px 0 0; line-height: 1.15; }
        .camp-region-body { padding: 16px 18px 20px; display: flex; flex-direction: column; gap: 14px; flex: 1; }
        .camp-region-actions { margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
        .camp-region-btn { display: inline-flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 12px; background: #0EA5E9; color: #FFFFFF; font-size: 13px; font-weight: 700; text-decoration: none; }
        .camp-region-btn:hover { background: #0284C7; }
        .camp-region-link { font-size: 13px; font-weight: 700; color: #0284C7; text-decoration: none; }
        .camp-region-link:hover { text-decoration: underline; }
        .camp-region-link-muted { color: #64748B; font-weight: 600; }
        @media (max-width: 560px) { .camp-region-img { aspect-ratio: 16 / 9; } }
        .camp-more { margin-top: 28px; display: flex; align-items: center; justify-content: space-between; gap: 16px 24px; flex-wrap: wrap; padding: 20px 24px; border-radius: 18px; background: #F0FDF4; border: 1.5px solid #BBF7D0; }
        .camp-more-title { margin: 0 0 4px; font-family: var(--font-heading); font-size: 17px; font-weight: 800; color: #0F172A; }
        .camp-more-text { margin: 0; font-size: 14px; color: #475569; line-height: 1.6; max-width: 620px; }
        .camp-more-btn { display: inline-flex; align-items: center; gap: 6px; padding: 11px 18px; border-radius: 12px; background: #16A34A; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; white-space: nowrap; }
        .camp-more-btn:hover { background: #15803D; }
        @media (max-width: 560px) { .camp-more { padding: 18px; } .camp-more-btn { width: 100%; justify-content: center; } }
      `}</style>
    </section>
  );
}

// ── 4. Vor- und Nachteile ─────────────────────────────────────────────────
function ListCard({ title, items, image, fallback, good }) {
  const Icon = good ? Check : X;
  return (
    <article className="camp-card">
      <div className="camp-img" style={{ backgroundImage: bg(image, fallback) }} aria-hidden="true" />
      <div className="camp-body">
        <h3 className="camp-title" style={{ fontSize: '19px' }}>{title}</h3>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '10px' }}>
          {items.map(it => (
            <li key={it} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '14px', color: '#334155', lineHeight: 1.6 }}>
              <span style={{ flexShrink: 0, width: '22px', height: '22px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: good ? '#DCFCE7' : '#FEE2E2', marginTop: '1px' }}>
                <Icon size={13} strokeWidth={3} color={good ? '#16A34A' : '#DC2626'} />
              </span>
              {it}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function CampingProsCons() {
  return (
    <section style={SECTION('#F8FAFC')}>
      <div style={WRAP}>
        <SectionTitle label="Ehrlich gesagt" title="Vor- und Nachteile" titleHighlight="von Campingurlaub"
          subtitle="Camping ist nicht für jeden – aber für viele die schönste Art zu reisen." align="center" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '22px', maxWidth: '980px', margin: '0 auto' }}>
          <ListCard good title="Das spricht dafür" items={CAMPING_PROS} image="/images/camping/camping-vorteile.jpg" fallback="/images/alleinerziehende/camping.jpg" />
          <ListCard title="Das solltest du bedenken" items={CAMPING_CONS} image="/images/camping/camping-nachteile.jpg" fallback="/images/mietwagen/mietwagen-nachteile.jpg" />
        </div>
      </div>
    </section>
  );
}

// ── 5. Hinweise vor der Buchung ───────────────────────────────────────────
export function CampingHints() {
  return (
    <section style={SECTION('#FFFFFF')}>
      <div style={WRAP}>
        <SectionTitle label="Wichtige Hinweise" title="Das solltest du vor der" titleHighlight="Buchung wissen"
          subtitle="Sechs Dinge, die deinen Campingurlaub entspannter machen." align="center" />
        <div className="camp-grid">
          {CAMPING_HINTS.map(h => (
            <article key={h.id} className="camp-card">
              <div className="camp-img" style={{ backgroundImage: bg(h.image, h.fallback) }} aria-hidden="true" />
              <div className="camp-body">
                <h3 className="camp-title">{h.title}</h3>
                <p className="camp-text">{h.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 7. Camper mieten ──────────────────────────────────────────────────────
export function CampingCamper({ earning }) {
  const campers = activeCamperPartners(earning);
  if (!campers.length) return null;
  return (
    <section style={SECTION('#FFFFFF')}>
      <div style={WRAP}>
        <div className="camp-camper">
          <div className="camp-camper-img" style={{ backgroundImage: bg('/images/camping/art-wohnmobil.jpg', '/images/mietwagen/mietwagen-vorteile.jpg') }} aria-hidden="true" />
          <div className="camp-camper-body">
            <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: '#0284C7' }}>Kein eigenes Wohnmobil?</span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800, color: '#0F172A', margin: '8px 0 12px', lineHeight: 1.2 }}>
              Camper mieten statt kaufen
            </h2>
            <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.75, margin: '0 0 20px' }}>
              Ein gemieteter Camper ist der einfachste Einstieg: Bett, Küche und oft auch Bad sind schon an Bord. Du holst ihn ab, fährst los und entscheidest unterwegs, wo du bleibst.{' '}
              <Link href="/wohnmobil-mieten" style={{ color: '#0284C7', fontWeight: 700 }}>Alles zum Wohnmobil mieten</Link>
            </p>
            {campers.length > 1 ? (
              <div className="camp-camper-partners">
                {campers.map((c, i) => (
                  <a key={c.key} href={c.url} target="_blank" rel="sponsored noopener noreferrer" className="camp-camper-partner">
                    <span className="camp-camper-partner-name"><Caravan size={16} strokeWidth={2.2} aria-hidden="true" />{c.name}</span>
                    <span className="camp-camper-partner-text">{c.text}</span>
                    <span className={`camp-btn ${i === 0 ? 'camp-btn-primary' : 'camp-btn-dark'}`}>Camper ansehen</span>
                  </a>
                ))}
              </div>
            ) : (
              <a href={campers[0].url} target="_blank" rel="sponsored noopener noreferrer" className="camp-btn camp-btn-primary" style={{ alignSelf: 'flex-start' }}>
                <Caravan size={17} strokeWidth={2.2} /> Camper bei {campers[0].name} ansehen
              </a>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'center', marginTop: '16px' }}>
              <span style={{ fontSize: '12px', color: '#64748B' }}>Anzeige · Partner-Links</span>
              <Link href="/mietwagen" style={{ fontSize: '14px', fontWeight: 700, color: '#0284C7', textDecoration: 'none' }}>
                Lieber ein Mietwagen? →
              </Link>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .camp-camper { display: grid; grid-template-columns: 1fr 1fr; background: #F0F9FF; border: 1.5px solid #BAE6FD; border-radius: 24px; overflow: hidden; }
        .camp-camper-img { position: relative; min-height: 320px; background-size: cover; background-position: center; }
        .camp-camper-img::after { content: ''; position: absolute; top: 0; bottom: 0; right: -2px; width: 45%; background: linear-gradient(to right, rgba(240,249,255,0) 0%, #F0F9FF 100%); }
        .camp-camper-body { padding: clamp(28px, 4vw, 48px); display: flex; flex-direction: column; justify-content: center; min-width: 0; }
        .camp-camper-partners { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: 12px; }
        .camp-camper-partner { display: flex; flex-direction: column; gap: 8px; background: #FFFFFF; border: 1.5px solid #BAE6FD; border-radius: 16px; padding: 16px; text-decoration: none; min-width: 0; transition: border-color .15s, box-shadow .15s; }
        .camp-camper-partner:hover { border-color: #38BDF8; box-shadow: 0 8px 20px rgba(15,23,42,.07); }
        .camp-camper-partner-name { display: flex; align-items: center; gap: 8px; font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: #0F172A; }
        .camp-camper-partner-name svg { color: #0284C7; flex-shrink: 0; }
        .camp-camper-partner-text { font-size: 13.5px; line-height: 1.55; color: #475569; flex: 1; }
        .camp-camper-partner .camp-btn { padding: 11px 16px; font-size: 14px; margin-top: 4px; }
        .camp-btn-dark { background: #0F172A; color: #FFFFFF; }
        @media (max-width: 820px) {
          .camp-camper { grid-template-columns: 1fr; }
          .camp-camper-img { min-height: 0; aspect-ratio: 16 / 9; }
          .camp-camper-img::after { top: auto; left: 0; right: 0; bottom: -2px; width: auto; height: 45%; background: linear-gradient(to bottom, rgba(240,249,255,0) 0%, #F0F9FF 100%); }
          .camp-camper-body { padding-top: 4px; }
        }
      `}</style>
    </section>
  );
}

// ── 8. Passende Artikel ───────────────────────────────────────────────────
export function CampingArticles({ articles = [] }) {
  if (!articles.length) return null;
  return (
    <section style={SECTION('#F8FAFC')}>
      <div style={WRAP}>
        <SectionTitle label="Aus dem Reiseblog" title="Camping-Tipps" titleHighlight="zum Weiterlesen" align="center" />
        <div className="camp-grid">
          {articles.map(a => (
            <Link key={a.slug} href={`/reiseblog/${a.slug}`} className="camp-card" style={{ textDecoration: 'none' }}>
              <div className="camp-img hero-focus-bg" style={{ ...focusVars(a.coverImageUrl || a.heroImageUrl), backgroundImage: bg(a.coverImageUrl || a.heroImageUrl || '/images/alleinerziehende/camping.jpg') }} aria-hidden="true" />
              <div className="camp-body">
                <h3 className="camp-title">{a.title}</h3>
                {a.excerpt && <p className="camp-text" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.excerpt}</p>}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '12px', fontSize: '13px', fontWeight: 700, color: '#0284C7' }}>
                  Artikel lesen <ArrowRight size={13} strokeWidth={2.5} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
