'use client';

import Container from '@/components/layout/Container';
import { partners } from '@/data/features';

// active: Liste der im Admin aktiven Partner (getEarningProviders), z. B. ['check24','eurocamp']
export default function PartnerTrustSection({ active = null }) {
  const list = Array.isArray(active)
    ? partners.filter(p => active.some(a => a === p.id || (p.id === 'check24' && String(a).startsWith('check24'))))
    : partners.slice(0, 3);
  if (!list.length) return null;
  return (
    <section
      style={{
        background: '#F8FAFF',
        paddingTop: '64px',
        paddingBottom: '64px',
        borderTop: '1px solid #E2E8F0',
        borderBottom: '1px solid #E2E8F0',
      }}
    >
      <Container>
        <div style={{ textAlign: 'center' }}>
          <p
            style={{
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#94A3B8',
              marginBottom: '20px',
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
            }}
          >
            Buchen über unsere Partner
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '12px 28px',
            }}
          >
            {list.map((p) => (
              <span
                key={p.id}
                style={{
                  fontSize: 'clamp(14px, 2vw, 18px)',
                  fontWeight: 700,
                  color: '#CBD5E1',
                  letterSpacing: p.id === 'skyscanner' ? '-0.5px' : '0',
                  transition: 'color 0.2s',
                  cursor: 'default',
                  fontStyle: p.id === 'trivago' ? 'italic' : 'normal',
                  fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#475569')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#CBD5E1')}
              >
                {p.label}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
