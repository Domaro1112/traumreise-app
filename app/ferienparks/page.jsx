import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroBadge from '@/components/ui/HeroBadge';
import FerienparkExplorer from '@/components/ferienparks/FerienparkExplorer';
import PriceCheck from '@/components/ferienparks/PriceCheck';
import { listActiveHolidayParks, isMissingParksTable } from '@/repositories/holiday-parks';
import {
  SEED_PARKS, PARK_COUNTRIES, PARK_PROVIDERS, SEASON_MONTHS, PARK_COMPARE_TYPES, PARK_FAQ, countryLabel,
} from '@/lib/ferienparks-config';
import { MAP_COUNTRIES, projectPoint, mapViewFor } from '@/lib/ferienparks-map';
import { withOg } from '@/lib/seo/og';
import { SITE_URL } from '@/lib/site-config';
import FewoDirektCard from '@/components/partner/FewoDirektCard';
import { getActiveProviderId } from '@/repositories/affiliate-settings';
import { fewoDirektUrl } from '@/lib/traumreise/fewo-direkt';

export const revalidate = 60;

export const metadata = withOg({
  title: 'Ferienparks in Deutschland, Holland & Belgien: Park-Finder mit Karte | ApeAround',
  description: 'Finde den Ferienpark, der zu euch passt: Center Parcs, Landal, Roompot und Sunparks auf einer Karte, mit Fahrzeit ab deiner Stadt, Filtern nach Badeparadies, Meer, See oder Hund und Vergleich bis zu drei Parks.',
  alternates: { canonical: '/ferienparks' },
}, 'ferienpark-finder');

const HEAD = 'var(--font-heading, "Poppins", system-ui, sans-serif)';
// Länder mit Parks werden auf der Karte hervorgehoben
const mainCodes = parks => new Set(['DE', 'NL', 'BE', ...parks.map(p => p.country)]);

async function loadParks() {
  try {
    return { parks: await listActiveHolidayParks(), fallback: false };
  } catch (err) {
    // Tabelle noch nicht angelegt → Startdaten zeigen; andere Fehler ebenfalls nicht die Seite blockieren lassen
    return { parks: SEED_PARKS, fallback: isMissingParksTable(err) };
  }
}

