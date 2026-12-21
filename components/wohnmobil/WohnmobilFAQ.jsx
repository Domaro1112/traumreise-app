'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionTitle from '@/components/ui/SectionTitle';
import { WOHNMOBIL_FAQ } from '@/lib/wohnmobil-config';

const WRAP = { maxWidth: '1200px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 40px)' };

export default function WohnmobilFAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section style={{ padding: 'clamp(56px, 7vw, 92px) 0', background: '#F8FAFC' }}>
      <div style={WRAP}>
        <SectionTitle label="FAQ" title="Häufige Fragen zum" titleHighlight="Wohnmobil mieten" align="center"
          subtitle="Kurz und klar beantwortet – damit deine erste Camper-Reise entspannt startet." />
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          {WOHNMOBIL_FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.question} style={{ background: '#FFFFFF', borderRadius: '14px', border: '1.5px solid #E2E8F0', marginBottom: '10px', overflow: 'hidden' }}>
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}
                  style={{ width: '100%', minHeight: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, color: '#0F172A', lineHeight: 1.4 }}>
                  <span style={{ flex: 1 }}>{f.question}</span>
                  <ChevronDown size={18} strokeWidth={2} color="#94A3B8" style={{ flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }} />
                </button>
                <div hidden={!isOpen} style={{ padding: '0 20px 18px', fontSize: '14px', color: '#475569', lineHeight: 1.8 }}>{f.answer}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
