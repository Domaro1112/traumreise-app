import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CreatorApplicationForm from '@/components/creator/CreatorApplicationForm';
import { withOg } from '@/lib/seo/og';
import HeroBadge from '@/components/ui/HeroBadge';
import { parseInlineLinks } from '@/lib/inline-links';

export const metadata = withOg({
  title: 'Creator werden | ApeAround',
  description: 'Werde Teil des ApeAround Creator Clubs. Teile echte Reisetipps, gewinne Sichtbarkeit und wachse gemeinsam mit einer neuen Reiseplattform.',
  alternates: { canonical: '/creator-werden' },
  openGraph: {
    title: 'Creator werden | ApeAround',
    description: 'Werde Teil des ApeAround Creator Clubs. Teile echte Reisetipps, gewinne Sichtbarkeit und wachse gemeinsam mit einer neuen Reiseplattform.',
    type: 'website',
    url: '/creator-werden',
  },
}, 'creator-werden');

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Wer kann ApeAround Creator werden?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Grundsätzlich jeder, der echte Reiseerfahrungen teilen möchte – egal ob Reiseblogger, Social-Media-Creator, UGC-Creator, Familien-Reisekonto, Camper, Hundebesitzer oder lokaler Reiseexperte. Entscheidend sind Authentizität und echter Mehrwert für Reiseinteressierte, nicht die Followerzahl.',
      },
    },
    {
      '@type': 'Question',
      name: 'Muss ich viele Follower haben?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Nein. ApeAround setzt nicht auf Reichweite als einziges Kriterium. Micro-Creator mit einer engagierten Community und echtem Reisewissen sind ebenso willkommen wie größere Accounts. Qualität und Authentizität stehen im Vordergrund.',
      },
    },
    {
      '@type': 'Question',
      name: 'Bekomme ich Geld für meine Inhalte?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ja. Mit einem eigenen, kostenlosen Konto beim Partnernetzwerk Awin trägst du deine Awin-ID in deinem Creator-Bereich ein. Buchungslinks in deinen Beiträgen, zum Beispiel zu CHECK24, laufen dann über deine eigene ID – die Provision zahlt Awin direkt an dich. ApeAround liefert dafür die Reichweite. Zusätzlich sind bezahlte Content-Aufträge möglich.',
      },
    },
    {
      '@type': 'Question',
      name: 'Was für Inhalte sucht ApeAround?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Gesucht werden echte Reisetipps, eigene Fotos oder Kurzvideos, Erfahrungsberichte zu Reisezielen, Empfehlungen für Unterkünfte, Campingplätze, Ausflüge oder Aktivitäten. Besonders willkommen sind Inhalte für Familien, Alleinerziehende, Paare, Camper, Hundebesitzer oder Budgetreisende.',
      },
    },
    {
      '@type': 'Question',
      name: 'Wie läuft die Bewerbung ab?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Du füllst das Bewerbungsformular auf dieser Seite aus. Wir prüfen dein Profil und melden uns, wenn dein Themenfeld zu ApeAround passt. Im nächsten Schritt besprechen wir die mögliche Zusammenarbeit individuell.',
      },
    },
    {
      '@type': 'Question',
      name: 'Gibt es Affiliate-Links?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ja. Nach der Freischaltung findest du in deinem Creator-Bereich deine Links und siehst dort deine Klicks. Mit eigener Awin-ID laufen Buchungslinks in deinen Beiträgen über dich, Buchungen und Provision siehst du dann direkt in deinem Awin-Konto. Alle Affiliate-Links und Kooperationen werden entsprechend den gesetzlichen Vorgaben transparent gekennzeichnet.',
      },
    },
  ],
};

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function Icon({ d, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  fileText:    'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  users:       'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75 M9 7m-4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  compass:     'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36z',
  heart:       'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  camera:      'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17m-4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  map:         'M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z M8 2v16 M16 6v16',
  mountain:    'M8 3l4 8 5-5 5 15H2L8 3z',
  star:        'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  eye:         'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  link:        'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  trending:    'M23 6l-9.5 9.5-5-5L1 18 M17 6h6v6',
  briefcase:   'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2',
  globe:       'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 12h20 M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
  handshake:   'M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-8.19.77-.78a5.4 5.4 0 0 0 0-7.65',
  shield:      'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  check:       'M20 6L9 17l-5-5',
  sparkles:    'M12 3L9.5 8.5H4l4.5 3.5-1.5 5.5L12 14l5 3.5-1.5-5.5L20 8.5h-5.5z',
  arrowDown:   'M12 5v14 M5 12l7 7 7-7',
};

// ── Sub-components ─────────────────────────────────────────────────────────────
function SectionLabel({ text, color = '#0EA5E9' }) {
  return (
    <p style={{
      fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em',
      textTransform: 'uppercase', color, margin: '0 0 8px',
      fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
    }}>
      {text}
    </p>
  );
}

function SectionTitle({ children, center = false }) {
  return (
    <h2 style={{
      fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 800, color: '#0F172A',
      margin: '0 0 16px', letterSpacing: '-0.02em',
      fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
      textAlign: center ? 'center' : undefined,
    }}>
      {children}
    </h2>
  );
}

function SectionSubtitle({ children, center = false }) {
  return (
    <p style={{
      fontSize: 'clamp(15px, 1.5vw, 17px)', color: '#475569', lineHeight: 1.7,
      margin: '0 0 40px', maxWidth: center ? '620px' : undefined,
      marginLeft: center ? 'auto' : undefined, marginRight: center ? 'auto' : undefined,
      textAlign: center ? 'center' : undefined,
    }}>
      {children}
    </p>
  );
}

// ── Static data ─────────────────────────────────────────────────────────────
const HIGHLIGHTS = [
  { icon: 'sparkles', title: 'Kostenlos', text: 'Bewerbung und Teilnahme' },
  { icon: 'users',    title: 'Ohne Mindest-Follower', text: 'Echte Erfahrung zählt' },
  { icon: 'eye',      title: 'Eigene Creator-Seite', text: 'Profil und Beiträge' },
  { icon: 'trending', title: 'Provision über Awin', text: 'Mit deiner eigenen ID' },
];

const CREATOR_TYPES = [
  { icon: 'fileText', label: 'Reiseblogger', desc: 'Erfahrungsberichte, Reisetipps und Reiseführer.' },
  { icon: 'users',    label: 'Familien-Creator', desc: 'Familienfreundliche Ziele, Unterkünfte und Ausflüge.' },
  { icon: 'compass',  label: 'Camper & Vanlife', desc: 'Routen, Stellplätze und Tipps für unterwegs.' },
  { icon: 'heart',    label: 'Urlaub mit Hund', desc: 'Hundefreundliche Unterkünfte, Strände und Wege.' },
  { icon: 'star',     label: 'Paare & Kurztrips', desc: 'Städtetrips, Wochenenden und Geheimtipps zu zweit.' },
  { icon: 'camera',   label: 'UGC Creator', desc: 'Authentische Fotos und Videos von Reiseerlebnissen.' },
  { icon: 'map',      label: 'Lokale Experten', desc: 'Echte Insider-Tipps aus deiner Region.' },
  { icon: 'mountain', label: 'Outdoor & Aktiv', desc: 'Wandern, Surfen, Klettern oder Radreisen.' },
];

const MORE_BENEFITS = [
  { icon: 'link',      label: 'Verlinkung zu deinen Kanälen', desc: 'Blog, Instagram, TikTok oder YouTube – direkt auf deiner Creator-Seite.' },
  { icon: 'briefcase', label: 'Bezahlte Content-Aufträge', desc: 'Bei passender Zusammenarbeit sind vergütete Inhalte und Kampagnen möglich.' },
  { icon: 'handshake', label: 'Langfristige Partnerschaft', desc: 'Kein Einmal-Deal: Wir wachsen gemeinsam mit unseren Creatorn.' },
];

const CONTENT_TYPES = [
  'Echte Reisetipps aus eigener Erfahrung',
  'Eigene Fotos oder Kurzvideos von Reisen',
  'Erfahrungsberichte zu Reisezielen, Unterkünften oder Aktivitäten',
  'Empfehlungen für Hotels, Campingplätze, Ferienwohnungen oder Ferienparks',
  'Tipps für Ausflüge, Restaurants und echte Geheimtipps',
  'Inhalte für Familien, Alleinerziehende, Paare oder Hundebesitzer',
  'Camper-Tipps, Vanlife-Erfahrungen oder Roadtrip-Routen',
  'Ehrliche Einschätzungen statt generischer Werbetexte',
];

const STEPS = [
  { num: '1', title: 'Bewerben', desc: 'Kurzes Formular ausfüllen: Name, E-Mail, Profil-Link und ein paar Sätze zu dir.' },
  { num: '2', title: 'Prüfung', desc: 'Wir schauen uns deine Inhalte und dein Thema an und melden uns bei dir.' },
  { num: '3', title: 'Freischaltung', desc: 'Du bekommst deinen Creator-Bereich, legst dein Profil an und trägst deine Awin-ID ein.' },
  { num: '4', title: 'Veröffentlichen', desc: 'Du teilst Reiseguides, Tipps und Routen – sichtbar bei passenden Reisezielen und Artikeln.' },
];

const TRANSPARENCY = [
  'Keine Fake-Bewertungen – nur echte, eigene Erfahrungen.',
  'Werbliche Inhalte und Affiliate-Links werden klar gekennzeichnet.',
  'Keine übertriebenen Versprechen, sondern realistische Erwartungen.',
  'Vertrauen, Qualität und nachhaltige Partnerschaften zuerst.',
];

const FAQ = [
  { q: 'Wer kann Creator werden?', a: 'Alle, die echte Reiseerfahrungen teilen möchten – unabhängig von der Followerzahl. Entscheidend sind Authentizität und Mehrwert.' },
  { q: 'Brauche ich viele Follower?', a: 'Nein. Micro-Creator mit engagierter Community sind genauso willkommen wie größere Accounts.' },
  { q: 'Bekomme ich eine Vergütung?', a: 'Ja. Mit einem eigenen, kostenlosen Awin-Konto laufen Buchungslinks in deinen Beiträgen (z. B. zu CHECK24) über deine Awin-ID, und Awin zahlt die Provision direkt an dich. Bezahlte Content-Aufträge sind zusätzlich möglich.' },
  { q: 'Welche Inhalte werden gesucht?', a: 'Echte Reisetipps, Fotos, Videos, Erfahrungsberichte. Besonders gefragt: Familien, Camper, Hundebesitzer, Alleinerziehende.' },
  { q: 'Wie lange dauert die Prüfung?', a: 'Wir melden uns, wenn dein Profil passt. Aufgrund der Bewerbungen kann es einige Tage dauern.' },
  { q: 'Gibt es Affiliate-Links?', a: 'Ja. Im Creator-Bereich trägst du deine Awin-ID ein und findest deine Links. Buchungen und Provision siehst du direkt in deinem Awin-Konto. Alle Links werden nach den gesetzlichen Anforderungen gekennzeichnet.' },
  { q: 'Wo finde ich die Teilnahmebedingungen?', a: 'Alle Regeln zu Vergütung, Kennzeichnung und Kündigung stehen in den [Teilnahmebedingungen für das Creator-Programm](/creator-programm/bedingungen). Du stimmst ihnen erst im Creator-Bereich zu, nachdem wir dich freigeschaltet haben.' },
];

function Check({ size = 12, dark = false }) {
  return (
    <span className={`cw-check${dark ? ' is-dark' : ''}`} aria-hidden="true">
      <Icon d={ICONS.check} size={size} />
    </span>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function CreatorWerdenPage() {
  const container = {
    maxWidth: '1100px', margin: '0 auto',
    padding: '0 clamp(16px, 4vw, 32px)',
  };

  return (
    <>
      <Header />
      <main style={{ paddingTop: '72px', background: '#F8FAFC' }}>
        <style>{CSS}</style>

        {/* ── HERO ──────────────────────────────────────────────────────────── */}
        <section className="cw-hero-sec" style={{
          background: 'linear-gradient(135deg, #0C1A2E 0%, #0D2744 50%, #0B3354 100%)',
          padding: 'clamp(80px, 10vw, 130px) 0 clamp(150px, 16vw, 210px)',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Decorative circles */}
          <div style={{
            position: 'absolute', top: '-100px', right: '-80px',
            width: '500px', height: '500px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <div style={{
            position: 'absolute', bottom: '-80px', left: '-60px',
            width: '380px', height: '380px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          <div className="cw-hero" style={{ ...container, position: 'relative' }}>
            <div className="cw-hero-text" style={{ maxWidth: '680px' }}>
              {/* Label */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '6px 14px', borderRadius: '20px',
                background: 'rgba(14,165,233,0.14)', border: '1px solid rgba(14,165,233,0.25)',
                marginBottom: '28px',
              }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#38BDF8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  ApeAround Creator Club
                </span>
              </div>

              <h1 style={{
                fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 900, color: '#F8FAFC',
                margin: '0 0 20px', lineHeight: 1.1, letterSpacing: '-0.03em',
                fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
              }}>
                Werde ApeAround Creator
              </h1>

              <p style={{
                fontSize: 'clamp(17px, 2vw, 20px)', color: '#94A3B8',
                margin: '0 0 16px', lineHeight: 1.6, fontWeight: 500,
              }}>
                Teile deine Reiseideen, inspiriere andere Urlauber und wachse gemeinsam mit einer neuen Reiseplattform.
              </p>

              <p style={{
                fontSize: 'clamp(14px, 1.5vw, 16px)', color: '#64748B',
                margin: '0 0 40px', lineHeight: 1.7,
              }}>
                Ob Familienurlaub, Camper-Abenteuer, Urlaub mit Hund, Städtetrips oder echte Geheimtipps: ApeAround sucht Menschen, die Reisen lieben und ihre Erfahrungen mit anderen teilen möchten.
              </p>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <a
                  href="#creator-form"
                  style={{
                    display: 'inline-block', padding: '15px 32px', borderRadius: '14px',
                    background: 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
                    color: '#FFFFFF', fontWeight: 700, fontSize: '15px',
                    textDecoration: 'none',
                    fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                    boxShadow: '0 4px 24px rgba(14,165,233,0.40)',
                  }}
                >
                  Jetzt als Creator bewerben
                </a>
                <a
                  href="#fuer-wen"
                  style={{
                    display: 'inline-block', padding: '15px 32px', borderRadius: '14px',
                    background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.14)',
                    color: '#CBD5E1', fontWeight: 600, fontSize: '15px',
                    textDecoration: 'none',
                  }}
                >
                  Mehr erfahren
                </a>
              </div>
              <p style={{ margin: '18px 0 0', fontSize: '14px', color: '#94A3B8' }}>
                Schon Creator?{' '}
                <a href="/creator-login" style={{ color: '#7DD3FC', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}>Zum Creator-Login</a>
              </p>
            </div>

            {/* Bild: Affe als Reise-Creator */}
            <div className="cw-hero-image">
              <div className="cw-hero-circle">
                <img
                  src="/images/creator/creator-hero.jpg"
                  alt="Gut gelaunter Affe als Reise-Creator mit Laptop, Kamera und Smartphone auf einer Terrasse am Meer"
                  width={900}
                  height={900}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <div className="hero-badges">
                <HeroBadge icon="camera" title="Reisetipps teilen" text="Guides, Routen und Tipps" className="cw-badge-1" />
                <HeroBadge icon="star" title="Sichtbar werden" text="Mit eigenem Creator-Profil" className="cw-badge-2 hero-badge-delay" />
              </div>
            </div>
          </div>

          {/* Weicher Übergang in den hellen Seitenteil */}
          <div className="cw-hero-fade" aria-hidden="true" />

          <style>{`
            .cw-hero-fade { position: absolute; left: 0; right: 0; bottom: 0; height: clamp(110px, 14vw, 190px); background: linear-gradient(180deg, rgba(248,250,252,0) 0%, rgba(248,250,252,0.55) 55%, #F8FAFC 100%); pointer-events: none; }
            .cw-hero { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr); gap: 48px; align-items: center; }
            .cw-hero-image { position: relative; justify-self: center; width: 100%; max-width: 400px; }
            .cw-hero-circle { width: 100%; aspect-ratio: 1 / 1; border-radius: 50%; overflow: hidden; border: 4px solid rgba(56,189,248,0.25); box-shadow: 0 24px 80px rgba(14,165,233,0.28), 0 0 0 12px rgba(14,165,233,0.06); background: #0D2744; }
            .cw-hero-circle img { width: 100%; height: 100%; object-fit: cover; display: block; }
            .cw-badge-1 { left: -34px; bottom: 7%; }
            .cw-badge-2 { right: -30px; top: 5%; }
            @media (max-width: 900px) {
              .cw-hero { grid-template-columns: 1fr; gap: 40px; }
              .cw-hero-image { max-width: 380px; }
              .cw-hero-circle { max-width: 300px; margin: 0 auto; }
            }
            @media (max-width: 400px) {
              .cw-hero-circle { max-width: 250px; }
            }
          `}</style>
        </section>

        {/* ── KURZ-FAKTEN (überlappen den Hero-Übergang) ─────────────────────── */}
        <div style={container}>
          <ul className="cw-facts" aria-label="Das Creator-Programm auf einen Blick">
            {HIGHLIGHTS.map(h => (
              <li key={h.title} className="cw-fact">
                <span className="cw-fact-icon"><Icon d={ICONS[h.icon]} size={18} /></span>
                <span>
                  <span className="cw-fact-title">{h.title}</span>
                  <span className="cw-fact-text">{h.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* ── VORTEILE (Bento) ──────────────────────────────────────────────── */}
        <section className="cw-sec" id="vorteile">
          <div style={container}>
            <div className="cw-head">
              <SectionLabel text="Deine Vorteile" />
              <SectionTitle center>Was dir der Creator Club bringt</SectionTitle>
              <SectionSubtitle center>
                Keine leeren Versprechen – sondern eine Plattform, auf der deine Reiseerfahrungen genau dort erscheinen, wo Menschen ihren Urlaub planen.
              </SectionSubtitle>
            </div>

            <div className="cw-bento">
              {/* Groß: eigene Creator-Seite */}
              <article className="cw-card cw-card-lg">
                <div className="cw-card-icon"><Icon d={ICONS.sparkles} size={20} /></div>
                <h3 className="cw-card-title">Deine eigene Creator-Seite</h3>
                <p className="cw-card-text">
                  Dein Profil, dein Thema und deine Beiträge an einem Ort. Du veröffentlichst Reiseguides, Reisetipps und Reiserouten mit eigenen Fotos – als Creator gekennzeichnet und mit Link zu deinen Kanälen.
                </p>
                <ul className="cw-tags" aria-label="Beitragsarten">
                  <li>Reiseguides</li><li>Reisetipps</li><li>Reiserouten</li><li>Fotos & Videos</li>
                </ul>
                <div className="cw-card-visual" aria-hidden="true">
                  <img src="/images/creator/creator-hero.jpg" alt="Creator Club von ApeAround" loading="lazy" decoding="async" />
                  <span className="cw-visual-badge"><Icon d={ICONS.check} size={12} /> Creator</span>
                </div>
              </article>

              {/* Sichtbarkeit */}
              <article className="cw-card">
                <div className="cw-card-icon"><Icon d={ICONS.eye} size={20} /></div>
                <h3 className="cw-card-title">Sichtbar, wo Reisen geplant werden</h3>
                <p className="cw-card-text">
                  Deine Beiträge erscheinen als „Von unseren Creatorn“ bei passenden Reisezielen und in unseren Blogartikeln – genau im richtigen Moment.
                </p>
                <div className="cw-peek" aria-hidden="true">
                  <span className="cw-peek-kicker"><Icon d={ICONS.check} size={10} /> Von unseren Creatorn</span>
                  {[
                    { img: '/images/regionen/strand-1.jpg', type: 'Reisetipp', title: 'Der ruhigste Strand bei Matala' },
                    { img: '/images/regionen/mittelmeer-6.jpg', type: 'Reiseguide', title: 'Kreta mit Kind: 10 Tage im Süden' },
                  ].map(p => (
                    <span key={p.title} className="cw-peek-row">
                      <img src={p.img} alt={p.title} loading="lazy" decoding="async" />
                      <span><span className="cw-peek-type">{p.type}</span><span className="cw-peek-title">{p.title}</span></span>
                    </span>
                  ))}
                </div>
              </article>

              {/* Provision (hervorgehoben) */}
              <article className="cw-card cw-card-dark">
                <div className="cw-card-icon is-light"><Icon d={ICONS.trending} size={20} /></div>
                <h3 className="cw-card-title">Provision mit eigener Awin-ID</h3>
                <p className="cw-card-text">
                  Mit deinem kostenlosen Awin-Konto laufen Buchungslinks in deinen Beiträgen (z. B. zu CHECK24) über dich. ApeAround bringt die Reichweite – Awin zahlt die Provision direkt an dich.
                </p>
                <div className="cw-flow" aria-hidden="true">
                  <span>Klick</span><i>→</i><span>Deine Awin-ID</span><i>→</i><span className="is-hl">Provision</span>
                </div>
              </article>
            </div>

            <div className="cw-mini-grid">
              {MORE_BENEFITS.map(b => (
                <div key={b.label} className="cw-mini">
                  <span className="cw-mini-icon"><Icon d={ICONS[b.icon]} size={18} /></span>
                  <span>
                    <span className="cw-mini-title">{b.label}</span>
                    <span className="cw-mini-text">{b.desc}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── BEISPIEL-CREATOR-SEITE ────────────────────────────────────────── */}
        <section className="cw-sec cw-sec-white" id="beispiel">
          <div style={container}>
            <div className="cw-head">
              <SectionLabel text="Vorschau" />
              <SectionTitle center>So könnte deine Creator-Seite aussehen</SectionTitle>
              <SectionSubtitle center>
                Ein Beispiel mit erfundenem Profil: deine Vorstellung, deine Kanäle und deine Beiträge – auf einer eigenen Seite bei ApeAround.
              </SectionSubtitle>
            </div>

            <div className="cw-demo">
              <figure className="cw-browser" aria-label="Beispielhafte Creator-Seite (Vorschau)">
                <div className="cw-browser-bar" aria-hidden="true">
                  <span className="cw-dots"><i /><i /><i /></span>
                  <span className="cw-url">apearound.de/creator/lisa-wander</span>
                </div>
                <div className="cw-mock">
                  <span className="cw-mock-ribbon">Beispiel</span>
                  <div className="cw-mock-hero">
                    <img src="/images/regionen/mittelmeer-3.jpg" alt="Beispiel für ein Creator-Profil" loading="lazy" decoding="async" />
                    <div className="cw-mock-shade" />
                    <div className="cw-mock-id">
                      <span className="cw-mock-avatar" aria-hidden="true">LW</span>
                      <div>
                        <span className="cw-mock-badge"><Icon d={ICONS.check} size={11} /> ApeAround Creator</span>
                        <span className="cw-mock-name">Lisa Wander</span>
                        <span className="cw-mock-bio">Familienreisen ans Mittelmeer – mit zwei Kindern und viel Gelassenheit.</span>
                        <span className="cw-mock-socials" aria-hidden="true">
                          <i><Icon d={ICONS.camera} size={12} /></i><i><Icon d={ICONS.globe} size={12} /></i><i><Icon d={ICONS.link} size={12} /></i>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="cw-mock-body">
                    <div className="cw-mock-tags" aria-hidden="true"><span>Familienurlaub</span><span>Strand</span><span>Kreta</span><span>Mallorca</span></div>
                    <span className="cw-mock-h">Beiträge von Lisa</span>
                    <div className="cw-mock-posts">
                      {[
                        { img: '/images/regionen/mittelmeer-6.jpg', type: 'Reiseguide', title: 'Kreta mit Kind: 10 Tage im Süden' },
                        { img: '/images/regionen/strand-1.jpg', type: 'Reisetipp', title: 'Der ruhigste Strand bei Matala' },
                        { img: '/images/regionen/inseln-2.jpg', type: 'Reiseroute', title: 'Roadtrip Westkreta in 5 Tagen' },
                      ].map(p => (
                        <div key={p.title} className="cw-mock-post">
                          <span className="cw-mock-post-img"><img src={p.img} alt={p.title} loading="lazy" decoding="async" /></span>
                          <span className="cw-mock-type">{p.type}</span>
                          <span className="cw-mock-title">{p.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </figure>

              <ol className="cw-callouts">
                <li>
                  <span className="cw-callout-num">1</span>
                  <span><b>Deine Vorstellung</b>Titelbild, Profilfoto, Kurzbeschreibung und Creator-Abzeichen.</span>
                </li>
                <li>
                  <span className="cw-callout-num">2</span>
                  <span><b>Deine Kanäle</b>Links zu Instagram, TikTok, YouTube oder deinem Blog.</span>
                </li>
                <li>
                  <span className="cw-callout-num">3</span>
                  <span><b>Deine Beiträge</b>Reiseguides, Tipps und Routen – auch bei passenden Reisezielen und Blogartikeln sichtbar.</span>
                </li>
                <li className="cw-callout-cta">
                  <a href="#creator-form" className="cw-btn">Eigene Seite sichern</a>
                  <a href="/creator" className="cw-link-creators">Echte Creator ansehen →</a>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* ── FÜR WEN ─────────────────────────────────────────────────────── */}
        <section className="cw-sec" id="fuer-wen">
          <div style={container}>
            <div className="cw-head">
              <SectionLabel text="Für wen" />
              <SectionTitle center>Für wen ist der Creator Club?</SectionTitle>
              <SectionSubtitle center>
                Entscheidend ist nicht die Reichweite, sondern echte Erfahrung und Mehrwert für Reiseinteressierte.
              </SectionSubtitle>
            </div>
            <ul className="cw-types">
              {CREATOR_TYPES.map(ct => (
                <li key={ct.label} className="cw-type">
                  <span className="cw-type-icon"><Icon d={ICONS[ct.icon]} size={18} /></span>
                  <span className="cw-type-title">{ct.label}</span>
                  <span className="cw-type-text">{ct.desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── WAS DU EINBRINGEN KANNST ──────────────────────────────────────── */}
        <section className="cw-sec cw-sec-white">
          <div style={container}>
            <div className="cw-split">
              <div>
                <SectionLabel text="Dein Beitrag" />
                <SectionTitle>Was du einbringen kannst</SectionTitle>
                <p className="cw-lead">
                  Wir suchen keine perfekt inszenierten Hochglanz-Inhalte, sondern echte Erfahrungen. Wenn du reist, schreibst, fotografierst oder filmst, bist du bei uns richtig.
                </p>
                <a href="#creator-form" className="cw-btn">Jetzt bewerben</a>
              </div>
              <ul className="cw-checklist">
                {CONTENT_TYPES.map(item => (
                  <li key={item}><Check />{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── SO FUNKTIONIERT ES ────────────────────────────────────────────── */}
        <section className="cw-sec">
          <div style={container}>
            <div className="cw-head">
              <SectionLabel text="Der Ablauf" />
              <SectionTitle center>In vier Schritten zum Creator</SectionTitle>
              <SectionSubtitle center>Unkompliziert, transparent und ohne Verpflichtung.</SectionSubtitle>
            </div>
            <ol className="cw-steps">
              {STEPS.map(step => (
                <li key={step.num} className="cw-step">
                  <span className="cw-step-num">{step.num}</span>
                  <h3 className="cw-step-title">{step.title}</h3>
                  <p className="cw-step-text">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── TRANSPARENZ ──────────────────────────────────────────────────── */}
        <section className="cw-sec cw-sec-white">
          <div style={container}>
            <div className="cw-trust">
              <div className="cw-trust-text">
                <span className="cw-trust-label"><Icon d={ICONS.shield} size={14} /> Unsere Spielregeln</span>
                <h2 className="cw-trust-title">Ehrlichkeit und Transparenz kommen zuerst</h2>
                <p className="cw-trust-lead">
                  ApeAround steht für authentische Reiseinspiration – für Nutzer genauso wie für Creator. Wir setzen auf klare Regeln und echtes Vertrauen.
                </p>
              </div>
              <ul className="cw-trust-list">
                {TRANSPARENCY.map(t => (
                  <li key={t}><Check dark />{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── BEWERBUNGSFORMULAR ────────────────────────────────────────────── */}
        <section id="creator-form" className="cw-sec">
          <div style={container}>
            <div className="cw-apply">
              <div className="cw-apply-info">
                <SectionLabel text="Bewerbung" />
                <SectionTitle>Jetzt als Creator bewerben</SectionTitle>
                <p className="cw-lead">
                  Erzähl uns kurz, wer du bist und worüber du schreibst oder filmst. Wir melden uns, wenn dein Profil zu ApeAround passt.
                </p>
                <ul className="cw-apply-list">
                  {['Kostenlos und unverbindlich bewerben', 'Keine Mindest-Followeranzahl', 'Persönliche Abstimmung zur Zusammenarbeit', 'Faire und transparente Bedingungen'].map(t => (
                    <li key={t}><Check />{t}</li>
                  ))}
                </ul>
                <p className="cw-apply-note">
                  Die <a href="/creator-programm/bedingungen">Teilnahmebedingungen</a> bestätigst du erst nach der Freischaltung in deinem Creator-Bereich.
                </p>

                <div className="cw-next">
                  <div className="cw-next-text">
                    <span className="cw-next-h">Nach dem Absenden</span>
                    <ol className="cw-next-list">
                      <li><span>1</span>Du bekommst eine Bestätigung per E-Mail.</li>
                      <li><span>2</span>Wir sehen uns dein Profil in Ruhe an.</li>
                      <li><span>3</span>Passt es, schalten wir deinen Creator-Bereich frei.</li>
                    </ol>
                  </div>
                  <img src="/images/creator/creator-danke.jpg" alt="Fröhlicher Reiseaffe mit Koffer und Daumen hoch" className="cw-next-img" loading="lazy" decoding="async" width={520} height={520} />
                </div>
              </div>
              <div className="cw-form-card">
                <CreatorApplicationForm />
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────────────── */}
        <section className="cw-sec cw-sec-white">
          <div style={{ ...container, maxWidth: '820px' }}>
            <div className="cw-head">
              <SectionLabel text="FAQ" />
              <SectionTitle center>Häufige Fragen</SectionTitle>
            </div>
            <div className="cw-faq">
              {FAQ.map((item, i) => (
                <details key={item.q} className="cw-faq-item" open={i === 0}>
                  <summary>
                    <span>{item.q}</span>
                    <span className="cw-faq-plus" aria-hidden="true" />
                  </summary>
                  <p>{parseInlineLinks(item.a)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── ABSCHLUSS-CTA ─────────────────────────────────────────────────── */}
        <section className="cw-sec cw-sec-white cw-sec-last">
          <div style={container}>
            <div className="cw-cta">
              <div>
                <h2 className="cw-cta-title">Bereit, Teil des Creator Clubs zu werden?</h2>
                <p className="cw-cta-text">Bewirb dich jetzt – kostenlos und unverbindlich.</p>
              </div>
              <a href="#creator-form" className="cw-btn cw-btn-white">Jetzt als Creator bewerben</a>
            </div>
          </div>
        </section>

      </main>
      <Footer />

      {/* FAQ JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}

const CSS = `
.cw-sec { padding: clamp(64px, 8vw, 104px) 0; background: #F8FAFC; }
.cw-sec-white { background: #FFFFFF; }
.cw-sec-last { padding-top: 0; }
.cw-head { text-align: center; margin-bottom: clamp(28px, 4vw, 44px); }
.cw-head > p:last-child { margin-bottom: 0 !important; }
.cw-lead { font-size: 16px; color: #475569; line-height: 1.7; margin: 0 0 28px; }

.cw-check { width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: rgba(14,165,233,0.12); color: #0284C7; margin-top: 1px; }
.cw-check.is-dark { background: rgba(16,185,129,0.18); color: #34D399; }

.cw-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 28px; border-radius: 12px; background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%); color: #FFFFFF; font: 700 15px/1 var(--font-heading, "Poppins", system-ui, sans-serif); text-decoration: none; box-shadow: 0 6px 20px rgba(14,165,233,0.30); transition: transform .2s, box-shadow .2s; }
.cw-btn:hover { transform: translateY(-1px); box-shadow: 0 10px 26px rgba(14,165,233,0.38); color: #FFFFFF; }
.cw-btn-white { background: #FFFFFF; color: #0284C7; box-shadow: 0 6px 20px rgba(0,0,0,0.12); }
.cw-btn-white:hover { color: #0369A1; }

/* Kurz-Fakten */
.cw-facts { list-style: none; margin: calc(-1 * clamp(96px, 11vw, 132px)) 0 0; padding: 10px; position: relative; z-index: 2; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; box-shadow: 0 18px 50px rgba(15,23,42,0.10); }
.cw-fact { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 14px; }
.cw-fact + .cw-fact { box-shadow: inset 1px 0 0 #EEF2F7; }
.cw-fact-icon { width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, rgba(14,165,233,0.14), rgba(6,182,212,0.10)); color: #0284C7; }
.cw-fact-title { display: block; font: 700 14.5px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-fact-text { display: block; font-size: 13px; color: #64748B; margin-top: 2px; }

/* Bento */
.cw-bento { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); grid-template-rows: auto auto; gap: 16px; }
.cw-card { position: relative; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; padding: clamp(22px, 3vw, 30px); box-shadow: 0 2px 10px rgba(15,23,42,0.03); overflow: hidden; }
.cw-card-lg { grid-row: span 2; display: flex; flex-direction: column; }
.cw-bento > .cw-card:not(.cw-card-lg) { display: flex; flex-direction: column; }
.cw-peek { margin-top: auto; padding-top: 18px; display: flex; flex-direction: column; gap: 8px; }
.cw-peek-kicker { align-self: flex-start; display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; background: linear-gradient(135deg, rgba(124,58,237,.12), rgba(14,165,233,.12)); color: #6D28D9; font: 800 10px/1 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .08em; text-transform: uppercase; }
.cw-peek-row { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 12px; align-items: center; padding: 7px; border-radius: 12px; background: #FFFFFF; border: 1px solid #EDE9FE; }
.cw-peek-row img { width: 56px; height: 44px; border-radius: 8px; object-fit: cover; display: block; }
.cw-peek-type { display: block; color: #6D28D9; font: 700 9.5px/1.2 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .06em; text-transform: uppercase; }
.cw-peek-title { display: block; margin-top: 2px; font: 700 13px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cw-flow { margin-top: auto; padding-top: 20px; display: flex; align-items: center; gap: 6px; }
.cw-flow span { white-space: nowrap; padding: 6px 10px; border-radius: 10px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #E2E8F0; font-size: 12.5px; font-weight: 600; }
.cw-flow span.is-hl { background: rgba(52,211,153,0.16); border-color: rgba(52,211,153,0.35); color: #6EE7B7; }
.cw-flow i { font-style: normal; color: #7DD3FC; font-weight: 700; }
.cw-card-dark { background: linear-gradient(145deg, #0C1A2E 0%, #0B3354 100%); border-color: #0B3354; }
.cw-card-dark .cw-card-title { color: #F8FAFC; }
.cw-card-dark .cw-card-text { color: #CBD5E1; }
.cw-card-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: rgba(14,165,233,0.10); color: #0284C7; margin-bottom: 16px; }
.cw-card-icon.is-light { background: rgba(56,189,248,0.16); color: #7DD3FC; }
.cw-card-title { margin: 0 0 8px; font: 800 clamp(17px, 1.8vw, 20px)/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; letter-spacing: -0.01em; }
.cw-card-text { margin: 0; font-size: 14.5px; line-height: 1.65; color: #475569; }
.cw-tags { list-style: none; margin: 16px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.cw-tags li { padding: 6px 12px; border-radius: 999px; background: #F0F9FF; border: 1px solid #BAE6FD; color: #0369A1; font-size: 12.5px; font-weight: 600; }
.cw-card-visual { position: relative; margin-top: 22px; flex: 1; min-height: clamp(300px, 30vw, 380px); border-radius: 16px; overflow: hidden; background: #E0F2FE; }
.cw-card-visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
.cw-visual-badge { position: absolute; left: 12px; top: 12px; display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; border-radius: 999px; background: rgba(255,255,255,0.95); color: #6D28D9; font: 800 11px/1 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .08em; text-transform: uppercase; box-shadow: 0 4px 12px rgba(0,0,0,0.12); }

.cw-mini-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 16px; }
.cw-mini { display: flex; gap: 14px; align-items: flex-start; padding: 18px 20px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; }
.cw-mini-icon { width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: #F1F5F9; color: #334155; }
.cw-mini-title { display: block; font: 700 14.5px/1.35 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; margin-bottom: 3px; }
.cw-mini-text { display: block; font-size: 13.5px; line-height: 1.55; color: #64748B; }

/* Für wen */
.cw-types { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.cw-type { display: flex; flex-direction: column; gap: 6px; padding: 20px; border-radius: 16px; background: #FFFFFF; border: 1px solid #E2E8F0; transition: border-color .2s, background .2s; }
.cw-type:hover { border-color: #BAE6FD; background: #F0F9FF; }
.cw-type-icon { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 1px solid #E2E8F0; color: #0284C7; margin-bottom: 6px; }
.cw-type-title { font: 700 15px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-type-text { font-size: 13.5px; line-height: 1.55; color: #64748B; }

/* Einbringen */
.cw-split { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(32px, 5vw, 64px); align-items: center; }
.cw-checklist { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.cw-checklist li { display: flex; gap: 12px; align-items: flex-start; padding: 16px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; font-size: 14px; line-height: 1.5; color: #334155; }

/* Ablauf */
.cw-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; position: relative; }
.cw-steps::before { content: ''; position: absolute; top: 23px; left: 12.5%; right: 12.5%; height: 2px; background: linear-gradient(90deg, #BAE6FD, #0EA5E9, #BAE6FD); }
.cw-step { position: relative; text-align: center; padding: 0 6px; }
.cw-step-num { position: relative; z-index: 1; width: 48px; height: 48px; margin: 0 auto 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 2px solid #0EA5E9; color: #0284C7; font: 800 18px/1 var(--font-heading, "Poppins", system-ui, sans-serif); box-shadow: 0 0 0 6px #F8FAFC; }
.cw-step-title { margin: 0 0 6px; font: 700 16px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-step-text { margin: 0; font-size: 14px; line-height: 1.6; color: #64748B; }

/* Transparenz */
.cw-trust { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(28px, 4vw, 56px); align-items: center; padding: clamp(28px, 5vw, 56px); border-radius: 24px; background: linear-gradient(145deg, #0C1A2E 0%, #0D2744 55%, #0B3354 100%); box-shadow: 0 24px 60px rgba(12,26,46,0.22); }
.cw-trust-label { display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 999px; background: rgba(14,165,233,0.16); color: #7DD3FC; font: 700 11px/1 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .1em; text-transform: uppercase; margin-bottom: 18px; }
.cw-trust-title { margin: 0 0 14px; font: 800 clamp(22px, 3vw, 30px)/1.2 var(--font-heading, "Poppins", system-ui, sans-serif); color: #F8FAFC; letter-spacing: -0.02em; }
.cw-trust-lead { margin: 0; font-size: 15.5px; line-height: 1.7; color: #94A3B8; }
.cw-trust-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.cw-trust-list li { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); color: #E2E8F0; font-size: 14.5px; line-height: 1.55; }

/* Bewerbung */
.cw-apply { display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: clamp(32px, 5vw, 64px); align-items: start; }
.cw-apply-info { padding-top: 8px; }
.cw-apply-list { list-style: none; margin: 0 0 22px; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.cw-apply-list li { display: flex; gap: 12px; align-items: center; font-size: 14.5px; color: #334155; }
.cw-apply-note { margin: 0; padding: 14px 16px; border-radius: 12px; background: #FFFFFF; border: 1px solid #E2E8F0; font-size: 13px; line-height: 1.6; color: #64748B; }
.cw-apply-note a { color: #0284C7; font-weight: 600; }
.cw-next { margin-top: 22px; display: grid; grid-template-columns: minmax(0, 1fr) 150px; align-items: end; gap: 8px; padding: 20px 0 0 20px; border-radius: 18px; background: linear-gradient(160deg, #F0F9FF 0%, #EEF4FB 100%); border: 1px solid #DCEBFA; overflow: hidden; }
.cw-next-text { padding-bottom: 20px; }
.cw-next-h { display: block; margin-bottom: 12px; font: 800 15px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-next-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.cw-next-list li { display: flex; gap: 10px; align-items: flex-start; font-size: 13.5px; line-height: 1.5; color: #475569; }
.cw-next-list li span { width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: #FFFFFF; border: 1.5px solid #7DD3FC; color: #0284C7; font: 800 11px/1 var(--font-heading, "Poppins", system-ui, sans-serif); }
.cw-next-img { display: block; width: 150px; height: auto; mix-blend-mode: multiply; }
.cw-form-card { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 22px; padding: clamp(22px, 4vw, 36px); box-shadow: 0 20px 50px rgba(15,23,42,0.08); }

/* FAQ */
.cw-faq { display: flex; flex-direction: column; gap: 10px; }
.cw-faq-item { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; transition: border-color .2s, box-shadow .2s; }
.cw-faq-item[open] { background: #FFFFFF; border-color: #BAE6FD; box-shadow: 0 6px 18px rgba(14,165,233,0.08); }
.cw-faq-item summary { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 22px; font: 700 15px/1.4 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-faq-item summary::-webkit-details-marker { display: none; }
.cw-faq-plus { position: relative; width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0; background: #F0F9FF; }
.cw-faq-plus::before, .cw-faq-plus::after { content: ''; position: absolute; left: 7.5px; top: 12px; width: 11px; height: 2px; background: #0284C7; border-radius: 2px; }
.cw-faq-plus::after { left: 12px; top: 7.5px; width: 2px; height: 11px; }
.cw-faq-item[open] .cw-faq-plus::after { display: none; }
details.cw-faq-item[open] > summary .cw-faq-plus { transform: none; }
.cw-faq-item p { margin: 0; padding: 0 22px 20px; font-size: 14.5px; line-height: 1.7; color: #475569; }
.cw-faq-item p a { color: #0284C7; font-weight: 600; }

/* Abschluss */
.cw-cta { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: clamp(28px, 5vw, 48px); border-radius: 24px; background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%); box-shadow: 0 20px 50px rgba(2,132,199,0.25); }
.cw-cta-title { margin: 0 0 6px; font: 800 clamp(21px, 2.8vw, 30px)/1.2 var(--font-heading, "Poppins", system-ui, sans-serif); color: #FFFFFF; letter-spacing: -0.02em; }
.cw-cta-text { margin: 0; font-size: 16px; color: rgba(255,255,255,0.85); }

/* Beispiel-Creator-Seite */
.cw-demo { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.7fr); gap: clamp(24px, 4vw, 48px); align-items: center; }
.cw-browser { margin: 0; border-radius: 18px; overflow: hidden; background: #FFFFFF; border: 1px solid #E2E8F0; box-shadow: 0 30px 70px rgba(15,23,42,0.16), 0 4px 14px rgba(15,23,42,0.06); transform: perspective(1600px) rotateY(-3deg); transform-origin: left center; }
.cw-browser-bar { display: flex; align-items: center; gap: 14px; padding: 11px 14px; background: #F1F5F9; border-bottom: 1px solid #E2E8F0; }
.cw-dots { display: inline-flex; gap: 6px; }
.cw-dots i { width: 10px; height: 10px; border-radius: 50%; background: #CBD5E1; }
.cw-dots i:first-child { background: #F87171; } .cw-dots i:nth-child(2) { background: #FBBF24; } .cw-dots i:last-child { background: #34D399; }
.cw-url { flex: 1; min-width: 0; padding: 5px 12px; border-radius: 8px; background: #FFFFFF; border: 1px solid #E2E8F0; font-size: 12px; color: #64748B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cw-mock { position: relative; }
.cw-mock-ribbon { position: absolute; z-index: 3; top: 12px; right: 12px; padding: 5px 11px; border-radius: 999px; background: rgba(15,23,42,0.75); color: #FFFFFF; font: 700 11px/1 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .08em; text-transform: uppercase; }
.cw-mock-hero { position: relative; height: clamp(190px, 24vw, 250px); }
.cw-mock-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cw-mock-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(12,26,46,0) 25%, rgba(12,26,46,0.85) 100%); }
.cw-mock-id { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; gap: 14px; padding: 18px 20px; }
.cw-mock-avatar { width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #7C3AED, #0EA5E9); color: #FFFFFF; font: 800 20px/1 var(--font-heading, "Poppins", system-ui, sans-serif); box-shadow: 0 0 0 3px #FFFFFF; }
.cw-mock-badge { display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px; border-radius: 999px; background: rgba(255,255,255,0.94); color: #6D28D9; font: 800 10px/1 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .06em; text-transform: uppercase; }
.cw-mock-name { display: block; margin-top: 6px; font: 800 clamp(18px, 2.2vw, 22px)/1.2 var(--font-heading, "Poppins", system-ui, sans-serif); color: #FFFFFF; }
.cw-mock-bio { display: block; margin-top: 3px; font-size: 13px; line-height: 1.45; color: rgba(255,255,255,0.85); }
.cw-mock-socials { display: flex; gap: 6px; margin-top: 8px; }
.cw-mock-socials i { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.16); color: #FFFFFF; }
.cw-mock-body { padding: 16px 20px 20px; }
.cw-mock-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
.cw-mock-tags span { padding: 4px 10px; border-radius: 999px; background: #F1F5F9; color: #475569; font-size: 11.5px; font-weight: 600; }
.cw-mock-h { display: block; margin-bottom: 10px; font: 800 14px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-mock-posts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.cw-mock-post { display: flex; flex-direction: column; gap: 4px; padding-bottom: 8px; border-radius: 12px; border: 1px solid #EDE9FE; background: #FFFFFF; overflow: hidden; }
.cw-mock-post-img { display: block; position: relative; aspect-ratio: 16 / 10; background: #EDE9FE; }
.cw-mock-post-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cw-mock-type { margin: 4px 10px 0; color: #6D28D9; font: 700 9.5px/1.2 var(--font-heading, "Poppins", system-ui, sans-serif); letter-spacing: .06em; text-transform: uppercase; }
.cw-mock-title { margin: 0 10px; font: 700 12.5px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; }
.cw-callouts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 18px; }
.cw-callouts li { display: flex; gap: 14px; align-items: flex-start; }
.cw-callouts li b { display: block; font: 700 15.5px/1.3 var(--font-heading, "Poppins", system-ui, sans-serif); color: #0F172A; margin-bottom: 3px; }
.cw-callouts li > span:last-child { font-size: 14px; line-height: 1.6; color: #64748B; }
.cw-callout-num { width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #7C3AED, #0EA5E9); color: #FFFFFF; font: 800 14px/1 var(--font-heading, "Poppins", system-ui, sans-serif); }
.cw-callout-cta { padding-top: 6px; flex-wrap: wrap; align-items: center; gap: 14px 18px !important; }
.cw-link-creators { color: #6D28D9; font-weight: 700; font-size: 14.5px; text-decoration: none; }
.cw-link-creators:hover { text-decoration: underline; }
@media (max-width: 860px) {
  .cw-demo { grid-template-columns: 1fr; }
  .cw-browser { transform: none; }
}
@media (max-width: 560px) {
  .cw-mock-id { padding: 14px; gap: 10px; }
  .cw-mock-avatar { width: 48px; height: 48px; font-size: 16px; }
  .cw-mock-bio { font-size: 12px; }
  .cw-mock-body { padding: 14px; }
  .cw-mock-posts { grid-template-columns: 1fr 1fr; }
  .cw-mock-post:nth-child(3) { display: none; }
  .cw-callout-cta .cw-btn { width: 100%; }
}

@media (max-width: 980px) {
  .cw-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cw-fact:nth-child(3) { box-shadow: none; }
  .cw-types { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cw-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 32px; }
  .cw-steps::before { display: none; }
}
@media (max-width: 860px) {
  .cw-bento { grid-template-columns: 1fr; }
  .cw-card-lg { grid-row: auto; }
  .cw-mini-grid { grid-template-columns: 1fr; }
  .cw-split, .cw-trust, .cw-apply { grid-template-columns: 1fr; }
  .cw-cta { flex-direction: column; align-items: flex-start; }
}
@media (max-width: 560px) {
  .cw-facts { grid-template-columns: 1fr 1fr; padding: 6px; gap: 0; }
  .cw-fact { flex-direction: column; align-items: flex-start; gap: 8px; padding: 14px 12px; border-radius: 0; }
  .cw-fact + .cw-fact { box-shadow: none; }
  .cw-fact:nth-child(n+3) { border-top: 1px solid #EEF2F7; }
  .cw-fact:nth-child(even) { border-left: 1px solid #EEF2F7; }
  .cw-fact-title { font-size: 13.5px; }
  .cw-fact-text { font-size: 12.5px; }
  .cw-types { grid-template-columns: 1fr; gap: 10px; }
  .cw-type { display: grid; grid-template-columns: 38px minmax(0, 1fr); column-gap: 14px; row-gap: 2px; padding: 16px; }
  .cw-type-icon { grid-row: span 2; margin: 0; }
  .cw-checklist { grid-template-columns: 1fr; }
  .cw-steps { grid-template-columns: 1fr; row-gap: 0; text-align: left; }
  .cw-step { display: grid; grid-template-columns: 48px minmax(0, 1fr); column-gap: 16px; text-align: left; padding: 0 0 24px; }
  .cw-step:not(:last-child)::after { content: ''; position: absolute; left: 23px; top: 52px; bottom: 4px; width: 2px; background: #BAE6FD; }
  .cw-step-num { grid-row: span 2; margin: 0; box-shadow: none; }
  .cw-step-title { margin-top: 12px; }
  .cw-card-visual { min-height: 250px; }
  .cw-faq-item summary { padding: 16px 18px; font-size: 14.5px; }
  .cw-faq-item p { padding: 0 18px 18px; }
  .cw-cta .cw-btn { width: 100%; }
  .cw-next { grid-template-columns: minmax(0, 1fr) 104px; padding: 16px 0 0 16px; }
  .cw-next-img { width: 104px; }
}
`;
