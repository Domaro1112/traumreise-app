import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroBadge from '@/components/ui/HeroBadge';
import { listActiveLuggageProducts } from '@/repositories/luggage-products';
import { LUGGAGE_SECTIONS, LUGGAGE_TRIPS, AIRLINES, AIRLINES_CHECKED, LUGGAGE_FAQ } from '@/lib/luggage-config';
import { withOg } from '@/lib/seo/og';
import { SITE_URL } from '@/lib/site-config';

export const revalidate = 60;

export const metadata = withOg({
  title: 'Koffer & Gepäck: Handgepäck-Maße, Familien- und Kinderkoffer | ApeAround',
  description: 'Welcher Koffer passt zu deiner Reise? Handgepäck-Maße von Ryanair, Eurowings, Lufthansa, Condor und easyJet, Koffer für Familien und Kinder und praktisches Zubehör.',
  alternates: { canonical: '/koffer-gepaeck' },
}, 'koffer-gepaeck');

const HEAD = 'var(--font-heading, "Poppins", system-ui, sans-serif)';
const goAmazon = url => `/go/amazon?url=${encodeURIComponent(url)}`;

function Suitcase({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="7" width="14" height="13" rx="2" /><path d="M9 7V4h6v3M9 20v1M15 20v1M12 7v13" />
    </svg>
  );
}

function ProductCard({ p }) {
  return (
    <article className="kg-card">
      <div className="kg-card-img">
        {p.image_url
          ? <img src={p.image_url} alt={p.name} loading="lazy" />
          : <span className="kg-card-ph"><Suitcase size={46} /></span>}
        {p.badge && <span className="kg-card-badge">{p.badge}</span>}
        {p.image_url && p.image_is_example !== false && <span className="kg-card-example">Beispielbild</span>}
      </div>
      <div className="kg-card-body">
        <h3>{p.name}</h3>
        {p.description && <p>{p.description}</p>}
        {p.facts?.length > 0 && (
          <div className="kg-facts">{p.facts.map(f => <span key={f}>{f}</span>)}</div>
        )}
        <div className="kg-card-cta">
          <a href={goAmazon(p.amazon_url)} target="_blank" rel="sponsored nofollow noopener" className="kg-btn kg-btn-primary">Bei Amazon ansehen*</a>
          <span>* Partnerlink · Preis auf Amazon prüfen</span>
        </div>
      </div>
    </article>
  );
}

