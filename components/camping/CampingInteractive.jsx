'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, Check, Download, RotateCcw } from 'lucide-react';
import SectionTitle from '@/components/ui/SectionTitle';
import { CAMPING_PACKLIST, CAMPING_FAQ } from '@/lib/camping-config';

const WRAP = { maxWidth: '1200px', margin: '0 auto', padding: '0 clamp(16px, 4vw, 40px)' };
const KEY = 'apearound-camping-packliste';

// ── 6. Packliste ───────────────────────────────────────────────────────────
export function CampingPacklist() {
  const [done, setDone] = useState({});

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setDone(JSON.parse(raw)); } catch { /* ohne Speicher */ }
  }, []);

  const toggle = (item) => {
    setDone(prev => {
      const next = { ...prev, [item]: !prev[item] };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ohne Speicher */ }
      return next;
    });
  };
  const reset = () => { setDone({}); try { localStorage.removeItem(KEY); } catch { /* ohne Speicher */ } };

  const total = CAMPING_PACKLIST.reduce((n, g) => n + g.items.length, 0);
  const count = Object.values(done).filter(Boolean).length;

  return (
    <section id="packliste" style={{ padding: 'clamp(56px, 7vw, 92px) 0', background: '#F8FAFC' }}>
      <div style={WRAP}>
        <SectionTitle label="Checkliste" title="Camping-Packliste" titleHighlight="zum Abhaken"
          subtitle="Das Wichtigste für deinen Campingurlaub – direkt hier abhaken oder als PDF zum Ausdrucken herunterladen." align="center" />

        <div className="camp-pack-bar">
          <div style={{ flex: 1, minWidth: '180px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>{count} von {total} eingepackt</div>
            <div style={{ height: '8px', borderRadius: '8px', background: '#E2E8F0', overflow: 'hidden' }}>
              <div style={{ width: `${(count / total) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #0EA5E9, #22C55E)', transition: 'width .25s ease' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <a href="/downloads/apearound-camping-packliste.pdf" download className="camp-pack-tool camp-pack-pdf"><Download size={15} /> PDF herunterladen</a>
            <button type="button" onClick={reset} className="camp-pack-tool"><RotateCcw size={15} /> Zurücksetzen</button>
          </div>
          <a href="/koffer-gepaeck#camping" style={{ fontSize: '13px', fontWeight: 600, color: '#0284C7', textDecoration: 'none' }}>Packsäcke &amp; Reisetaschen fürs Camping →</a>
        </div>

        <div className="camp-pack-grid">
          {CAMPING_PACKLIST.map(g => (
            <div key={g.group} className="camp-pack-group">
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 12px' }}>{g.group}</h3>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '4px' }}>
                {g.items.map(item => {
                  const on = !!done[item];
                  return (
                    <li key={item}>
                      <button type="button" onClick={() => toggle(item)} aria-pressed={on} className="camp-pack-item" data-on={on ? '1' : '0'}>
                        <span className="camp-pack-box">{on && <Check size={13} strokeWidth={3.2} color="#FFFFFF" />}</span>
                        <span>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .camp-pack-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; max-width: 980px; margin: 0 auto 22px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 16px; padding: 16px 20px; }
        .camp-pack-tool { display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; border-radius: 10px; border: 1.5px solid #E2E8F0; background: #FFFFFF; color: #334155; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; }
        .camp-pack-tool:hover { border-color: #0EA5E9; color: #0284C7; }
        .camp-pack-pdf { background: #0EA5E9; border-color: #0EA5E9; color: #FFFFFF; text-decoration: none; }
        .camp-pack-pdf:hover { background: #0284C7; border-color: #0284C7; color: #FFFFFF; }
        @media (max-width: 480px) { .camp-pack-bar > div:last-child { width: 100%; } .camp-pack-tool { flex: 1; justify-content: center; } }
        .camp-pack-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 16px; max-width: 980px; margin: 0 auto; }
        .camp-pack-group { background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 16px; padding: 18px 16px; }
        .camp-pack-item { width: 100%; display: flex; align-items: flex-start; gap: 10px; padding: 7px 6px; border: none; background: none; text-align: left; font-family: inherit; font-size: 14px; color: #334155; line-height: 1.45; cursor: pointer; border-radius: 8px; }
        .camp-pack-item:hover { background: #F1F5F9; }
        .camp-pack-item[data-on="1"] { color: #94A3B8; text-decoration: line-through; }
        .camp-pack-box { flex-shrink: 0; width: 20px; height: 20px; border-radius: 6px; border: 2px solid #CBD5E1; display: inline-flex; align-items: center; justify-content: center; margin-top: 0; }
        .camp-pack-item[data-on="1"] .camp-pack-box { background: #22C55E; border-color: #22C55E; }
      `}</style>
    </section>
  );
}

// ── 9. FAQ ─────────────────────────────────────────────────────────────────
export function CampingFAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section style={{ padding: 'clamp(56px, 7vw, 92px) 0', background: '#FFFFFF' }}>
      <div style={WRAP}>
        <SectionTitle label="FAQ" title="Häufige Fragen zum" titleHighlight="Campingurlaub" align="center"
          subtitle="Kurz und klar beantwortet – damit du entspannt planen kannst." />
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          {CAMPING_FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.question} style={{ background: '#FFFFFF', borderRadius: '14px', border: '1.5px solid #E2E8F0', marginBottom: '10px', overflow: 'hidden' }}>
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: 700, color: '#0F172A', lineHeight: 1.4 }}>
                  <span style={{ flex: 1 }}>{f.question}</span>
                  <ChevronDown size={18} strokeWidth={2} color="#94A3B8" style={{ flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }} />
                </button>
                {isOpen && <div style={{ padding: '0 20px 18px', fontSize: '14px', color: '#475569', lineHeight: 1.8 }}>{f.answer}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
