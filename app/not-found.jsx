import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';

export const metadata = {
  title: 'Seite nicht gefunden | ApeAround',
  description: 'Diese Seite gibt es leider nicht (mehr). Entdecke stattdessen Reiseziele, Reisetipps und deinen Traumurlaub auf ApeAround.',
  robots: { index: false, follow: true },
};

const LINKS = [
  { href: '/reiseziele',                   emoji: '🌍', title: 'Reiseziele',                text: 'Länder, Regionen und Städte entdecken' },
  { href: '/so-funktionierts',             emoji: '🧭', title: 'Dein Weg zum Traumurlaub', text: 'In wenigen Schritten zur passenden Reise' },
  { href: '/reiseblog',                    emoji: '📖', title: 'Reiseblog',                 text: 'Tipps, Guides und Inspiration' },
  { href: '/campingurlaub',                emoji: '🏕️', title: 'Campingurlaub',             text: 'Plätze, Regionen und Packliste' },
  { href: '/mietwagen',                    emoji: '🚗', title: 'Mietwagen',                 text: 'Preise vergleichen und sparen' },
  { href: '/urlaub-fuer-alleinerziehende', emoji: '🏖️', title: 'Alleinerziehende',          text: 'Urlaub, der zu euch passt' },
];

const heading = { fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main style={{ background: 'linear-gradient(180deg, #F0F9FF 0%, #FFFFFF 55%)' }}>
        <Container>
          <section className="nf-hero">
            <div className="nf-text">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', background: 'rgba(14,165,233,0.10)', color: '#0284C7', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '18px' }}>
                Fehler 404
              </div>
              <h1 style={{ ...heading, fontSize: 'clamp(30px, 5vw, 48px)', fontWeight: 800, color: '#0F172A', lineHeight: 1.15, margin: '0 0 16px' }}>
                Hier ist unser Affe <span style={{ color: '#0EA5E9' }}>falsch abgebogen</span>.
              </h1>
              <p style={{ fontSize: '17px', color: '#475569', lineHeight: 1.7, margin: '0 0 28px', maxWidth: '520px' }}>
                Die Seite, die du suchst, gibt es nicht oder nicht mehr. Vielleicht hat sich die Adresse geändert,
                oder der Link war nicht ganz richtig. Kein Grund zur Sorge – dein nächstes Reiseziel ist trotzdem nur einen Klick entfernt.
              </p>
              <div className="nf-buttons">
                <Link href="/" className="nf-btn nf-btn-primary">Zur Startseite</Link>
                <Link href="/reiseziele" className="nf-btn nf-btn-secondary">Reiseziele ansehen</Link>
              </div>
            </div>
            <div className="nf-image">
              <img src="/images/404/affe-404.jpg" alt="Entspannter Affe mit Sonnenbrille am Strand" width={800} height={800} />
              <span className="nf-badge" aria-hidden="true">404</span>
            </div>
          </section>

          <section style={{ padding: '8px 0 88px' }}>
            <h2 style={{ ...heading, fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: '0 0 18px', textAlign: 'center' }}>
              Wohin soll die Reise gehen?
            </h2>
            <div className="nf-grid">
              {LINKS.map(l => (
                <Link key={l.href} href={l.href} className="nf-card">
                  <span className="nf-emoji" aria-hidden="true">{l.emoji}</span>
                  <span>
                    <span className="nf-card-title">{l.title}</span>
                    <span className="nf-card-text">{l.text}</span>
                  </span>
                </Link>
              ))}
            </div>
            <p style={{ textAlign: 'center', fontSize: '14px', color: '#64748B', margin: '28px 0 0' }}>
              Du glaubst, hier fehlt etwas? <Link href="/kontakt" style={{ color: '#0284C7', fontWeight: 600 }}>Sag uns Bescheid</Link>.
            </p>
          </section>
        </Container>
      </main>
      <Footer />

      <style>{`
        .nf-hero { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 48px; align-items: center; padding: 140px 0 56px; }
        .nf-image { position: relative; justify-self: center; width: 100%; max-width: 380px; aspect-ratio: 1; }
        .nf-image img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; box-shadow: 0 24px 70px rgba(14,165,233,0.22); display: block; }
        .nf-badge { position: absolute; right: 2%; bottom: 6%; padding: 10px 18px; border-radius: 16px; background: #0F172A; color: #FFFFFF; font-family: var(--font-heading, "Poppins", system-ui, sans-serif); font-weight: 800; font-size: 26px; box-shadow: 0 10px 30px rgba(15,23,42,0.25); transform: rotate(-6deg); }
        .nf-buttons { display: flex; gap: 12px; flex-wrap: wrap; }
        .nf-btn { display: inline-flex; align-items: center; justify-content: center; padding: 14px 26px; border-radius: 14px; font-weight: 700; font-size: 15px; text-decoration: none; font-family: var(--font-heading, "Poppins", system-ui, sans-serif); transition: transform 0.15s, box-shadow 0.15s; }
        .nf-btn-primary { background: linear-gradient(135deg, #0EA5E9, #06B6D4); color: #FFFFFF; box-shadow: 0 6px 22px rgba(14,165,233,0.35); }
        .nf-btn-secondary { background: #FFFFFF; color: #0F172A; border: 1.5px solid #E2E8F0; }
        .nf-btn:hover { transform: translateY(-1px); }
        .nf-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .nf-card { display: flex; gap: 14px; align-items: center; padding: 18px; border-radius: 16px; background: #FFFFFF; border: 1.5px solid #E2E8F0; text-decoration: none; transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s; }
        .nf-card:hover { border-color: #7DD3FC; box-shadow: 0 8px 24px rgba(14,165,233,0.12); transform: translateY(-2px); }
        .nf-emoji { flex-shrink: 0; width: 46px; height: 46px; border-radius: 12px; background: #F0F9FF; display: flex; align-items: center; justify-content: center; font-size: 22px; }
        .nf-card-title { display: block; font-weight: 700; color: #0F172A; font-size: 15px; margin-bottom: 2px; }
        .nf-card-text { display: block; color: #64748B; font-size: 13px; line-height: 1.45; }
        @media (max-width: 900px) { .nf-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 760px) {
          .nf-hero { grid-template-columns: 1fr; gap: 28px; padding: 112px 0 40px; text-align: center; }
          .nf-image { order: -1; max-width: 240px; }
          .nf-badge { font-size: 20px; padding: 8px 14px; }
          .nf-text p { margin-left: auto !important; margin-right: auto !important; }
          .nf-buttons { justify-content: center; flex-direction: column; }
          .nf-btn { width: 100%; }
        }
        @media (max-width: 520px) { .nf-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