function MapBase({ main }) {
  return (
    <g>
      {MAP_COUNTRIES.map(c => (
        <path key={c.code} d={c.d} fill={main.has(c.code) ? '#FFFFFF' : '#EEF2F7'} stroke={main.has(c.code) ? '#93C5FD' : '#CBD5E1'} strokeWidth={main.has(c.code) ? 1.2 : 0.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
}

const SEASON_TEXT = {
  ruhig:  { label: 'Ruhig & oft günstig', color: '#16A34A' },
  mittel: { label: 'Gemischt',            color: '#F59E0B' },
  voll:   { label: 'Ferienzeit: voll & teurer', color: '#F43F5E' },
};

export default async function FerienparksPage() {
  const { parks } = await loadParks();
  const MAIN = mainCodes(parks);
  // Anbieter mit Parks auf der Seite, z. B. „Center Parcs, Landal und Eurocamp“ („Andere Anbieter“ nicht nennen)
  const names = [...new Set(parks.map(p => p.provider))].filter(id => id !== 'check24')
    .map(id => PARK_PROVIDERS.find(x => x.id === id)?.name.replace(' GreenParks', '')).filter(Boolean);
  const providerNames = names.length > 1 ? `${names.slice(0, -1).join(', ')} und ${names[names.length - 1]}` : names[0] ?? '';
  const heroView = mapViewFor(parks);
  const providerCounts = PARK_PROVIDERS.map(p => ({ ...p, count: parks.filter(x => x.provider === p.id).length })).filter(p => p.count > 0);
  const countryCount = new Set(parks.map(p => p.country)).size;
  const fewoPid = await getActiveProviderId('fewodirekt');
  const fewoUrl = fewoPid ? fewoDirektUrl(fewoPid) : null;
  const withPool = parks.filter(p => p.features?.includes('badeparadies') || p.features?.includes('hallenbad')).length;
  const atWater = parks.filter(p => p.features?.includes('meer') || p.features?.includes('see')).length;

  const faqLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: PARK_FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const listLd = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Ferienparks in Deutschland, den Niederlanden und Belgien',
    numberOfItems: parks.length,
    itemListElement: parks.map((p, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: {
        '@type': 'Resort', name: p.name, description: p.summary ?? undefined,
        address: { '@type': 'PostalAddress', addressLocality: p.place ?? undefined, addressRegion: p.region ?? undefined, addressCountry: p.country },
        geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng },
      },
    })),
  };
  const pageLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Ferienparks: Park-Finder mit Karte', url: `${SITE_URL}/ferienparks`, inLanguage: 'de-DE' };

  return (
    <>
      <Header />
      <main className="fp" style={{ paddingTop: '72px' }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }} />

        {/* ── Kopfbereich ─────────────────────────────────────────── */}
        <section className="fp-hero hero-fade">
          <div className="fp-hero-bg" aria-hidden="true" />
          <div className="fp-hero-glow" aria-hidden="true" />
          <div className="fp-wrap fp-hero-grid hero-fade-top">
            <div className="fp-hero-copy">
              <span className="fp-pill">Ferienparks · Park-Finder</span>
              <h1>Der Ferienpark, <span>der zu euch passt</span></h1>
              <p className="fp-lead">{providerNames || 'Center Parcs, Landal, Roompot und Sunparks'} auf einer Karte. Sag uns, wer mitfährt und was euch wichtig ist – wir zeigen passende Parks mit Fahrzeit ab deiner Stadt.</p>
              <div className="fp-hero-btns">
                <a href="#finder" className="fp-btn fp-btn-primary fp-btn-lg">Park-Finder starten</a>
                <a href="#parks" className="fp-btn fp-btn-glass fp-btn-lg">Alle Parks auf der Karte</a>
              </div>
              <dl className="fp-stats">
                <div><dt>Parks</dt><dd>{parks.length}</dd></div>
                <div><dt>Länder</dt><dd>{countryCount}</dd></div>
                <div><dt>mit Schwimmbad</dt><dd>{withPool}</dd></div>
                <div><dt>am Wasser</dt><dd>{atWater}</dd></div>
              </dl>
            </div>

            <div className="fp-hero-visual" aria-hidden="true">
              <div className="fp-hero-map">
                <svg viewBox={heroView.viewBox} preserveAspectRatio="xMidYMid slice">
                  <rect x={heroView.x} y={heroView.y} width={heroView.w} height={heroView.h} fill="#0B2540" />
                  {MAP_COUNTRIES.map(c => (
                    <path key={c.code} d={c.d} fill={MAIN.has(c.code) ? '#12406A' : '#0E2F50'} stroke={MAIN.has(c.code) ? '#38BDF8' : '#1E4A72'} strokeWidth={MAIN.has(c.code) ? 1.3 : 0.8} strokeOpacity={MAIN.has(c.code) ? 0.55 : 1} vectorEffect="non-scaling-stroke" />
                  ))}
                  {parks.map((p, i) => {
                    const pt = projectPoint(p.lat, p.lng);
                    const color = PARK_PROVIDERS.find(x => x.id === p.provider)?.color ?? '#F97316';
                    return (
                      <g key={p.slug} transform={`translate(${pt.x} ${pt.y}) scale(${heroView.k})`}>
                        <circle r="11" fill={color} className="fp-hero-pulse" style={{ animationDelay: `${(i % 7) * 0.45}s` }} />
                        <circle r="5" fill={color} stroke="#FFFFFF" strokeWidth="2" />
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="fp-hero-circle">
                <img src="/images/ferienparks/ferienparks-hero.jpg" alt="" width={720} height={720} fetchPriority="high" />
              </div>
              <div className="hero-badges">
                <HeroBadge icon="star" title="Fahrzeit ab deiner Stadt" text="Grobe Schätzung, sofort" className="fp-badge-1" />
                <HeroBadge icon="heart" title="Merken & vergleichen" text="Bis zu 3 Parks nebeneinander" className="fp-badge-2 hero-badge-delay" />
              </div>
            </div>
          </div>
        </section>

        <div className="fp-trust fp-wrap" role="list">
          <span role="listitem">✓ Unabhängige Auswahl</span>
          <span role="listitem">✓ Ausstattung geprüft (Stand Nov. 2026)</span>
          <span role="listitem">✓ Ohne Anmeldung, nichts wird gespeichert</span>
          <span role="listitem">✓ Für Familien, Paare und Alleinerziehende</span>
        </div>

        <FerienparkExplorer parks={parks} mapBase={<MapBase main={MAIN} />} />

        {/* ── Reisezeit ─────────────────────────────────────────── */}
        <section className="fp-wrap fp-sec" id="reisezeit">
          <p className="fp-eyebrow fp-center">Reisezeit</p>
          <h2 className="fp-h2 fp-center">Wann ist es im Ferienpark ruhig und günstig?</h2>
          <p className="fp-text fp-center fp-narrow">Faustregel für Parks in Deutschland, Holland und Belgien: In den Schulferien ist es voll und deutlich teurer. Wer flexibel ist, spart außerhalb der Ferien – und unter der Woche (Montag bis Freitag) oft noch einmal.</p>
          <ol className="fp-season" aria-label="Monate im Überblick">
            {SEASON_MONTHS.map(s => (
              <li key={s.m} className={`fp-season-m is-${s.level}`} title={SEASON_TEXT[s.level].label}>
                <span className="fp-season-bar" style={{ '--h': s.level === 'voll' ? '100%' : s.level === 'mittel' ? '62%' : '32%' }} />
                <strong>{s.m}</strong>
              </li>
            ))}
          </ol>
          <div className="fp-season-legend">
            {Object.entries(SEASON_TEXT).map(([k, v]) => <span key={k}><i style={{ background: v.color }} />{v.label}</span>)}
          </div>
          <p className="fp-small fp-center">Ferientermine unterscheiden sich je Bundesland und Land – prüfe den genauen Preis immer für dein Wunschdatum.</p>
        </section>

        {/* ── Vor dem Buchen ────────────────────────────────────── */}
        <section className="fp-wrap fp-sec fp-two">
          <div className="fp-panel">
            <p className="fp-eyebrow">Preis-Check</p>
            <h2 className="fp-h2">Bevor du buchst: Was steckt im Preis?</h2>
            <p className="fp-text">Was inklusive ist, ist von Park zu Park verschieden. Hak ab, was du beim Anbieter geprüft hast – so gibt es vor Ort keine Überraschung.</p>
            <PriceCheck />
          </div>
          <div className="fp-panel fp-panel-soft">
            <p className="fp-eyebrow">Ehrlich verglichen</p>
            <h2 className="fp-h2">Ferienpark, Ferienhaus oder Hotel?</h2>
            <div className="fp-types">
              {PARK_COMPARE_TYPES.map((t, i) => (
                <div key={t.label} className={`fp-type${i === 0 ? ' is-main' : ''}`}>
                  <h3>{t.label}</h3>
                  <ul className="fp-type-pros">{t.pros.map(x => <li key={x}>{x}</li>)}</ul>
                  <ul className="fp-type-cons">{t.cons.map(x => <li key={x}>{x}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FeWo-direkt (CJ): nur mit aktiver PID im Admin ─────── */}
        {fewoUrl && (
          <section className="fp-wrap" style={{ marginTop: 'clamp(28px, 4vw, 44px)', marginBottom: 'clamp(12px, 2vw, 20px)' }}>
            <FewoDirektCard
              variant="banner"
              url={fewoUrl}
              title="Lieber ein eigenes Ferienhaus?"
              text="Kein Park, sondern ein Haus nur für euch: mit Garten, eigener Küche und Platz für die ganze Familie. Ferienhäuser und -wohnungen findest du bei FeWo-direkt."
            />
          </section>
        )}

        {/* ── Anbieter ──────────────────────────────────────────── */}
        <section className="fp-wrap fp-sec" id="anbieter">
          <p className="fp-eyebrow fp-center">Anbieter</p>
          <h2 className="fp-h2 fp-center">Die großen Ferienpark-Anbieter im Überblick</h2>
          <div className="fp-provs">
            {providerCounts.map(p => (
              <div key={p.id} className="fp-prov" style={{ '--c': p.color }}>
                <span className="fp-prov-dot" aria-hidden="true" />
                <h3>{p.name}</h3>
                <p>{p.count} {p.count === 1 ? 'Park' : 'Parks'} in {[...new Set(parks.filter(x => x.provider === p.id).map(x => countryLabel(x.country)))].join(', ')}</p>
                {p.guide && <a href={p.guide} className="fp-link">Ratgeber lesen →</a>}
              </div>
            ))}
          </div>
        </section>

        {/* ── Weiterführend ─────────────────────────────────────── */}
        <section className="fp-wrap fp-sec fp-more">
          <a href="/urlaub-fuer-alleinerziehende/ferienparks-vergleich" className="fp-more-card fp-more-a">
            <span className="fp-eyebrow">Allein mit Kind</span>
            <strong>Ferienparks für Alleinerziehende im Vergleich</strong>
            <span>Welcher Anbieter passt, wenn du allein mit deinem Kind verreist? Vor- und Nachteile, ehrlich erklärt.</span>
            <em>Zum Vergleich →</em>
          </a>
          <a href="/koffer-gepaeck" className="fp-more-card fp-more-b">
            <span className="fp-eyebrow">Packen</span>
            <strong>Urlaubs-Packliste und Koffer-Tipps</strong>
            <span>Die kostenlose Packliste zum Abhaken und Koffer, die zu Familienurlaub und Kurztrip passen.</span>
            <em>Zur Packliste →</em>
          </a>
          <a href="/finder" className="fp-more-card fp-more-c">
            <span className="fp-eyebrow">Lieber ganz woanders hin?</span>
            <strong>Der ApeAround Reisefinder</strong>
            <span>Ein paar Fragen beantworten und Reiseziele finden, die wirklich zu dir passen.</span>
            <em>Reisefinder starten →</em>
          </a>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────── */}
        <section className="fp-wrap fp-sec" id="faq">
          <p className="fp-eyebrow fp-center">Häufige Fragen</p>
          <h2 className="fp-h2 fp-center">Gut zu wissen</h2>
          <div className="fp-faq">
            {PARK_FAQ.map(f => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <p className="fp-disclaimer">Hinweis: Links zu den Anbietern können Partnerlinks sein. Wenn du darüber buchst, erhalten wir eventuell eine Provision – für dich ändert sich am Preis nichts. Angaben zu Lage und Ausstattung sind sorgfältig recherchiert (Stand November 2026), aber ohne Gewähr. Preise, Verfügbarkeit und Haustier-Regeln bitte immer direkt beim Anbieter prüfen.</p>
        </section>
      </main>
      <Footer />

      <style>{`
        .fp { background: #F8FAFC; color: #0F172A; }
        .fp-wrap { width: 100%; max-width: 1200px; margin: 0 auto; padding-left: clamp(16px, 4vw, 32px); padding-right: clamp(16px, 4vw, 32px); box-sizing: border-box; }
        .fp-sec { padding-top: clamp(44px, 7vw, 80px); padding-bottom: 8px; }
        .fp-eyebrow { margin: 0 0 8px; font-family: ${HEAD}; font-size: 12px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #0284C7; }
        .fp-h2 { margin: 0 0 12px; font-family: ${HEAD}; font-size: clamp(24px, 3.4vw, 36px); line-height: 1.15; font-weight: 800; letter-spacing: -0.025em; color: #0F172A; }
        .fp-text { margin: 0 0 18px; font-size: 16px; line-height: 1.65; color: #475569; }
        .fp-small { margin: 8px 0 0; font-size: 13px; line-height: 1.5; color: #64748B; }
        .fp-center { text-align: center; }
        .fp-narrow { max-width: 720px; margin-left: auto; margin-right: auto; }
        .fp-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

        .fp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; padding: 0 20px; border-radius: 14px; font-family: ${HEAD}; font-size: 14.5px; font-weight: 700; text-decoration: none; cursor: pointer; border: 1.5px solid transparent; transition: transform .15s ease, box-shadow .15s ease, background .15s ease; -webkit-tap-highlight-color: transparent; }
        .fp-btn:active { transform: scale(0.98); }
        .fp-btn-primary { background: linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%); color: #FFFFFF; box-shadow: 0 10px 24px rgba(14,165,233,0.28); }
        .fp-btn-primary:hover { box-shadow: 0 14px 30px rgba(14,165,233,0.38); }
        .fp-btn-primary:disabled { opacity: .55; cursor: default; box-shadow: none; }
        .fp-btn-ghost { background: #FFFFFF; color: #0F172A; border-color: #E2E8F0; }
        .fp-btn-ghost:hover { border-color: #7DD3FC; }
        .fp-btn-ghost.is-on { background: #E0F2FE; border-color: #0EA5E9; color: #0369A1; }
        .fp-btn-ghost:disabled { opacity: .45; cursor: not-allowed; }
        .fp-btn-glass { background: rgba(255,255,255,0.08); color: #E2E8F0; border-color: rgba(255,255,255,0.22); }
        .fp-btn-lg { min-height: 52px; padding: 0 24px; font-size: 15.5px; }
        .fp-btn-sm { min-height: 40px; padding: 0 14px; font-size: 13.5px; border-radius: 11px; }
        .fp-link { background: none; border: 0; padding: 6px 0; font: inherit; font-size: 14px; font-weight: 700; color: #0284C7; cursor: pointer; text-decoration: none; }
        .fp-link:hover { text-decoration: underline; }
        .fp-link-muted { color: #64748B; margin-left: 10px; }
        .fp-iconbtn { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 12px; border: 1.5px solid #E2E8F0; background: #FFFFFF; color: #334155; cursor: pointer; }

        /* Kopfbereich */
        .fp-hero { position: relative; background: linear-gradient(135deg, #0C1A2E 0%, #0D2744 55%, #0B3354 100%); color: #FFFFFF; overflow: hidden; }
        .fp-hero-bg { position: absolute; inset: 0; background: url('/images/ferienparks/ferienparks-hero-bg.jpg') center 62% / cover no-repeat; opacity: 1; pointer-events: none; }
        .fp-hero-bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(12,26,46,0.86) 0%, rgba(12,26,46,0.62) 36%, rgba(12,26,46,0.18) 66%, rgba(12,26,46,0) 100%), linear-gradient(180deg, rgba(12,26,46,0.25) 0%, rgba(12,26,46,0) 30%, rgba(12,26,46,0) 70%, rgba(12,26,46,0.5) 100%); }
        .fp-hero-glow { position: absolute; inset: -20% -10% auto auto; width: 60%; height: 140%; background: radial-gradient(closest-side, rgba(14,165,233,0.25), transparent 70%); pointer-events: none; }
        .fp-hero-grid { position: relative; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 48px; align-items: center; padding-top: clamp(48px, 7vw, 88px); padding-bottom: clamp(56px, 8vw, 96px); }
        .fp-pill { display: inline-block; padding: 6px 14px; border-radius: 999px; background: rgba(14,165,233,0.15); border: 1px solid rgba(56,189,248,0.35); color: #38BDF8; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; font-family: ${HEAD}; }
        .fp-hero h1 { color: #FFFFFF; margin: 20px 0 16px; font-family: ${HEAD}; font-size: clamp(34px, 5.2vw, 58px); line-height: 1.06; font-weight: 900; letter-spacing: -0.035em; }
        .fp-hero h1 span { display: block; background: linear-gradient(90deg, #38BDF8, #22D3EE 60%, #4ADE80); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .fp-lead { margin: 0 0 28px; font-size: clamp(16px, 1.8vw, 18px); line-height: 1.65; color: #CBD5E1; max-width: 560px; }
        .fp-hero-btns { display: flex; gap: 12px; flex-wrap: wrap; }
        .fp-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 30px 0 0; max-width: 560px; }
        .fp-stats div { padding: 12px 10px; border-radius: 14px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); text-align: center; }
        .fp-stats dd { margin: 0; font-family: ${HEAD}; font-size: clamp(22px, 3vw, 30px); font-weight: 900; color: #FFFFFF; line-height: 1.1; }
        .fp-stats dt { font-size: 11.5px; color: #94A3B8; font-weight: 600; order: 2; }
        .fp-stats div { display: flex; flex-direction: column-reverse; gap: 2px; }
        .fp-hero-visual { position: relative; width: 100%; max-width: 500px; justify-self: center; }
        .fp-hero-map { border-radius: 28px; overflow: hidden; border: 1px solid rgba(56,189,248,0.25); box-shadow: 0 30px 80px rgba(2,8,23,0.45), 0 0 0 10px rgba(14,165,233,0.05); aspect-ratio: 1 / 1; background: #0B2540; }
        .fp-hero-map svg { width: 100%; height: 100%; display: block; }
        .fp-hero-pulse { transform-box: fill-box; transform-origin: center; animation: fpPulse 3.2s ease-out infinite; opacity: 0; }
        @keyframes fpPulse { 0% { transform: scale(0.4); opacity: .7; } 70% { transform: scale(2.2); opacity: 0; } 100% { opacity: 0; } }
        .fp-hero-circle { position: absolute; left: -36px; bottom: -36px; width: 46%; aspect-ratio: 1 / 1; border-radius: 50%; overflow: hidden; border: 5px solid #0D2744; box-shadow: 0 20px 50px rgba(2,8,23,0.5), 0 0 0 3px rgba(56,189,248,0.35); }
        .fp-hero-circle img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .fp-badge-1 { right: -18px; top: 9%; }
        .fp-badge-2 { right: 6%; bottom: -22px; }

        .fp-trust { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 22px; padding-top: 22px; padding-bottom: 4px; font-size: 13.5px; font-weight: 700; color: #334155; }
        .fp-trust span { white-space: nowrap; }

        /* Park-Finder */
        .fp-finder { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 26px; padding: clamp(20px, 3.5vw, 38px); box-shadow: 0 24px 60px rgba(15,23,42,0.07); }
        .fp-finder-head { margin-bottom: 18px; }
        .fp-step { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 14px; padding: 18px 0; border-top: 1px solid #F1F5F9; }
        .fp-step-n { width: 36px; height: 36px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #0EA5E9, #06B6D4); color: #FFFFFF; font-family: ${HEAD}; font-weight: 900; font-size: 16px; box-shadow: 0 6px 16px rgba(14,165,233,0.3); }
        .fp-step h3 { margin: 6px 0 12px; font-family: ${HEAD}; font-size: 17px; font-weight: 800; color: #0F172A; }
        .fp-step h3 small { font-weight: 600; color: #94A3B8; font-size: 13px; }
        .fp-who { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
        .fp-who-btn { text-align: left; min-height: 64px; padding: 12px 14px; border-radius: 14px; border: 1.5px solid #E2E8F0; background: #FFFFFF; cursor: pointer; font: inherit; display: flex; flex-direction: column; gap: 2px; transition: border-color .15s, background .15s, transform .15s; -webkit-tap-highlight-color: transparent; }
        .fp-who-btn strong { font-family: ${HEAD}; font-size: 14.5px; color: #0F172A; }
        .fp-who-btn small { font-size: 12.5px; color: #64748B; }
        .fp-who-btn:hover { border-color: #7DD3FC; }
        .fp-who-btn.is-on { border-color: #0EA5E9; background: #F0F9FF; box-shadow: inset 0 0 0 1px #0EA5E9; }
        .fp-chips { display: flex; flex-wrap: wrap; gap: 8px; }
        .fp-chip { display: inline-flex; align-items: center; gap: 7px; min-height: 42px; padding: 0 14px; border-radius: 999px; border: 1.5px solid #E2E8F0; background: #FFFFFF; color: #334155; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: border-color .15s, background .15s; -webkit-tap-highlight-color: transparent; }
        .fp-chip svg { color: #0EA5E9; flex-shrink: 0; }
        .fp-chip:hover { border-color: #7DD3FC; }
        .fp-chip.is-on { background: #0EA5E9; border-color: #0EA5E9; color: #FFFFFF; }
        .fp-chip.is-on svg { color: #FFFFFF; }
        .fp-chips-drive { margin-top: 12px; align-items: center; }
        .fp-drive-label { margin: 0 4px 0 0 !important; font-weight: 700; }
        .fp-from { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
        .fp-select select, .fp-search input { appearance: none; -webkit-appearance: none; width: 100%; min-height: 46px; padding: 0 40px 0 14px; border-radius: 12px; border: 1.5px solid #E2E8F0; background: #FFFFFF url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2364748B' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 14px center; font: inherit; font-size: 16px; color: #0F172A; box-sizing: border-box; }
        .fp-search input { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E"); background-position: 14px center; padding: 0 14px 0 42px; }
        .fp-from .fp-select { min-width: 220px; flex: 0 1 260px; }
        .fp-results { margin-top: 10px; padding: 20px; border-radius: 20px; background: linear-gradient(135deg, #F0F9FF 0%, #ECFEFF 100%); border: 1.5px solid #BAE6FD; }
        .fp-results-empty { margin: 0; display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 600; color: #0369A1; }
        .fp-results-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
        .fp-results-head h3 { margin: 0; font-family: ${HEAD}; font-size: 19px; font-weight: 800; }
        .fp-top { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
        .fp-top-item { display: grid; grid-template-columns: 28px 86px minmax(0, 1fr) 56px auto; gap: 14px; align-items: center; padding: 10px 14px 10px 10px; background: #FFFFFF; border-radius: 16px; border: 1px solid #E0F2FE; box-shadow: 0 8px 20px rgba(14,165,233,0.08); animation: fpIn .35s ease both; }
        @keyframes fpIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .fp-top-rank { font-family: ${HEAD}; font-weight: 900; font-size: 20px; color: #0EA5E9; text-align: center; }
        .fp-top-img { width: 86px; height: 60px; border-radius: 11px; overflow: hidden; }
        .fp-scene { width: 100%; height: 100%; display: block; }
        .fp-top-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .fp-top-info strong { font-family: ${HEAD}; font-size: 15px; color: #0F172A; }
        .fp-top-info span { font-size: 13px; color: #64748B; }
        .fp-top-why { display: inline-flex; align-items: center; gap: 5px; color: #15803D !important; font-weight: 700; }
        .fp-top-actions { display: flex; gap: 8px; }
        .fp-ring { position: relative; width: 52px; height: 52px; display: inline-flex; align-items: center; justify-content: center; }
        .fp-ring svg { position: absolute; inset: 0; }
        .fp-ring b { position: relative; font-family: ${HEAD}; font-size: 13px; font-weight: 800; color: #0F172A; }

        /* Liste und Karte */
        .fp-list-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 14px; }
        .fp-ad { padding: 6px 12px; border-radius: 8px; background: #E2E8F0; color: #475569; font-size: 12.5px; font-weight: 600; }
        .fp-filters { position: sticky; top: 72px; z-index: 20; margin: 0 calc(-1 * clamp(16px, 4vw, 32px)) 18px; padding: 12px clamp(16px, 4vw, 32px); background: rgba(248,250,252,0.94); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid #E2E8F0; }
        .fp-filter-row { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-bottom: 10px; }
        .fp-chips-scroll { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; margin-right: calc(-1 * clamp(16px, 4vw, 32px)); padding-right: clamp(16px, 4vw, 32px); -webkit-overflow-scrolling: touch; }
        .fp-chips-scroll::-webkit-scrollbar { display: none; }
        .fp-chips-scroll .fp-chip { min-height: 40px; font-size: 13.5px; flex-shrink: 0; }
        .fp-chip-sep { flex: 0 0 1px; align-self: stretch; background: #E2E8F0; margin: 6px 2px; }
        .fp-view-toggle { display: none; }
        .fp-explore { display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 24px; align-items: start; }
        .fp-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .fp-explore-map { align-self: stretch; }
        .fp-map-sticky { position: sticky; top: 200px; }
        .fp-map-stage { position: relative; }
        .fp-map { position: relative; border-radius: 22px; overflow: hidden; border: 1.5px solid #BFDBFE; background: #DBEAFE; box-shadow: 0 16px 40px rgba(15,23,42,0.08); }
        .fp-map-svg { width: 100%; height: auto; display: block; touch-action: manipulation; }
        .fp-pin { cursor: pointer; outline: none; }
        .fp-pin path { transition: transform .15s ease; }
        .fp-pin:hover path, .fp-pin:focus-visible path { transform: scale(1.25); }
        .fp-pin.is-active { filter: drop-shadow(0 4px 8px rgba(15,23,42,0.35)); }
        .fp-pin-pulse { transform-box: fill-box; transform-origin: center; animation: fpPulse 2s ease-out infinite; }
        .fp-map-route { animation: fpDash 1.2s linear infinite; }
        @keyframes fpDash { to { stroke-dashoffset: -24; } }
        .fp-map-card { position: absolute; transform: translate(-50%, calc(-100% - 34px)); min-width: 210px; max-width: 250px; padding: 12px 14px; border-radius: 14px; background: #FFFFFF; box-shadow: 0 16px 36px rgba(15,23,42,0.22); display: flex; flex-direction: column; gap: 3px; z-index: 2; animation: fpFade .2s ease both; }
        .fp-map-card.is-below { transform: translate(-50%, 14px); }
        .fp-map-card strong { font-family: ${HEAD}; font-size: 14px; line-height: 1.3; }
        .fp-map-card span { font-size: 12.5px; color: #64748B; }
        .fp-map-drive { display: inline-flex; align-items: center; gap: 5px; color: #0369A1 !important; font-weight: 700; }
        .fp-map-card button { margin-top: 6px; align-self: flex-start; background: none; border: 0; padding: 4px 0; font: inherit; font-size: 13px; font-weight: 800; color: #0284C7; cursor: pointer; }
        .fp-map-legend { display: flex; flex-wrap: wrap; gap: 6px 12px; padding: 10px 14px; background: #FFFFFF; border-top: 1px solid #E2E8F0; font-size: 12px; font-weight: 700; color: #475569; }
        .fp-map-legend i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
        .fp-map-hint { text-align: center; }

        .fp-card { position: relative; display: flex; flex-direction: column; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 22px; overflow: hidden; transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; scroll-margin-top: 220px; }
        .fp-card:hover { transform: translateY(-3px); box-shadow: 0 20px 44px rgba(15,23,42,0.10); }
        .fp-card.is-active { border-color: #0EA5E9; box-shadow: 0 0 0 3px rgba(14,165,233,0.2); }
        .fp-card-img { position: relative; aspect-ratio: 16 / 10; background: #E0F2FE; overflow: hidden; }
        .fp-card-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .fp-card-prov { position: absolute; left: 12px; top: 12px; padding: 5px 10px; border-radius: 999px; color: #FFFFFF; font-size: 12px; font-weight: 800; box-shadow: 0 4px 12px rgba(15,23,42,0.2); }
        .fp-card-badge { position: absolute; left: 12px; bottom: 12px; padding: 5px 10px; border-radius: 999px; background: #0F172A; color: #FFFFFF; font-size: 12px; font-weight: 700; }
        .fp-card-example { position: absolute; right: 12px; bottom: 12px; padding: 4px 9px; border-radius: 999px; background: rgba(15,23,42,0.62); color: #FFFFFF; font-size: 11px; font-weight: 600; }
        .fp-card-match { position: absolute; right: 12px; bottom: 12px; padding: 5px 10px; border-radius: 999px; background: #16A34A; color: #FFFFFF; font-size: 12px; font-weight: 800; box-shadow: 0 4px 12px rgba(22,163,74,0.35); }
        .fp-card-example + button + .fp-card-match, .fp-card-example ~ .fp-card-match { bottom: 44px; }
        .fp-heart { position: absolute; right: 10px; top: 10px; width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(255,255,255,0.94); color: #64748B; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 6px 16px rgba(15,23,42,0.18); transition: transform .15s, color .15s; -webkit-tap-highlight-color: transparent; }
        .fp-heart:active { transform: scale(0.9); }
        .fp-heart.is-on { color: #F43F5E; }
        .fp-heart.is-on svg { fill: #F43F5E; }
        .fp-card-body { padding: 16px 18px 18px; display: flex; flex-direction: column; flex: 1; }
        .fp-card-body h3 { margin: 0 0 4px; font-family: ${HEAD}; font-size: 17.5px; line-height: 1.3; font-weight: 800; color: #0F172A; }
        .fp-card-loc { margin: 0; display: flex; align-items: center; gap: 4px; font-size: 13.5px; color: #64748B; flex-wrap: wrap; }
        .fp-card-locbtn { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; margin-left: -6px; border: 0; background: none; color: #0EA5E9; cursor: pointer; border-radius: 8px; }
        .fp-card-drive { margin: 6px 0 0; display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 700; color: #0369A1; flex-wrap: wrap; }
        .fp-card-drive small { font-weight: 600; color: #94A3B8; }
        .fp-card-text { margin: 10px 0 0; font-size: 14.5px; line-height: 1.6; color: #334155; }
        .fp-card-why { margin: 8px 0 0; display: flex; gap: 6px; align-items: flex-start; font-size: 13.5px; font-weight: 700; color: #15803D; }
        .fp-card-why svg { flex-shrink: 0; margin-top: 2px; }
        .fp-feats { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
        .fp-feats li { display: inline-flex; align-items: center; gap: 5px; padding: 5px 9px; border-radius: 9px; background: #F0F9FF; color: #0369A1; font-size: 12.5px; font-weight: 700; }
        .fp-highs { margin: 12px 0 0; padding: 0; list-style: none; display: grid; gap: 5px; }
        .fp-highs li { position: relative; padding-left: 18px; font-size: 13.5px; color: #475569; line-height: 1.45; }
        .fp-highs li::before { content: ''; position: absolute; left: 3px; top: 7px; width: 7px; height: 7px; border-radius: 50%; background: #F97316; }
        .fp-card-actions { margin-top: auto; padding-top: 16px; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
        .fp-card-actions .fp-btn { min-height: 46px; padding: 0 14px; font-size: 14px; }
        .fp-card-note { margin: 8px 0 0; font-size: 11.5px; color: #94A3B8; }
        .fp-more-btn { margin-top: 22px; text-align: center; }
        .fp-more-btn .fp-btn { width: 100%; max-width: 420px; }
        .fp-empty { padding: 36px 20px; text-align: center; background: #FFFFFF; border: 1.5px dashed #CBD5E1; border-radius: 20px; color: #475569; }
        .fp-empty p { margin: 0 0 14px; }

        /* Vergleichsleiste und Fenster */
        .fp-cbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; padding: 10px clamp(12px, 3vw, 24px) calc(10px + env(safe-area-inset-bottom)); background: rgba(255,255,255,0.97); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-top: 1px solid #E2E8F0; box-shadow: 0 -12px 30px rgba(15,23,42,0.10); animation: fpUp .25s ease both; }
        @keyframes fpUp { from { transform: translateY(100%); } to { transform: none; } }
        .fp-cbar-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; gap: 12px; }
        .fp-cbar-items { flex: 1; min-width: 0; display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
        .fp-cbar-items::-webkit-scrollbar { display: none; }
        .fp-cbar-item { flex-shrink: 0; display: inline-flex; align-items: center; gap: 7px; padding: 6px 6px 6px 10px; border-radius: 999px; background: #F1F5F9; font-size: 13px; font-weight: 700; max-width: 220px; }
        .fp-cbar-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .fp-cbar-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
        .fp-cbar-item button { width: 28px; height: 28px; border-radius: 50%; border: 0; background: #FFFFFF; color: #475569; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }
        .fp-cbar-more { flex-shrink: 0; align-self: center; font-size: 12.5px; color: #94A3B8; font-weight: 600; white-space: nowrap; }
        .fp-cbar .fp-btn { flex-shrink: 0; }
        .fp-modal { position: fixed; inset: 0; z-index: 400; background: rgba(15,23,42,0.6); display: flex; align-items: flex-start; justify-content: center; padding: 24px 12px; overflow-y: auto; -webkit-overflow-scrolling: touch; animation: fpFade .2s ease both; }
        @keyframes fpFade { from { opacity: 0; } to { opacity: 1; } }
        .fp-modal-box { width: 100%; max-width: 1020px; background: #FFFFFF; border-radius: 24px; padding: clamp(16px, 3vw, 28px); box-shadow: 0 30px 80px rgba(15,23,42,0.35); }
        .fp-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
        .fp-modal-head h2 { margin: 0; font-family: ${HEAD}; font-size: clamp(19px, 2.6vw, 26px); font-weight: 800; }
        .fp-modal-tools { display: flex; gap: 8px; flex-shrink: 0; }
        .fp-cmp-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid #E2E8F0; border-radius: 16px; }
        .fp-cmp { width: 100%; border-collapse: separate; border-spacing: 0; min-width: calc(130px + var(--cols) * 190px); font-size: 14px; }
        .fp-cmp th, .fp-cmp td { padding: 11px 12px; border-bottom: 1px solid #F1F5F9; text-align: left; vertical-align: top; }
        .fp-cmp tbody th { position: sticky; left: 0; z-index: 1; background: #F8FAFC; font-size: 13px; color: #475569; font-weight: 700; width: 130px; }
        .fp-cmp thead th { background: #FFFFFF; }
        .fp-cmp thead th:first-child { position: sticky; left: 0; z-index: 2; }
        .fp-cmp-img { width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; margin-bottom: 8px; background: #E0F2FE; }
        .fp-cmp-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .fp-cmp thead strong { display: block; font-family: ${HEAD}; font-size: 14.5px; line-height: 1.3; }
        .fp-cmp-remove { margin-top: 4px; background: none; border: 0; padding: 4px 0; font: inherit; font-size: 12.5px; font-weight: 700; color: #DC2626; cursor: pointer; }
        .fp-cmp-prov { font-weight: 800; }
        .fp-cmp-mark { text-align: center !important; vertical-align: middle !important; }
        .fp-yes { display: inline-flex; width: 30px; height: 30px; border-radius: 50%; align-items: center; justify-content: center; background: #DCFCE7; color: #15803D; }
        .fp-no { color: #CBD5E1; font-weight: 800; }
        .fp-cmp-highs { margin: 0; padding-left: 16px; font-size: 13px; color: #475569; line-height: 1.45; }
        .fp-cmp-toggle { display: inline-flex; align-items: center; gap: 9px; margin: 0 0 12px; min-height: 40px; font-size: 14px; font-weight: 700; color: #334155; cursor: pointer; }
        .fp-cmp-toggle input { width: 20px; height: 20px; accent-color: #0EA5E9; }
        .fp-modal-note { margin: 12px 0 0; font-size: 12.5px; color: #94A3B8; }

        /* Reisezeit */
        .fp-season { list-style: none; margin: 26px auto 0; padding: 18px; max-width: 900px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px; align-items: end; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 22px; }
        .fp-season-m { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .fp-season-bar { width: 100%; max-width: 46px; height: 120px; border-radius: 10px; background: #F1F5F9; position: relative; overflow: hidden; }
        .fp-season-bar::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: var(--h); border-radius: 10px; }
        .is-ruhig .fp-season-bar::after { background: linear-gradient(180deg, #4ADE80, #16A34A); }
        .is-mittel .fp-season-bar::after { background: linear-gradient(180deg, #FCD34D, #F59E0B); }
        .is-voll .fp-season-bar::after { background: linear-gradient(180deg, #FB7185, #E11D48); }
        .fp-season-m strong { font-size: 12.5px; color: #334155; }
        .fp-season-legend { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px 18px; margin-top: 14px; font-size: 13px; font-weight: 700; color: #475569; }
        .fp-season-legend i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }

        /* Preis-Check und Arten */
        .fp-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; align-items: start; }
        .fp-panel { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 24px; padding: clamp(20px, 3vw, 30px); }
        .fp-panel-soft { background: linear-gradient(160deg, #FFFFFF 0%, #F0F9FF 100%); }
        .fp-pc-bar { height: 8px; border-radius: 99px; background: #E2E8F0; overflow: hidden; }
        .fp-pc-bar span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #0EA5E9, #22C55E); transition: width .3s ease; }
        .fp-pc-count { margin: 8px 0 12px; font-size: 13px; font-weight: 700; color: #475569; }
        .fp-pc-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
        .fp-pc-item { width: 100%; display: flex; gap: 12px; align-items: flex-start; text-align: left; padding: 12px 14px; border-radius: 14px; border: 1.5px solid #E2E8F0; background: #FFFFFF; cursor: pointer; font: inherit; -webkit-tap-highlight-color: transparent; }
        .fp-pc-item strong { display: block; font-size: 14.5px; color: #0F172A; }
        .fp-pc-item small { display: block; font-size: 13px; color: #64748B; margin-top: 2px; line-height: 1.45; }
        .fp-pc-box { flex-shrink: 0; width: 24px; height: 24px; border-radius: 7px; border: 2px solid #CBD5E1; display: inline-flex; align-items: center; justify-content: center; color: #FFFFFF; font-weight: 900; font-size: 14px; margin-top: 1px; }
        .fp-pc-item.is-on { border-color: #86EFAC; background: #F0FDF4; }
        .fp-pc-item.is-on .fp-pc-box { background: #16A34A; border-color: #16A34A; }
        .fp-pc-item.is-on strong { text-decoration: line-through; text-decoration-color: #86EFAC; }
        .fp-types { display: grid; gap: 12px; }
        .fp-type { padding: 14px 16px; border-radius: 16px; background: #FFFFFF; border: 1.5px solid #E2E8F0; }
        .fp-type.is-main { border-color: #7DD3FC; box-shadow: 0 10px 24px rgba(14,165,233,0.10); }
        .fp-type h3 { margin: 0 0 8px; font-family: ${HEAD}; font-size: 16px; font-weight: 800; }
        .fp-type ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; font-size: 13.5px; line-height: 1.45; }
        .fp-type-pros li::before { content: '+ '; color: #16A34A; font-weight: 900; }
        .fp-type-cons { margin-top: 6px !important; }
        .fp-type-cons li { color: #64748B; }
        .fp-type-cons li::before { content: '– '; color: #E11D48; font-weight: 900; }

        /* Anbieter und Weiterführend */
        .fp-provs { margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
        .fp-prov { position: relative; padding: 20px; border-radius: 20px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-top: 5px solid var(--c); }
        .fp-prov-dot { display: none; }
        .fp-prov h3 { margin: 0 0 4px; font-family: ${HEAD}; font-size: 17px; font-weight: 800; color: #0F172A; }
        .fp-prov p { margin: 0 0 8px; font-size: 14px; color: #64748B; }
        .fp-more { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .fp-more-card { display: flex; flex-direction: column; gap: 6px; padding: 22px; border-radius: 22px; text-decoration: none; color: #FFFFFF; min-height: 200px; transition: transform .2s ease; }
        .fp-more-card:hover { transform: translateY(-3px); }
        .fp-more-card .fp-eyebrow { color: rgba(255,255,255,0.8); margin: 0; }
        .fp-more-card strong { font-family: ${HEAD}; font-size: 19px; line-height: 1.25; font-weight: 800; }
        .fp-more-card span:not(.fp-eyebrow) { font-size: 14px; line-height: 1.55; color: rgba(255,255,255,0.88); }
        .fp-more-card em { margin-top: auto; font-style: normal; font-weight: 800; font-size: 14px; }
        .fp-more-a { background: linear-gradient(135deg, #7C3AED, #DB2777); }
        .fp-more-b { background: linear-gradient(135deg, #EA580C, #F59E0B); }
        .fp-more-c { background: linear-gradient(135deg, #0284C7, #06B6D4); }

        /* FAQ */
        .fp-faq { max-width: 820px; margin: 22px auto 0; display: grid; gap: 10px; }
        .fp-faq details { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 16px; padding: 0 18px; }
        .fp-faq summary { cursor: pointer; list-style: none; padding: 16px 30px 16px 0; font-family: ${HEAD}; font-weight: 700; font-size: 15.5px; color: #0F172A; position: relative; }
        .fp-faq summary::-webkit-details-marker { display: none; }
        .fp-faq summary::after { content: '+'; position: absolute; right: 0; top: 50%; transform: translateY(-50%); font-size: 22px; color: #0EA5E9; font-weight: 700; }
        .fp-faq details[open] summary::after { content: '–'; }
        .fp-faq details p { margin: 0 0 16px; font-size: 15px; line-height: 1.65; color: #475569; }
        .fp-disclaimer { max-width: 820px; margin: 26px auto 0; padding-bottom: clamp(40px, 6vw, 70px); font-size: 12.5px; line-height: 1.6; color: #94A3B8; text-align: center; }

        /* Tablet */
        @media (max-width: 1080px) {
          .fp-explore { grid-template-columns: minmax(0, 1fr) 340px; }
          .fp-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 960px) {
          .fp-hero-grid { grid-template-columns: 1fr; gap: 56px; }
          .fp-hero-bg { background-position: 30% bottom; opacity: 0.75; }
          .fp-hero-bg::after { background: linear-gradient(180deg, rgba(12,26,46,0.86) 0%, rgba(12,26,46,0.68) 45%, rgba(12,26,46,0.42) 75%, rgba(12,26,46,0.65) 100%); }
          .fp-hero-visual { max-width: 420px; }
          .fp-explore { grid-template-columns: 1fr; }
          .fp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .fp-view-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 5px; margin-bottom: 14px; border-radius: 14px; background: #E2E8F0; }
          .fp-view-toggle button { min-height: 42px; border: 0; border-radius: 10px; background: transparent; font: inherit; font-size: 14px; font-weight: 800; color: #475569; display: inline-flex; align-items: center; justify-content: center; gap: 7px; cursor: pointer; }
          .fp-view-toggle button.is-on { background: #FFFFFF; color: #0F172A; box-shadow: 0 4px 10px rgba(15,23,42,0.08); }
          .fp-explore[data-view="list"] .fp-explore-map { display: none; }
          .fp-explore[data-view="map"] .fp-explore-list { display: none; }
          .fp-map-sticky { position: static; }
          .fp-two { grid-template-columns: 1fr; }
          .fp-more { grid-template-columns: 1fr; }
          .fp-more-card { min-height: 0; }
          .fp-who { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        /* Handy */
        @media (max-width: 640px) {
          .fp-hero-btns .fp-btn { width: 100%; }
          .fp-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 24px; }
          .fp-stats div { padding: 9px 4px; border-radius: 12px; }
          .fp-stats dd { font-size: 20px; }
          .fp-stats dt { font-size: 10.5px; line-height: 1.25; }
          .fp-hero-visual { max-width: 340px; margin-bottom: 18px; }
          .fp-hero-circle { left: -14px; bottom: -26px; width: 44%; }
          .fp-badge-1 { right: -8px; top: 5%; }
          .fp-badge-2 { display: none; }
          .fp-hero-visual .hero-badges { justify-content: flex-end; margin-top: 16px; padding-left: 46%; }
          .fp-trust { justify-content: flex-start; font-size: 13px; gap: 8px 16px; }
          .fp-step { grid-template-columns: 1fr; gap: 6px; }
          .fp-step-n { width: 30px; height: 30px; font-size: 14px; border-radius: 10px; }
          .fp-step h3 { margin-top: 0; }
          .fp-who-btn { min-height: 60px; padding: 10px 12px; }
          .fp-from .fp-select { flex: 1 1 100%; min-width: 0; }
          .fp-from .fp-btn { flex: 1 1 auto; }
          .fp-results { padding: 14px; }
          .fp-top-item { position: relative; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 12px 12px 12px 14px; }
          .fp-top-rank { display: none; }
          .fp-top-img { display: none; }
          .fp-top-info { padding-right: 54px; }
          .fp-results-head { flex-direction: column; align-items: flex-start; gap: 2px; }
          .fp-results-head .fp-link { text-align: left; }
          .fp-top-info strong { font-size: 14.5px; line-height: 1.3; }
          .fp-ring { position: absolute; right: 8px; top: 8px; width: 46px; height: 46px; }
          .fp-ring svg { width: 46px; height: 46px; }
          .fp-ring b { font-size: 12px; }
          .fp-top-actions { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; }
          .fp-filter-row { grid-template-columns: 1fr 1fr; }
          .fp-filter-row .fp-search { grid-column: 1 / -1; }
          .fp-grid { grid-template-columns: 1fr; }
          .fp-filters { position: static; background: transparent; border-bottom: 0; padding-top: 0; -webkit-backdrop-filter: none; backdrop-filter: none; }
          .fp-card-actions { grid-template-columns: 1fr; }
          .fp-map-card { min-width: 180px; max-width: 210px; }
          .fp-season { padding: 12px 10px; gap: 4px; }
          .fp-season-bar { height: 90px; border-radius: 7px; }
          .fp-season-bar::after { border-radius: 7px; }
          .fp-season-m strong { font-size: 10.5px; }
          .fp-cbar-more { display: none; }
          .fp-cbar-item { max-width: 150px; font-size: 12.5px; }
          .fp-modal { padding: 0; }
          .fp-modal-box { border-radius: 0; min-height: 100%; padding-bottom: calc(20px + env(safe-area-inset-bottom)); }
          .fp-modal-tools .fp-btn { padding: 0 12px; }
          .fp-cmp { min-width: calc(92px + var(--cols) * 132px); font-size: 12.5px; }
          .fp-cmp th, .fp-cmp td { padding: 9px 8px; }
          .fp-cmp tbody th { width: 92px; font-size: 11.5px; }
          .fp-cmp thead strong { font-size: 13px; }
          .fp-card { scroll-margin-top: 90px; }
        }
        @media (max-width: 380px) {
          .fp-hero h1 { font-size: 31px; }
          .fp-who-btn strong { font-size: 13.5px; }
          .fp-who-btn small { font-size: 12px; }
        }
        @media (max-width: 330px) { .fp-who { grid-template-columns: 1fr; } }
        @media (prefers-reduced-motion: reduce) {
          .fp-hero-pulse, .fp-pin-pulse, .fp-map-route, .fp-top-item, .fp-cbar, .fp-modal, .fp-map-card { animation: none !important; }
          .fp-hero-pulse { opacity: 0; }
        }
      `}</style>
    </>
  );
}
