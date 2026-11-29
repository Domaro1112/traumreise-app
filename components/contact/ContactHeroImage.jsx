import HeroBadge from '@/components/ui/HeroBadge';

// Hero-Bild der Kontaktseite: Affe mit Headset im Reisebüro, im Kreis mit Leuchteffekt.
// Die Info-Kärtchen sitzen bewusst auf Schreibtisch und Laptop – Gesicht und Hand bleiben frei.
export default function ContactHeroImage() {
  return (
    <div className="kt-hero-image">
      <div className="kt-hero-circle">
        <img
          src="/images/contact/kontakt-hero.jpg"
          alt="Freundlicher Affe mit Headset winkt am Schreibtisch mit Laptop, Postkarten und Brief"
          width={900}
          height={900}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="hero-badges">
        <HeroBadge icon="clock" title="1–3 Werktage" text="bis zur Antwort" className="kt-badge-1" />
        <HeroBadge icon="heart" title="Persönlich" text="Jede Nachricht wird gelesen" className="kt-badge-2 hero-badge-delay" />
      </div>

      <style>{`
        .kt-hero-image { position: relative; width: 100%; max-width: 340px; }
        .kt-hero-circle { width: 100%; aspect-ratio: 1 / 1; border-radius: 50%; overflow: hidden; border: 4px solid rgba(56,189,248,0.25); box-shadow: 0 24px 80px rgba(14,165,233,0.28), 0 0 0 12px rgba(14,165,233,0.06); background: #0D2744; }
        .kt-hero-circle img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .kt-badge-1 { left: -34px; bottom: 6%; }
        .kt-badge-2 { right: -44px; top: 62%; }
        @media (max-width: 900px) {
          .kt-hero-image { max-width: 340px; margin: 0 auto; }
          .kt-hero-circle { max-width: 270px; margin: 0 auto; }
        }
        @media (max-width: 400px) {
          .kt-hero-circle { max-width: 240px; }
        }
      `}</style>
    </div>
  );
}