export default async function KofferGepaeckPage() {
  let products = [];
  try { products = await listActiveLuggageProducts(); } catch { /* Tabelle noch nicht angelegt */ }
  const bySection = Object.fromEntries(LUGGAGE_SECTIONS.map(s => [s.id, products.filter(p => p.section === s.id)]));
  const sectionsWithProducts = LUGGAGE_SECTIONS.filter(s => bySection[s.id].length);

  const faqLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: LUGGAGE_FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const pageLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Koffer & Gepäck', url: `${SITE_URL}/koffer-gepaeck`, inLanguage: 'de-DE' };

  return (
    <>
      <Header />
      <main className="kg" style={{ paddingTop: '72px' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }} />

        {/* ── Kopfbereich ─────────────────────────────────────────── */}
        <section className="kg-hero hero-fade">
          <div className="kg-wrap kg-hero-grid hero-fade-top">
            <div>
              <span className="kg-pill">Koffer &amp; Gepäck</span>
              <h1>Der richtige Koffer <span>für jede Reise</span></h1>
              <p className="kg-lead">Handgepäck-Maße der Fluglinien, Koffer für Familien und Kinder und das Zubehör, das wirklich hilft. Ehrliche Kaufberatung statt endloser Bestenlisten.</p>
              <div className="kg-hero-btns">
                <a href="#finder" className="kg-btn kg-btn-primary">Passenden Koffer finden</a>
                <a href="#handgepaeck-check" className="kg-btn kg-btn-ghost">Handgepäck-Check</a>
              </div>
            </div>
            <div className="kg-hero-image">
              <div className="kg-hero-circle">
                <img src="/images/koffer/koffer-hero.jpg" alt="Koffer und Reisetasche mit ApeAround-Aufklebern vor einer Bucht" width={900} height={900} fetchPriority="high" />
              </div>
              <div className="hero-badges">
                <HeroBadge icon="star" title="55 × 40 × 23 cm" text="Häufigstes Kabinenmaß" className="kg-badge-1" />
                <HeroBadge icon="heart" title="Ehrliche Auswahl" text="Kaufberatung, kein Test" className="kg-badge-2 hero-badge-delay" />
              </div>
            </div>
          </div>
        </section>

        {/* ── Schnell-Check ───────────────────────────────────────── */}
        <section id="finder" className="kg-wrap kg-sec">
          <p className="kg-eyebrow kg-center">Schnell-Check</p>
          <h2 className="kg-h2 kg-center">Welcher Koffer passt zu deiner Reise?</h2>
          <div className="kg-trips">
            {LUGGAGE_TRIPS.map(t => (
              <a key={t.title} href={bySection[t.section]?.length ? `#${t.section}` : '#handgepaeck-check'} className="kg-trip">
                <span className="kg-trip-tag">{t.tag}</span>
                <span className="kg-trip-title">{t.title}</span>
                <span className="kg-trip-text">{t.text}</span>
                <span className="kg-trip-size">{t.size}</span>
              </a>
            ))}
          </div>
        </section>

        {/* ── Handgepäck-Check ────────────────────────────────────── */}
        <section id="handgepaeck-check" className="kg-wrap kg-sec">
          <div className="kg-check">
            <div>
              <p className="kg-eyebrow">Handgepäck-Check</p>
              <h2 className="kg-h2">Passt dein Koffer ins Flugzeug?</h2>
              <p className="kg-text">Jede Fluglinie hat eigene Maße, und oft entscheidet der Tarif, ob der Kabinenkoffer dabei ist. Die Maße gelten inklusive Rollen und Griffen.</p>
              <p className="kg-small">Stand: {AIRLINES_CHECKED} · Angaben ohne Gewähr. Bitte vor dem Flug bei deiner Fluglinie prüfen.</p>
            </div>
            <div className="kg-table-box">
              <table className="kg-table">
                <thead>
                  <tr><th>Fluglinie</th><th>Kleine Tasche</th><th>Kabinenkoffer</th><th>Gewicht</th></tr>
                </thead>
                <tbody>
                  {AIRLINES.map(a => (
                    <tr key={a.name}>
                      <td data-label="Fluglinie"><strong>{a.name}</strong><span className="kg-note">{a.note}</span></td>
                      <td data-label="Kleine Tasche">{a.small}</td>
                      <td data-label="Kabinenkoffer">{a.cabin}</td>
                      <td data-label="Max.">{a.weight}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── Produkte nach Bereich ───────────────────────────────── */}
        {sectionsWithProducts.length > 0 && (
          <section className="kg-wrap kg-sec" aria-label="Unsere Auswahl">
            <div className="kg-sel-head">
              <div>
                <p className="kg-eyebrow">Unsere Auswahl</p>
                <h2 className="kg-h2" style={{ margin: 0 }}>Koffer, die zu ApeAround-Reisen passen</h2>
              </div>
              <span className="kg-ad">Anzeige · enthält Partnerlinks</span>
            </div>
            {sectionsWithProducts.length > 1 && (
              <nav className="kg-jump" aria-label="Bereiche">
                {sectionsWithProducts.map(s => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
              </nav>
            )}
            {sectionsWithProducts.map(s => (
              <div key={s.id} id={s.id} className="kg-group">
                <h3 className="kg-h3">{s.title}</h3>
                <p className="kg-text" style={{ margin: '0 0 18px' }}>{s.text}</p>
                <div className="kg-grid">{bySection[s.id].map(p => <ProductCard key={p.id} p={p} />)}</div>
              </div>
            ))}
          </section>
        )}

        {/* ── Hartschale oder Weichgepäck ─────────────────────────── */}
        <section className="kg-band">
          <div className="kg-wrap kg-sec">
            <h2 className="kg-h2 kg-center">Hartschale oder Weichgepäck?</h2>
            <div className="kg-two">
              <div className="kg-box">
                <h3>Hartschale</h3>
                <ul>
                  <li>Schützt Zerbrechliches und hält Regen ab</li>
                  <li>Leicht abwischbar, gut für Flugreisen</li>
                  <li>Kein Extraplatz, wenn er voll ist</li>
                </ul>
              </div>
              <div className="kg-box">
                <h3>Weichgepäck</h3>
                <ul>
                  <li>Außentaschen für Schnellzugriff</li>
                  <li>Oft erweiterbar, ideal für Roadtrip und Camping</li>
                  <li>Passt sich im Kofferraum besser an</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── Häufige Fragen ──────────────────────────────────────── */}
        <section className="kg-wrap kg-sec">
          <h2 className="kg-h2 kg-center">Häufige Fragen</h2>
          <div className="kg-faq">
            {LUGGAGE_FAQ.map(f => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── Packliste + Hinweis ─────────────────────────────────── */}
        <section className="kg-wrap kg-sec kg-end">
          <div className="kg-pack">
            <h3>Koffer gefunden? Jetzt richtig packen.</h3>
            <p>Unsere Packlisten zum Abhaken – einfach ausdrucken oder als PDF aufs Handy. Nach dem Reisefinder bekommst du außerdem eine Packliste passend zu deinem Reiseziel.</p>
            <div className="kg-hero-btns">
              <a href="/downloads/apearound-urlaubs-packliste.pdf" className="kg-btn kg-btn-primary" target="_blank" rel="noopener">Urlaubs-Packliste (PDF)</a>
              <a href="/downloads/apearound-camping-packliste.pdf" className="kg-btn kg-btn-ghost" target="_blank" rel="noopener">Camping-Packliste (PDF)</a>
            </div>
            <a href="/" style={{ color: '#7DD3FC', fontSize: '14px', fontWeight: 600, textDecoration: 'none', marginTop: '4px' }}>Persönliche Packliste mit dem Reisefinder →</a>
          </div>
          <div className="kg-disclaimer">
            <strong>Hinweis zu Partnerlinks</strong>
            <p>* Mit Sternchen markierte Links sind Partnerlinks. Als Amazon-Partner verdiene ich an qualifizierten Verkäufen. Für dich ändert sich der Preis nicht. Unsere Auswahl ist eine Kaufberatung, kein Produkttest. Preise und Verfügbarkeit können sich jederzeit ändern. <a href="/affiliate-hinweis">Mehr zum Affiliate-Hinweis</a></p>
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .kg { background: #F8FAFC; color: #0F172A; }
        .kg-wrap { max-width: 1200px; margin: 0 auto; padding-left: clamp(16px, 4vw, 32px); padding-right: clamp(16px, 4vw, 32px); }
        .kg-sec { padding-top: clamp(44px, 6vw, 72px); padding-bottom: clamp(12px, 2vw, 24px); }
        .kg-end { padding-bottom: clamp(48px, 7vw, 80px); display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 20px; }
        .kg-center { text-align: center; }
        .kg-eyebrow { margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #0284C7; font-family: ${HEAD}; }
        .kg-h2 { margin: 0 0 28px; font-family: ${HEAD}; font-size: clamp(24px, 3.4vw, 34px); font-weight: 800; letter-spacing: -0.02em; line-height: 1.2; }
        .kg-h3 { color: #0F172A; margin: 0 0 6px; font-family: ${HEAD}; font-size: clamp(19px, 2.4vw, 22px); font-weight: 800; }
        .kg-text { margin: 0 0 16px; font-size: 15px; color: #475569; line-height: 1.65; }
        .kg-small { margin: 0; font-size: 12.5px; color: #64748B; line-height: 1.55; }
        .kg-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 24px; border-radius: 14px; font-weight: 700; font-size: 15px; text-decoration: none; font-family: ${HEAD}; transition: transform .15s ease, box-shadow .15s ease; }
        .kg-btn:hover { transform: translateY(-1px); }
        .kg-btn-primary { background: linear-gradient(135deg, #0EA5E9, #06B6D4); color: #FFFFFF; box-shadow: 0 6px 20px rgba(14,165,233,0.30); }
        .kg-btn-ghost { border: 1.5px solid rgba(148,163,184,0.45); color: inherit; }

        .kg-hero { background: linear-gradient(135deg, #0C1A2E 0%, #0D2744 55%, #0B3354 100%); color: #FFFFFF; overflow: hidden; }
        .kg-hero-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 48px; align-items: center; padding-top: clamp(56px, 8vw, 96px); padding-bottom: clamp(56px, 8vw, 96px); }
        .kg-pill { display: inline-block; padding: 6px 14px; border-radius: 999px; background: rgba(14,165,233,0.15); border: 1px solid rgba(56,189,248,0.35); color: #38BDF8; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; font-family: ${HEAD}; }
        .kg-hero h1 { color: #FFFFFF; margin: 20px 0 16px; font-family: ${HEAD}; font-size: clamp(32px, 5vw, 52px); line-height: 1.1; font-weight: 900; letter-spacing: -0.03em; }
        .kg-hero h1 span { color: #38BDF8; }
        .kg-lead { margin: 0 0 30px; font-size: clamp(16px, 1.8vw, 18px); line-height: 1.65; color: #CBD5E1; max-width: 540px; }
        .kg-hero-btns { display: flex; gap: 12px; flex-wrap: wrap; }
        .kg-hero .kg-btn-ghost { color: #E2E8F0; border-color: rgba(255,255,255,0.22); background: rgba(255,255,255,0.06); }
        .kg-hero-image { position: relative; justify-self: center; width: 100%; max-width: 380px; }
        .kg-hero-circle { width: 100%; aspect-ratio: 1 / 1; border-radius: 50%; overflow: hidden; border: 4px solid rgba(56,189,248,0.25); box-shadow: 0 24px 80px rgba(14,165,233,0.28), 0 0 0 12px rgba(14,165,233,0.06); background: #0D2744; }
        .kg-hero-circle img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .kg-badge-1 { left: -34px; bottom: 8%; }
        .kg-badge-2 { right: -28px; top: 6%; }

        .kg-trips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .kg-trip { display: flex; flex-direction: column; gap: 6px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 20px; padding: 22px; text-decoration: none; color: #0F172A; transition: border-color .15s, box-shadow .15s, transform .15s; }
        .kg-trip:hover { border-color: #7DD3FC; box-shadow: 0 8px 24px rgba(14,165,233,0.12); transform: translateY(-2px); }
        .kg-trip-tag { font-size: 13px; font-weight: 700; color: #0284C7; }
        .kg-trip-title { font-family: ${HEAD}; font-size: 18px; font-weight: 700; line-height: 1.3; }
        .kg-trip-text { font-size: 14px; color: #475569; line-height: 1.55; flex-grow: 1; }
        .kg-trip-size { align-self: flex-start; margin-top: 6px; padding: 6px 12px; border-radius: 999px; background: #F0F9FF; color: #0369A1; font-size: 13px; font-weight: 700; }

        .kg-check { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 24px; padding: clamp(22px, 3.5vw, 36px); display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.5fr); gap: 32px; align-items: start; }
        .kg-check .kg-h2 { margin-bottom: 12px; }
        .kg-table-box { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .kg-table { width: 100%; border-collapse: collapse; font-size: 14px; min-width: 520px; }
        .kg-table th { text-align: left; padding: 10px 12px; border-bottom: 1.5px solid #E2E8F0; color: #64748B; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; white-space: nowrap; }
        .kg-table td { padding: 13px 12px; border-bottom: 1px solid #F1F5F9; color: #334155; vertical-align: top; white-space: nowrap; }
        .kg-table td:first-child { white-space: normal; }
        .kg-table strong { display: block; color: #0F172A; }
        .kg-note { display: block; font-size: 12px; color: #64748B; margin-top: 2px; }

        .kg-sel-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
        .kg-ad { font-size: 12px; color: #475569; background: #E2E8F0; padding: 6px 12px; border-radius: 8px; }
        .kg-jump { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 8px; }
        .kg-jump a { padding: 9px 14px; border-radius: 999px; background: #FFFFFF; border: 1.5px solid #E2E8F0; color: #0F172A; font-size: 13.5px; font-weight: 600; text-decoration: none; min-height: 40px; display: inline-flex; align-items: center; }
        .kg-jump a:hover { border-color: #7DD3FC; color: #0369A1; }
        .kg-group { padding-top: 28px; scroll-margin-top: 90px; }
        .kg-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        .kg-card { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 22px; overflow: hidden; display: flex; flex-direction: column; }
        .kg-card-img { position: relative; aspect-ratio: 4 / 3; background: #FFFFFF; display: flex; align-items: center; justify-content: center; border-bottom: 1px solid #F1F5F9; }
        .kg-card-img img { width: 100%; height: 100%; object-fit: contain; padding: 14px; box-sizing: border-box; }
        .kg-card-ph { color: #94A3B8; }
        .kg-card-example { position: absolute; right: 22px; bottom: 22px; padding: 4px 9px; border-radius: 999px; background: rgba(15,23,42,0.62); color: #FFFFFF; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; pointer-events: none; -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
        .kg-card-badge { position: absolute; top: 14px; left: 14px; padding: 5px 11px; border-radius: 999px; background: #0F172A; color: #FFFFFF; font-size: 12px; font-weight: 700; }
        .kg-card-body { padding: 20px; display: flex; flex-direction: column; gap: 10px; flex-grow: 1; }
        .kg-card-body h3 { margin: 0; font-family: ${HEAD}; font-size: 17px; font-weight: 700; line-height: 1.35; }
        .kg-card-body p { margin: 0; font-size: 14px; color: #475569; line-height: 1.55; }
        .kg-facts { display: flex; flex-wrap: wrap; gap: 6px; }
        .kg-facts span { padding: 5px 10px; border-radius: 8px; background: #F0F9FF; color: #0369A1; font-size: 12px; font-weight: 600; line-height: 1.35; max-width: 100%; overflow-wrap: anywhere; }
        .kg-card-cta { margin-top: auto; padding-top: 6px; display: flex; flex-direction: column; gap: 8px; }
        .kg-card-cta .kg-btn { width: 100%; font-size: 14px; }
        .kg-card-cta span { font-size: 12px; color: #64748B; text-align: center; }

        .kg-band { background: #FFFFFF; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0; margin-top: clamp(44px, 6vw, 72px); }
        .kg-band .kg-sec { padding-bottom: clamp(44px, 6vw, 64px); }
        .kg-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
        .kg-box { border: 1.5px solid #E2E8F0; border-radius: 20px; padding: 26px; background: #F8FAFC; }
        .kg-box h3 { margin: 0 0 10px; font-family: ${HEAD}; font-size: 19px; font-weight: 700; color: #0F172A; }
        .kg-box ul { margin: 0; padding-left: 20px; color: #334155; line-height: 1.9; font-size: 15px; }

        .kg-faq { max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
        .kg-faq details { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 16px; padding: 0 20px; }
        .kg-faq summary { cursor: pointer; list-style: none; padding: 18px 0; font-weight: 700; font-size: 15.5px; display: flex; justify-content: space-between; gap: 12px; }
        .kg-faq summary::-webkit-details-marker { display: none; }
        .kg-faq summary::after { content: '+'; color: #0EA5E9; font-size: 20px; line-height: 1; }
        .kg-faq details[open] summary::after { content: '–'; }
        .kg-faq p { margin: 0 0 18px; color: #475569; line-height: 1.7; font-size: 15px; }

        .kg-pack { background: #0C1A2E; color: #FFFFFF; border-radius: 24px; padding: clamp(24px, 3.5vw, 32px); display: flex; flex-direction: column; gap: 12px; }
        .kg-pack h3 { color: #FFFFFF; margin: 0; font-family: ${HEAD}; font-size: 22px; font-weight: 800; line-height: 1.25; }
        .kg-pack p { margin: 0 0 6px; color: #CBD5E1; font-size: 15px; line-height: 1.6; }
        .kg-pack .kg-btn-ghost { color: #E2E8F0; border-color: rgba(255,255,255,0.22); }
        .kg-disclaimer { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 24px; padding: 26px; font-size: 13.5px; color: #475569; line-height: 1.65; }
        .kg-disclaimer strong { color: #0F172A; display: block; margin-bottom: 6px; }
        .kg-disclaimer p { margin: 0; }

        @media (max-width: 980px) {
          .kg-trips { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .kg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .kg-check { grid-template-columns: 1fr; gap: 18px; }
        }
        @media (max-width: 900px) {
          .kg-hero-grid { grid-template-columns: 1fr; gap: 36px; }
          .kg-hero-image { max-width: 380px; }
          .kg-hero-circle { max-width: 290px; margin: 0 auto; }
          .kg-end { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .kg-hero-btns .kg-btn { width: 100%; }
          .kg-grid, .kg-two { grid-template-columns: 1fr; }
          .kg-trip { padding: 16px; }
          .kg-trip-title { font-size: 15.5px; }
          .kg-trip-text { display: none; }
          .kg-trip-size { font-size: 12px; }
          /* Tabelle als Karten: jede Fluglinie ein Block, nichts zum Querscrollen */
          .kg-table { min-width: 0; }
          .kg-table thead { display: none; }
          .kg-table tr { display: grid; grid-template-columns: max-content max-content 1fr; gap: 4px 16px; padding: 14px 0; border-bottom: 1px solid #F1F5F9; }
          .kg-table td { padding: 0; border: none; white-space: nowrap; font-size: 13px; }
          .kg-table td:first-child { grid-column: 1 / -1; margin-bottom: 6px; }
          .kg-table td:not(:first-child)::before { content: attr(data-label); display: block; font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 2px; }
        }
        @media (max-width: 400px) {
          .kg-hero-circle { max-width: 250px; }
        }
      `}</style>
    </>
  );
}
