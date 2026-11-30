'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { mainNav } from '@/data/navigation';
import Container from '@/components/layout/Container';

export default function Header() {
  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          boxShadow: scrolled ? '0 4px 20px rgba(15,23,42,0.06)' : 'none',
          transition: 'box-shadow 0.3s ease',
        }}
      >
        <Container>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: '80px',
              padding: '7px 0',
            }}
          >
            {/* Logo */}
            <Link
              href="/"
              aria-label="Zur Startseite"
              style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}
            >
              <Image
                src="/images/logo/apearound-logo.png"
                alt="apearound.de – Deine Reise. Dein Abenteuer."
                width={1600}
                height={536}
                loading="eager"
                fetchPriority="high"
                style={{
                  height: 'clamp(48px, 6.5vw, 62px)',
                  width: 'auto',
                  display: 'block',
                  objectFit: 'contain',
                }}
              />
            </Link>

            {/* Desktop Nav */}
            <nav className="hide-mobile ape-main-nav" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              {mainNav.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#0EA5E9' : '#334155',
                      background: isActive ? '#EFF6FF' : 'transparent',
                      textDecoration: 'none',
                      transition: 'color 0.15s, background 0.15s',
                      whiteSpace: 'nowrap',
                      fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.color = '#0EA5E9';
                        e.currentTarget.style.background = '#EFF6FF';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.color = '#334155';
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* CTA + Hamburger */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Menü öffnen"
                className="show-mobile ape-nav-toggle"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  border: '1.5px solid #E2E8F0',
                  background: '#F8FAFF',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  padding: '0',
                }}
              >
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    style={{
                      display: 'block',
                      width: '18px',
                      height: '2px',
                      background: '#0F172A',
                      borderRadius: '2px',
                      transition: 'all 0.3s',
                      transform:
                        mobileOpen
                          ? i === 0 ? 'rotate(45deg) translateY(7px)' : i === 2 ? 'rotate(-45deg) translateY(-7px)' : 'scaleX(0)'
                          : 'none',
                      opacity: mobileOpen && i === 1 ? 0 : 1,
                    }}
                  />
                ))}
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99,
            background: 'rgba(255,255,255,0.98)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: '8px',
            padding: '96px 24px 40px',
            overflowY: 'auto',
          }}
        >
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                fontSize: '20px',
                fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                fontWeight: 700,
                color: '#0F172A',
                textDecoration: 'none',
                padding: '14px 24px',
                width: '100%',
                maxWidth: '520px',
                boxSizing: 'border-box',
                textAlign: 'center',
                borderRadius: '14px',
                border: '1.5px solid #E2E8F0',
                marginBottom: '8px',
                background: '#F8FAFF',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {/* Bis 1239 px passt die Hauptnavigation nicht in eine Zeile → Menü-Knopf zeigen */}
      <style>{`
        @media (max-width: 1239px) {
          .ape-main-nav { display: none !important; }
          .ape-nav-toggle { display: flex !important; }
        }
      `}</style>
    </>
  );
}
