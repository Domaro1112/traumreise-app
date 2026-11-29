// Hero-Bild der Kontaktseite: Affe mit Headset im Reisebüro, im Kreis mit Leuchteffekt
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
      <span className="kt-hero-chip kt-hero-chip-1" aria-hidden="true">💬 Antwort in 1–3 Werktagen</span>
      <span className="kt-hero-chip kt-hero-chip-2" aria-hidden="true">✉️ Wir lesen alles</span>

      <style>{`
        .kt-hero-image { position: relative; width: 100%; max-width: 340px; }
        .kt-hero-circle { width: 100%; aspect-ratio: 1 / 1; border-radius: 50%; overflow: hidden; border: 4px solid rgba(56,189,248,0.25); box-shadow: 0 24px 80px rgba(14,165,233,0.28), 0 0 0 12px rgba(14,165,233,0.06); background: #0D2744; }
        .kt-hero-circle img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .kt-hero-chip { position: absolute; padding: 9px 15px; border-radius: 999px; background: #FFFFFF; color: #0F172A; font-size: 13px; font-weight: 700; white-space: nowrap; box-shadow: 0 10px 30px rgba(2,8,23,0.35); font-family: var(--font-heading, "Poppins", system-ui, sans-serif); }
        .kt-hero-chip-1 { left: -22px; bottom: 14%; transform: rotate(-4deg); }
        .kt-hero-chip-2 { right: -12px; top: 9%; transform: rotate(4deg); }
        @media (max-width: 900px) {
          .kt-hero-image { max-width: 290px; margin: 0 auto; }
          .kt-hero-chip { font-size: 12px; padding: 8px 13px; }
          .kt-hero-chip-1 { left: -8px; }
          .kt-hero-chip-2 { right: -6px; }
        }
        @media (max-width: 380px) {
          .kt-hero-image { max-width: 250px; }
        }
      `}</style>
    </div>
  );
}
