'use client';

import Link from 'next/link';
import { List, Plane, Sparkles, ArrowRight, Images } from 'lucide-react';
import DestinationGallery from '@/components/destinations/DestinationGallery';

import { specificPlace } from '@/lib/blog-topic';

// Sammelbegriffe wie „Weltweit“ oder „Europa“ sind kein Reiseziel – dann allgemein formulieren
const GENERIC_DESTINATIONS = /^(global|allgemein|diverse|verschiedene|mehrere|alle|überall|reisen)$/i;
const isSpecificDestination = d => typeof d === 'string' && d.trim().length > 1 && !!specificPlace(d) && !GENERIC_DESTINATIONS.test(d.trim());

// Bildergalerie: auf dem Computer hier in der Seitenleiste unter „Passende Reiseziele“,
// auf Handy/Tablet im Artikel selbst (die Seitenleiste erscheint erst ab 1024 px).
export default function ArticleSidebar({ tableOfContents, destination, relatedDestinations = [], galleryImages = [], creatorBox = null, offerBox = null }) {
  const specific = isSpecificDestination(destination);

  return (
    <>
    <aside className="article-sidebar-desktop">

      {/* Angebot ganz oben – sofort sichtbar, ohne bis ans Ende zu scrollen */}
      {offerBox}

      {/* Sticky: nur das Inhaltsverzeichnis */}
      {tableOfContents?.length > 0 && (
        <div className="article-toc-sticky">
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px',
              }}
            >
              <List size={16} strokeWidth={2} color="#0EA5E9" />
              <span
                style={{
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  color: '#64748B',
                }}
              >
                Inhaltsverzeichnis
              </span>
            </div>

            <nav>
              <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {tableOfContents.map((item, i) => {
                  const isString = typeof item === 'string';
                  const label = isString ? item : item.label;
                  const id = isString ? `section-${i + 1}` : item.id;
                  if (!label) return null;
                  return (
                    <li key={id || i}>
                      <a
                        href={`#${id}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 500,
                          color: '#475569',
                          textDecoration: 'none',
                          transition: 'background 0.15s, color 0.15s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#F0F9FF';
                          e.currentTarget.style.color = '#0284C7';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = '#475569';
                        }}
                      >
                        <span
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: '#EFF6FF',
                            border: '1px solid #BFDBFE',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#0EA5E9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                          }}
                        >
                          {i + 1}
                        </span>
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        </div>
      )}

      {/* Normal-Flow: CTA und Share scrollen mit der Seite */}
      <div className="article-sidebar-normal">

        <div
          style={{
            background: 'linear-gradient(135deg, #0C1A3A 0%, #0B3D6B 50%, #0EA5E9 100%)',
            borderRadius: '16px',
            padding: '28px 24px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(14,165,233,0.25)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Sparkles size={22} strokeWidth={2} color="#FFFFFF" />
          </div>

          <div
            style={{
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
              fontSize: '16px',
              fontWeight: 700,
              color: '#FFFFFF',
              marginBottom: '8px',
              lineHeight: 1.25,
            }}
          >
            Deine Traumreise planen
          </div>

          <p
            style={{
              fontSize: '13px',
              color: 'rgba(255,255,255,0.72)',
              lineHeight: 1.6,
              marginBottom: '20px',
            }}
          >
            {specific
              ? <>Lust auf {destination}? Unser Reisefinder zeigt dir in 2 Minuten, welche Reiseziele wirklich zu dir passen – mit Kostenschätzung und Reiseplan.</>
              : <>Unser Reisefinder zeigt dir in 2 Minuten, welche Reiseziele wirklich zu dir passen – mit Kostenschätzung und Reiseplan.</>}
          </p>

          <Link
            href="/#reiseplaner"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '13px 20px',
              borderRadius: '12px',
              background: '#FFFFFF',
              color: '#0284C7',
              fontSize: '14px',
              fontWeight: 700,
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            }}
          >
            <Plane size={15} strokeWidth={2.5} />
            Reisefinder starten
            <ArrowRight size={14} strokeWidth={2.5} />
          </Link>

          <p
            style={{
              marginTop: '10px',
              fontSize: '11px',
              color: 'rgba(255,255,255,0.50)',
            }}
          >
            Kostenlos · Keine Anmeldung
          </p>
        </div>

        <div
          style={{
            background: '#F8FAFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            padding: '20px 24px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '13px',
              color: '#64748B',
              marginBottom: '12px',
              fontWeight: 500,
            }}
          >
            Diesen Guide teilen
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            {[
              { label: 'Kopieren', href: '#' },
              { label: 'WhatsApp', href: 'https://wa.me/?text=' },
            ].map((s) => (
              <span
                key={s.label}
                style={{
                  padding: '7px 14px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: '1.5px solid #E2E8F0',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {/* ── Tipp von ApeAround ───────────────────────────────────────────── */}
        <div
          style={{
            background: '#FFFBEB',
            border: '1px solid #FDE68A',
            borderRadius: '16px',
            padding: '18px 20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}>
            <span style={{ fontSize: '16px', lineHeight: 1 }}>💡</span>
            <span
              style={{
                fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.8px',
                color: '#92400E',
              }}
            >
              Tipp von ApeAround
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#78350F', lineHeight: 1.65, margin: 0 }}>
            Speichere dir diesen Guide und vergleiche vor der Buchung immer mehrere Angebote.
          </p>
        </div>

        {/* ── Passende Reiseziele ──────────────────────────────────────────── */}
        {/* Creator-Beiträge als kleine Vorschau (auf Handy/Tablet im Artikel selbst) */}
        {creatorBox}

        {relatedDestinations.length > 0 && (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '20px 24px',
              boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Plane size={15} strokeWidth={2} color="#0EA5E9" />
              <span
                style={{
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  color: '#64748B',
                }}
              >
                Passende Reiseziele
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {relatedDestinations.map(dest => (
                <div
                  key={dest.slug}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: '#F8FAFF',
                    border: '1px solid #E2E8F0',
                    gap: '12px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0F172A',
                      lineHeight: 1.3,
                    }}
                  >
                    {dest.name}
                  </span>
                  <Link
                    href={`/reiseziele/${dest.slug}`}
                    style={{
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#0284C7',
                      textDecoration: 'none',
                      padding: '5px 10px',
                      borderRadius: '8px',
                      background: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Ansehen
                    <ArrowRight size={11} strokeWidth={2.5} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Bildergalerie ─────────────────────────────────────────────────── */}
        {galleryImages.length > 0 && (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '20px 22px',
              boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Images size={16} strokeWidth={2} color="#0EA5E9" />
              <span
                style={{
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  color: '#64748B',
                }}
              >
                Bildergalerie
              </span>
            </div>
            <DestinationGallery images={galleryImages} columns="1fr 1fr" />
          </div>
        )}

      </div>
    </aside>

    </>
  );
}
