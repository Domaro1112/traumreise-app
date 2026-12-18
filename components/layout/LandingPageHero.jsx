'use client';

import { focusStyle } from '@/lib/hero-config';

/**
 * Shared shell for all landing-page fullscreen heroes.
 *
 * Standardises:
 *   • min-height: clamp(520px, 70vh, 760px)
 *   • background-image, backgroundPosition, backgroundRepeat, backgroundSize
 *   • overlay gradient (desktop + optional mobile override)
 *   • single @media 768px breakpoint for background-position + overlay
 *
 * Content padding / layout is left to each hero component so they stay
 * flexible (some have a form card, some just text + CTA).
 */
export default function LandingPageHero({
  backgroundImage,
  backgroundPosition        = 'center center',
  mobileBackgroundPosition,
  overlayGradient           = 'rgba(15,23,42,0.50)',
  mobileOverlayGradient,
  focus,
  children,
  fadeRgb                   = '248 250 252', // Farbe der Fläche unter dem Kopf (weicher Übergang)
}) {
  const mobilePos     = mobileBackgroundPosition ?? backgroundPosition;
  const mobileOverlay = mobileOverlayGradient    ?? overlayGradient;

  return (
    <>
      <style>{`
        .lp-hero {
          min-height: clamp(520px, 70vh, 760px);
          background-image: url(${backgroundImage});
          background-size: cover;
          background-position: ${backgroundPosition};
          background-repeat: no-repeat;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
        }
        .lp-hero-overlay {
          position: absolute;
          inset: 0;
          background: ${overlayGradient};
          pointer-events: none;
        }
        .lp-hero > :not(.lp-hero-overlay):not(style) {
          position: relative;
          z-index: 2;
        }
        /* Platz für den weichen Übergang unten, damit Text darüber gut lesbar bleibt */
        .lp-hero.hero-fade { padding-bottom: clamp(56px, 9vw, 110px); }
        @media (max-width: 768px) {
          .lp-hero {
            background-position: ${mobilePos};
          }
          .lp-hero-overlay {
            background: ${mobileOverlay};
          }
        }
      `}</style>

      <section className="lp-hero hero-full hero-focus-bg hero-fade" style={{ ...focusStyle(focus), '--hero-fade-rgb': fadeRgb }}>
        <div aria-hidden="true" className="lp-hero-overlay" />
        {children}
      </section>
    </>
  );
}
