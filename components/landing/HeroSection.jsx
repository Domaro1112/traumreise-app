// Titelbild über <picture>: Querformat am Rechner, Hochformat am Handy
import { Gift, Compass, ShieldCheck, Plane, Sparkles } from 'lucide-react';
import Container from '@/components/layout/Container';
import { focusStyle } from '@/lib/hero-config';
import Button from '@/components/ui/Button';
import { trustBadges } from '@/data/features';

const TRUST_ICON_MAP = { Gift, Compass, ShieldCheck };

export default function HeroSection({ focus }) {
  return (
    <section className="hero-fullwidth hero-full hero-home" style={{ ...focusStyle(focus), '--hero-min': '560px', '--hero-pref': '43vw', '--hero-max': '820px' }}>
      {/* ── Background image – full browser width, no container ── */}
      {/* Rechner: Querformat, Ausschnitt über Admin → Hero-Bilder.
          Handy: eigenes Hochformat-Bild – der Affe sitzt unten und zeigt nach oben zum Text. */}
      <picture className="hero-home-pic">
        <source media="(max-width: 600px)" srcSet="/images/hero/apearound-hero-strand-mobil.webp" />
        <img
          src="/images/hero/apearound-hero-strand.webp"
          alt="Strand am Meer – mit ApeAround deine Traumreise finden"
          width={1913}
          height={822}
          fetchPriority="high"
          decoding="async"
          className="hero-focus-img"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
        />
      </picture>

      {/* ── Gradient overlay (text readable left, monkey emerges right) ── */}
      <div
        className="hero-readable"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(4,16,40,0.74) 0%, rgba(4,16,40,0.56) 30%, rgba(4,16,40,0.22) 52%, rgba(4,16,40,0) 70%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* ── Bottom fade into page ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '48px',
          background: 'linear-gradient(to bottom, transparent, #FFFFFF)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* ── Content block – left-aligned ── */}
      <Container
        style={{
          position: 'relative',
          zIndex: 3,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
        }}
        className="hero-home-inner"
      >
        <div style={{ maxWidth: '600px', width: '100%' }}>
          {/* Eyebrow */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 20px',
              borderRadius: '24px',
              background: 'rgba(14,165,233,0.25)',
              border: '1px solid rgba(14,165,233,0.5)',
              backdropFilter: 'blur(8px)',
              marginBottom: '28px',
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '1px',
              color: '#fff',
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
            }}
          >
            <Sparkles size={14} strokeWidth={2} />
            Deine Reiseplanung beginnt hier — kostenlos &amp; ohne Anmeldung
          </div>

          {/* Main heading */}
          <h1
            style={{
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
              fontSize: 'clamp(36px, 5.5vw, 72px)',
              fontWeight: 800,
              margin: '0 0 20px',
              lineHeight: 1.1,
              color: '#fff',
              letterSpacing: '-0.02em',
            }}
          >
            Finde deinen perfekten
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #38BDF8 0%, #06B6D4 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.35))',
              }}
            >
              Traumurlaub
            </span>
          </h1>

          {/* Subtitle */}
          <p
            className="hero-lead"
            style={{
              fontSize: 'clamp(16px, 2vw, 20px)',
              color: 'rgba(255,255,255,0.92)',
              lineHeight: 1.75,
              marginBottom: '44px',
              fontWeight: 400,
              maxWidth: '520px',
            }}
          >
            Wir finden in wenigen Minuten deine Reiseziele, Hotels und Erlebnisse,
            die wirklich zu dir passen.
          </p>

          {/* CTA buttons */}
          <div
            style={{
              display: 'flex',
              gap: '16px',
              flexWrap: 'wrap',
              marginBottom: '48px',
            }}
          >
            <Button href="#reiseplaner" size="lg">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plane size={18} strokeWidth={2} />
                Traumurlaub finden
              </span>
            </Button>
            <Button
              href="/so-funktionierts"
              size="lg"
              style={{
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(8px)',
                border: '1.5px solid rgba(255,255,255,0.35)',
                color: '#fff',
                boxShadow: 'none',
              }}
            >
              Dein Weg zum Traumurlaub
            </Button>
          </div>

          {/* Trust badges */}
          <div
            className="hero-badges"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(20px, 4vw, 48px)',
              flexWrap: 'wrap',
            }}
          >
            {trustBadges.map((badge) => {
              const Icon = TRUST_ICON_MAP[badge.icon];
              return (
                <div
                  key={badge.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    color: 'rgba(255,255,255,0.88)',
                    fontWeight: 500,
                  }}
                >
                  {Icon && <Icon size={17} strokeWidth={2} color="rgba(255,255,255,0.88)" />}
                  {badge.label}
                </div>
              );
            })}
          </div>
        </div>
      </Container>
      {/* Am Handy liegt der Text über dem ganzen Bild → gleichmäßig von oben abdunkeln */}
      <style>{`
        /* Der Bereich wächst mit dem Inhalt – nichts wird oben oder unten abgeschnitten.
           Unten bleibt Platz für die überlappende Reisefinder-Karte (-40 px). */
        .hero-full.hero-home { height: auto !important; min-height: 560px; display: flex; align-items: center; }
        .hero-home-inner { padding-top: 112px !important; padding-bottom: 96px !important; }
        @media (min-width: 769px) {
          .hero-full.hero-home { min-height: clamp(var(--hero-min, 560px), var(--hero-pref, 43vw), var(--hero-max, 820px)) !important; }
        }
        @media (max-width: 768px) {
          .hero-home-inner { padding-top: 100px !important; padding-bottom: 84px !important; }
          .hero-readable { background: linear-gradient(180deg, rgba(4,16,40,0.66) 0%, rgba(4,16,40,0.48) 55%, rgba(4,16,40,0.30) 100%) !important; }
        }
        /* Handy: Hochformat-Bild unten in voller Breite, darüber der Himmel als Fläche.
           Der Text steht im Himmel, der Affe sitzt darunter und zeigt nach oben zum Text. */
        @media (max-width: 600px) {
          .hero-full.hero-home { background: linear-gradient(90deg, #499BEC 0%, #3193E6 50%, #1C87DF 100%); }
          .hero-home-pic img.hero-focus-img { top: auto !important; bottom: 0 !important; height: auto !important; object-fit: contain !important; object-position: 50% 100% !important; -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 14%); mask-image: linear-gradient(180deg, transparent 0%, #000 14%); }
          .hero-readable { background: linear-gradient(180deg, rgba(4,16,40,0.55) 0%, rgba(4,16,40,0.38) 40%, rgba(4,16,40,0.08) 62%, rgba(4,16,40,0) 75%) !important; }
          .hero-badges { display: none !important; }
          .hero-home-inner { padding-bottom: 104vw !important; }
        }
      `}</style>
    </section>
  );
}
