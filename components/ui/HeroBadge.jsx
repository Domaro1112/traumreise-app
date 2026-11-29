// Kleines schwebendes Info-Kärtchen am Rand eines runden Hero-Bildes
// (Kontakt- und Creator-Seite). Position kommt über className von der Seite.

const ICONS = {
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle cx="12" cy="13" r="3.5" /></>,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
};

export default function HeroBadge({ icon = 'star', title, text, className = '' }) {
  return (
    <div className={`hero-badge ${className}`} aria-hidden="true">
      <span className="hero-badge-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[icon]}
        </svg>
      </span>
      <span className="hero-badge-text">
        <strong>{title}</strong>
        <small>{text}</small>
      </span>

      <style>{`
        .hero-badge {
          position: absolute; z-index: 3;
          display: flex; align-items: center; gap: 10px;
          padding: 9px 14px 9px 9px; border-radius: 16px;
          background: rgba(255,255,255,0.96);
          border: 1px solid rgba(255,255,255,0.7);
          box-shadow: 0 12px 32px rgba(2,8,23,0.30), 0 2px 6px rgba(2,8,23,0.12);
          backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
          animation: heroBadgeFloat 5s ease-in-out infinite;
          white-space: nowrap;
        }
        .hero-badge-icon {
          flex-shrink: 0; width: 34px; height: 34px; border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%); color: #FFFFFF;
          box-shadow: 0 4px 12px rgba(14,165,233,0.35);
        }
        .hero-badge-text { display: flex; flex-direction: column; line-height: 1.2; }
        .hero-badge-text strong { font-family: var(--font-heading, "Poppins", system-ui, sans-serif); font-size: 13.5px; font-weight: 800; color: #0F172A; }
        .hero-badge-text small { font-size: 11.5px; color: #64748B; font-weight: 500; margin-top: 2px; }
        .hero-badge-delay { animation-delay: -2.5s; }
        @keyframes heroBadgeFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @media (prefers-reduced-motion: reduce) { .hero-badge { animation: none; } }
        /* Gruppe: am Computer schweben die Kärtchen am Bildrand, auf dem Handy stehen sie ordentlich darunter */
        .hero-badges { display: contents; }
        @media (max-width: 900px) {
          .hero-badges { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 18px; position: relative; z-index: 3; }
          .hero-badges .hero-badge { position: static; animation: none; }
          .hero-badge { padding: 7px 12px 7px 7px; gap: 8px; border-radius: 14px; }
          .hero-badge-icon { width: 28px; height: 28px; border-radius: 9px; }
          .hero-badge-icon svg { width: 15px; height: 15px; }
          .hero-badge-text strong { font-size: 12px; }
          .hero-badge-text small { font-size: 10.5px; }
        }
      `}</style>
    </div>
  );
}
