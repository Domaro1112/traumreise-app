'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { startNavProgress } from '@/components/layout/NavigationProgress';
import {
  Sparkles, Plane, ChevronRight, ChevronLeft, ShieldCheck,
} from 'lucide-react';
import Container from '@/components/layout/Container';
import TravelFunnelLoading from '@/components/funnel/TravelFunnelLoading';
import { BUDGET_MAP, DURATION_MAP } from '@/lib/travel/affiliateUrls';
import KiPrivacyHint from '@/components/finder/KiPrivacyHint';

// ── Image library ─────────────────────────────────────────────────────────────
const IMG = {
  beach:    '/images/funnel/cards/beach.jpg',
  mountain: '/images/funnel/cards/mountain.jpg',
  nature:   '/images/funnel/cards/nature.jpg',
  luxury:   '/images/funnel/cards/luxury.jpg',
  city:     '/images/funnel/cards/city.jpg',
  culture:  '/images/funnel/cards/culture.jpg',
  family:   '/images/funnel/cards/family.jpg',
  romance:  '/images/funnel/cards/romance.jpg',
  party:    '/images/funnel/cards/party.jpg',
  spring:   '/images/funnel/cards/spring.jpg',
  autumn:   '/images/funnel/cards/autumn.jpg',
  winter:   '/images/funnel/cards/winter.jpg',
  world:    '/images/funnel/cards/world.jpg',
  backpack: '/images/funnel/cards/backpack.jpg',
  hotel:    '/images/funnel/cards/hotel.jpg',
  resort:   '/images/funnel/cards/resort.jpg',
  relax:    '/images/funnel/cards/relax.jpg',
  wellness: '/images/funnel/cards/wellness.jpg',
  active:   '/images/funnel/cards/active.jpg',
};

const OVERLAY = 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0.65) 100%)';

// ── Option data ───────────────────────────────────────────────────────────────
const MOODS = [
  { id: 'relax',     label: 'Entspannung', bg: '#0369A1', img: IMG.relax },
  { id: 'adventure', label: 'Abenteuer',   bg: '#166534', img: IMG.mountain },
  { id: 'luxury',    label: 'Luxus',       bg: '#92400E', img: IMG.luxury },
  { id: 'family',    label: 'Familie',     bg: '#9A3412', img: IMG.family },
  { id: 'romance',   label: 'Romantik',    bg: '#9D174D', img: IMG.romance },
  { id: 'culture',   label: 'Kultur',      bg: '#7C2D12', img: IMG.culture },
  { id: 'nature',    label: 'Natur',       bg: '#064E3B', img: IMG.nature },
  { id: 'party',     label: 'Party',       bg: '#4C1D95', img: IMG.party },
  { id: 'beach',     label: 'Strand',      bg: '#0C4A6E', img: IMG.beach },
  { id: 'wellness',  label: 'Wellness',    bg: '#1E3A5F', img: IMG.wellness },
  { id: 'city',      label: 'Städtetrip',  bg: '#1E293B', img: IMG.city },
  { id: 'active',    label: 'Aktivurlaub', bg: '#7F1D1D', img: IMG.active },
];

const SEASONS = [
  { id: 'spring', label: 'Frühling', bg: '#14532D', img: IMG.spring },
  { id: 'summer', label: 'Sommer',   bg: '#0C4A6E', img: IMG.beach },
  { id: 'autumn', label: 'Herbst',   bg: '#78350F', img: IMG.autumn },
  { id: 'winter', label: 'Winter',   bg: '#1E3A5F', img: IMG.winter },
  { id: 'flex',   label: 'Flexibel', bg: '#312E81', img: IMG.world },
];

const BUDGETS = [
  { id: 'budget',  label: 'Sparsam',      sub: 'ca. 100–500 €',     bg: '#14532D', img: IMG.backpack },
  { id: 'mid',     label: 'Mittelklasse', sub: 'ca. 500–1.500 €',   bg: '#0369A1', img: IMG.hotel },
  { id: 'comfort', label: 'Komfort',      sub: 'ca. 1.500–5.000 €', bg: '#5B21B6', img: IMG.resort },
  { id: 'luxury',  label: 'Luxus',        sub: 'ab 5.000 €',        bg: '#78350F', img: IMG.luxury },
  { id: 'open',    label: 'Flexibel',     sub: 'Budget offen',      bg: '#0C4A6E', img: IMG.world },
];

const DURATIONS = [
  { id: 'short_trip', label: 'Kurztrip',    sub: '2–4 Tage',      bg: '#1E293B', img: IMG.city },
  { id: 'one_week',   label: 'Eine Woche',  sub: '5–8 Tage',      bg: '#0369A1', img: IMG.beach },
  { id: 'two_weeks',  label: 'Zwei Wochen', sub: '9–15 Tage',     bg: '#064E3B', img: IMG.resort },
  { id: 'long_trip',  label: 'Drei Wochen+',sub: '16+ Tage',      bg: '#312E81', img: IMG.mountain },
  { id: 'flexible',   label: 'Flexibel',    sub: 'Ich bin offen', bg: '#0C4A6E', img: IMG.world },
];

const STEPS = [
  { num: 1, label: 'Stimmung' },
  { num: 2, label: 'Reisezeit' },
  { num: 3, label: 'Budget' },
  { num: 4, label: 'Dauer' },
];

const QUICK_CHIPS = [
  'Kurze Flugzeit',
  'Wenig Touristen',
  'Gutes Essen',
  'Familienfreundlich',
  'Viel Natur',
  'Direkt am Strand',
  'Luxusurlaub',
  'Abenteuer',
  'Wellness',
  'Mietwagen vermeiden',
  'Gute Ausflüge',
  'Budgetfreundlich',
];

// ── Visual card ───────────────────────────────────────────────────────────────
function VisualCard({ selected, disabled, onClick, img, bg, label, sublabel, order }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development' || !img) return;
    const probe = new window.Image();
    probe.onerror = () => console.warn(`Missing funnel card image: ${img}`);
    probe.src = img;
  }, [img]);

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={disabled ? undefined : onClick}
      className="funnel-visual-card"
      style={{
        position: 'relative', overflow: 'hidden', borderRadius: '16px',
        border: selected ? '2.5px solid #0EA5E9' : '2.5px solid transparent',
        padding: 0, display: 'block', width: '100%',
        cursor: disabled ? 'not-allowed' : 'pointer',
        backgroundColor: bg,
        boxShadow: selected
          ? '0 0 0 3px rgba(14,165,233,0.50), 0 0 0 6px rgba(14,165,233,0.14), 0 10px 28px rgba(0,0,0,0.22)'
          : '0 3px 14px rgba(0,0,0,0.18)',
        transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
        fontFamily: 'inherit',
      }}
    >
      {img && (
        <div aria-hidden="true" style={{
          position: 'absolute', inset: '-1px',
          backgroundImage: `url(${img})`,
          backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat',
        }} />
      )}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: '-1px',
        background: OVERLAY, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: sublabel ? '10px 12px 13px' : '8px 12px 12px',
        textAlign: 'center', zIndex: 2,
      }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', textShadow: '0 1px 6px rgba(0,0,0,0.9)', lineHeight: 1.2, letterSpacing: '0.01em' }}>
          {label}
        </div>
        {sublabel && (
          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.85)', marginTop: '3px', lineHeight: 1.2 }}>
            {sublabel}
          </div>
        )}
      </div>
      {selected && (
        <div aria-hidden="true" style={{ position: 'absolute', top: '8px', right: '8px', width: '24px', height: '24px', borderRadius: '50%', background: '#0EA5E9', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(14,165,233,0.65)', fontSize: '12px', color: '#fff', fontWeight: 800, zIndex: 3 }}>
          {order ?? '✓'}
        </div>
      )}
      {disabled && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.42)', zIndex: 4 }} />
      )}
    </button>
  );
}

// ── Step progress ─────────────────────────────────────────────────────────────
// Schlanker Balken statt Schritt-Pillen: braucht am Handy nur eine Zeile
function StepProgress({ current }) {
  const total = STEPS.length;
  const label = STEPS.find(s => s.num === current)?.label ?? '';
  return (
    <div style={{ marginBottom: '26px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', fontFamily: 'var(--font-heading)' }}>
          Schritt {current} von {total} <span style={{ color: '#94A3B8', fontWeight: 600 }}>· {label}</span>
        </span>
        <span style={{ fontSize: '12px', color: '#94A3B8', whiteSpace: 'nowrap' }}>ca. 2 Min.</span>
      </div>
      <div
        role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current}
        aria-label={`Schritt ${current} von ${total}: ${label}`}
        style={{ display: 'grid', gridTemplateColumns: `repeat(${total}, 1fr)`, gap: '5px' }}
      >
        {STEPS.map(s => (
          <span key={s.num} style={{
            height: '6px', borderRadius: '99px',
            background: s.num <= current ? 'linear-gradient(90deg, #0EA5E9 0%, #06B6D4 100%)' : '#E2E8F0',
            transition: 'background 0.3s ease',
          }} />
        ))}
      </div>
      <div className="wiz-step-labels" aria-hidden="true">
        {STEPS.map(s => (
          <span key={s.num} style={{ color: s.num === current ? '#0284C7' : s.num < current ? '#64748B' : '#94A3B8', fontWeight: s.num === current ? 700 : 500 }}>
            {s.num < current ? '✓ ' : ''}{s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Live-Vorschau ─────────────────────────────────────────────────────────────
// Zeigt schon während der Auswahl drei passende Ziele – aus derselben Regel-Logik
// wie das Ergebnis (/api/traumreise/preview). Wird mit jeder Antwort genauer.
function usePreview(moods, season, budget, duration) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!moods.length) { setItems([]); return undefined; }
    const params = new URLSearchParams();
    params.set('m', moods.join(','));
    params.set('l', moods.map(id => MOODS.find(m => m.id === id)?.label || id).join(','));
    if (season) params.set('s', season);
    if (budget) params.set('b', BUDGET_MAP[budget] || 'mid');
    if (duration) params.set('d', DURATION_MAP[duration] || 'week');
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/traumreise/preview?${params}`, { signal: ctrl.signal });
        const data = await res.json();
        if (Array.isArray(data?.items)) setItems(data.items);
      } catch { /* Vorschau ist nur ein Extra – Fehler still ignorieren */ }
      finally { if (!ctrl.signal.aborted) setLoading(false); }
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [moods, season, budget, duration]);

  return { items: moods.length ? items : [], loading };
}

function LivePreview({ items, loading, remaining, onPick }) {
  const [hint, setHint] = useState('');
  if (!items.length && !loading) return null;
  const ready = remaining === 0;
  const questions = remaining === 1 ? 'noch 1 Frage' : `noch ${remaining} Fragen`;

  const pick = it => {
    if (!it.destination) return;
    if (ready) { onPick(it.destination); return; }
    setHint(`Beantworte ${questions}, dann zeigen wir dir passende Angebote für ${it.destination}.`);
  };

  return (
    <div className="wiz-preview">
      <div className="wiz-preview-head">
        <Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />
        <span>Erste Ideen für dich</span>
        <span className="wiz-preview-sub">{ready ? 'tippe ein Ziel an, um deine Auswertung zu öffnen' : 'werden mit jeder Antwort genauer'}</span>
      </div>
      <div className="wiz-preview-row" style={{ opacity: loading ? 0.55 : 1 }}>
        {(items.length ? items : [{}, {}, {}]).map((it, i) => (
          <button
            key={it.destination ?? i}
            type="button"
            className={`wiz-preview-item${ready ? ' is-ready' : ''}`}
            onClick={() => pick(it)}
            disabled={!it.destination}
            aria-label={it.destination ? (ready ? `Auswertung mit ${it.destination} öffnen` : `${it.destination} – ${questions} bis zu den Angeboten`) : 'Wird geladen'}
          >
            {it.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={it.image} alt={it.destination || ''} loading="lazy" decoding="async" />
              : <span className="wiz-preview-ph" />}
            {it.destination && (
              <span className="wiz-preview-name">{it.destination}</span>
            )}
            {it.destination && (
              <span className="wiz-preview-hover" aria-hidden="true">
                {ready ? <>Angebote ansehen <ChevronRight size={14} strokeWidth={2.6} /></> : `${questions.charAt(0).toUpperCase()}${questions.slice(1)}`}
              </span>
            )}
          </button>
        ))}
      </div>
      <p className="wiz-preview-hint" aria-live="polite">{!ready ? hint : ''}</p>
    </div>
  );
}

// Kleine Vorschau-Bilder in der festen Leiste am Handy
function MiniPreview({ items }) {
  if (!items.length) return null;
  return (
    <span className="wiz-mini" aria-hidden="true">
      {items.slice(0, 3).map((it, i) => (
        it.image
          // eslint-disable-next-line @next/next/no-img-element
          ? <img key={it.destination ?? i} src={it.image} alt={it.destination || ''} style={{ zIndex: 3 - i }} />
          : null
      ))}
    </span>
  );
}

function StepHeading({ title, hint }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(14px, 2vw, 17px)', fontWeight: 700, color: '#0F172A', margin: '0 0 4px' }}>
        {title}
      </h3>
      {hint && <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>{hint}</p>}
    </div>
  );
}

function NextBtn({ onClick, disabled, label = 'Weiter' }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      display: 'inline-flex', alignItems: 'center', gap: '8px',
      padding: '13px 26px', borderRadius: '14px', border: 'none',
      background: !disabled ? 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)' : '#E2E8F0',
      color: !disabled ? '#fff' : '#94A3B8',
      cursor: !disabled ? 'pointer' : 'not-allowed',
      fontSize: '15px', fontWeight: 700, fontFamily: 'var(--font-heading)',
      boxShadow: !disabled ? '0 6px 20px rgba(14,165,233,0.35)' : 'none',
      transition: 'all 0.2s',
    }}>
      {label}
      <ChevronRight size={17} strokeWidth={2.5} />
    </button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function HomeTravelWizard() {
  const router = useRouter();

  const [step,          setStep]          = useState(1);
  const [moods,         setMoods]         = useState([]);
  const [season,        setSeason]        = useState('');
  const [budget,        setBudget]        = useState('');
  const [duration,      setDuration]      = useState('');
  const [personalNote,  setPersonalNote]  = useState('');
  const [selectedChips, setSelectedChips] = useState([]);
  const [submitting,    setSubmitting]    = useState(false);
  const [resultId,      setResultId]      = useState(null);
  const [error,         setError]         = useState('');
  const preview = usePreview(moods, season, budget, duration);
  const focusRef = useRef(null);   // in der Vorschau angetipptes Ziel → wird im Ergebnis zuerst gezeigt

  const wizardTopRef = useRef(null);
  const didMountRef  = useRef(false);
  const loadingRef   = useRef(null);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const raf = requestAnimationFrame(() => {
      wizardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(raf);
  }, [step]);

  useEffect(() => {
    if (!submitting) return;
    const raf = requestAnimationFrame(() => {
      setTimeout(() => {
        loadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
    });
    return () => cancelAnimationFrame(raf);
  }, [submitting]);

  const toggleMood = useCallback(
    id => setMoods(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : prev.length >= 3 ? prev : [...prev, id]
    ),
    []
  );

  const handleSelectSeason = (id) => { setSeason(id); };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const moodLabels  = moods.map(id => MOODS.find(m => m.id === id)?.label || id);
      const apiBudget   = BUDGET_MAP[budget]    || 'mid';
      const apiDuration = DURATION_MAP[duration] || 'week';
      const apiSeason   = season || 'flex';

      // Combine manual text + selected chips into one freeText
      const parts = [personalNote.trim(), selectedChips.join(', ')].filter(Boolean);
      const freeText = parts.join(' | ');

      const res = await fetch('/api/traumreise', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freeText,
          interests: moodLabels,
          moodIds:   moods,
          budget:    apiBudget,
          duration:  apiDuration,
          season:    apiSeason,
        }),
      });

      if (!res.ok) {
        let msg = `Serverfehler (${res.status}). Bitte nochmal versuchen.`;
        try {
          const body = await res.json();
          console.error('[HomeTravelWizard] API error body:', body);
          if (body?.error) msg = body.error;
        } catch { /* response not JSON */ }
        console.error('[HomeTravelWizard] API error:', res.status, msg);
        setError(msg);
        setSubmitting(false);
        return;
      }

      // Erst alle Schritte grün abhaken lassen, dann zur Auswertung (siehe TravelFunnelLoading)
      const { id } = await res.json();
      setResultId(id);
    } catch (err) {
      console.error('[HomeTravelWizard] fetch error:', err);
      setError('Verbindungsfehler. Bitte Internetverbindung prüfen und nochmal versuchen.');
      setSubmitting(false);
    }
  };

  return (
    <section ref={wizardTopRef} id="reiseplaner" style={{ background: '#FFFFFF', paddingBottom: '80px', scrollMarginTop: '110px' }}>
      <Container>
        <div style={{
          background: '#FFFFFF', borderRadius: '28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 8px 48px rgba(15,23,42,0.10), 0 2px 8px rgba(15,23,42,0.06)',
          padding: 'clamp(24px, 5vw, 44px)',
          marginTop: '-40px', position: 'relative', zIndex: 10,
        }}>
          <style>{WIZ_CSS}</style>

          {/* ── Loading ────────────────────────────────────────────────────── */}
          {submitting && (
            <div ref={loadingRef} style={{
              minHeight: 'min(520px, 70vh)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <TravelFunnelLoading
                done={Boolean(resultId)}
                onFinished={() => {
                  startNavProgress();
                  const ziel = focusRef.current ? `?ziel=${encodeURIComponent(focusRef.current)}` : '';
                  router.push(`/traumreise/${resultId}${ziel}`);
                }}
              />
            </div>
          )}

          {/* ── Funnel ─────────────────────────────────────────────────────── */}
          {!submitting && (
            <>
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '6px 18px', borderRadius: '20px',
                  background: '#EFF6FF', border: '1px solid #BFDBFE',
                  fontSize: '11px', fontWeight: 700, letterSpacing: '1.5px',
                  textTransform: 'uppercase', color: '#0284C7', marginBottom: '12px',
                  fontFamily: 'var(--font-heading)',
                }}>
                  <Sparkles size={12} strokeWidth={2} />
                  Deine Traumreise in 2 Minuten
                </div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(20px, 3vw, 30px)', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', margin: '0 0 8px' }}>
                  Beschreibe deine perfekte Reise
                </h2>
                <p style={{ fontSize: '15px', color: '#64748B', lineHeight: 1.65, maxWidth: '500px', margin: '0 auto' }}>
                  Sag uns, worauf du Lust hast – ApeAround findet deine 3 persönlichen Traumziele.
                </p>
              </div>

              <StepProgress current={step} />

              {/* Step 1 — Stimmung */}
              {step === 1 && (
                <div>
                  <StepHeading
                    title="Welche Reise passt gerade zu dir?"
                    hint={
                      <>
                        Wähle bis zu 3 Optionen
                        {moods.length > 0 && (
                          <span style={{ color: '#0EA5E9', fontWeight: 700, marginLeft: '8px' }}>
                            · {moods.length}/3 ausgewählt
                          </span>
                        )}
                      </>
                    }
                  />
                  <div className="funnel-mood-grid" style={{ marginBottom: '28px' }}>
                    {MOODS.map(m => {
                      const sel   = moods.includes(m.id);
                      const maxed = !sel && moods.length >= 3;
                      return (
                        <VisualCard key={m.id} selected={sel} disabled={maxed}
                          order={sel ? moods.indexOf(m.id) + 1 : undefined}
                          onClick={() => toggleMood(m.id)}
                          img={m.img} bg={m.bg} label={m.label} />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2 — Reisezeit */}
              {step === 2 && (
                <div>
                  <StepHeading
                    title="Wann möchtest du verreisen?"
                    hint="Wähle eine Option"
                  />
                  <div className="funnel-season-grid" style={{ marginBottom: '28px' }}>
                    {SEASONS.map(s => (
                      <VisualCard key={s.id} selected={season === s.id}
                        onClick={() => handleSelectSeason(s.id)}
                        img={s.img} bg={s.bg} label={s.label} />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3 — Budget */}
              {step === 3 && (
                <div>
                  <StepHeading title="Welches Budget passt zu dir?" hint="Wähle eine Option" />
                  <div className="funnel-budget-grid" style={{ marginBottom: '28px' }}>
                    {BUDGETS.map(b => (
                      <VisualCard key={b.id} selected={budget === b.id}
                        onClick={() => setBudget(b.id)}
                        img={b.img} bg={b.bg} label={b.label} sublabel={b.sub} />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4 — Dauer + persönliche Notiz */}
              {step === 4 && (
                <div>
                  <StepHeading title="Wie lange möchtest du verreisen?" hint="Wähle eine Option" />
                  <div className="funnel-season-grid" style={{ marginBottom: '28px' }}>
                    {DURATIONS.map(d => (
                      <VisualCard key={d.id} selected={duration === d.id}
                        onClick={() => setDuration(d.id)}
                        img={d.img} bg={d.bg} label={d.label} sublabel={d.sub} />
                    ))}
                  </div>

                  {/* Optional free-text field */}
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{
                      display: 'block', fontSize: '14px', fontWeight: 600,
                      color: '#374151', marginBottom: '8px',
                    }}>
                      Was ist dir bei deiner Traumreise besonders wichtig?
                      <span style={{ fontWeight: 400, color: '#94A3B8', marginLeft: '6px' }}>
                        (optional)
                      </span>
                    </label>
                    <textarea
                      value={personalNote}
                      onChange={e => setPersonalNote(e.target.value.slice(0, 500))}
                      maxLength={500}
                      rows={3}
                      placeholder="Zum Beispiel: ruhiges Hotel, wenig Touristen, gutes Essen, kurze Flugzeit, kinderfreundlich, viel Natur …"
                      style={{
                        width: '100%', padding: '12px 14px', borderRadius: '14px',
                        border: '1.5px solid #E2E8F0', background: '#FAFBFF',
                        fontSize: '14px', color: '#0F172A', lineHeight: 1.65,
                        fontFamily: 'inherit', resize: 'vertical',
                        transition: 'border-color 0.2s',
                        outline: 'none',
                      }}
                      onFocus={e => { e.currentTarget.style.borderColor = '#0EA5E9'; e.currentTarget.style.background = '#fff'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#FAFBFF'; }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>
                        Optional – wir berücksichtigen nur Angaben, die zu deiner Reise passen.
                      </span>
                      <span style={{ fontSize: '11px', color: personalNote.length > 450 ? '#F97316' : '#94A3B8' }}>
                        {personalNote.length}/500
                      </span>
                    </div>
                    <KiPrivacyHint />

                    {/* ── Schnellauswahl Chips ───────────────────────────── */}
                    <div style={{ marginTop: '16px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', marginBottom: '10px', textTransform: 'uppercase' }}>
                        Schnellauswahl
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {QUICK_CHIPS.map(chip => {
                          const active = selectedChips.includes(chip);
                          return (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => setSelectedChips(prev =>
                                prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]
                              )}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                padding: '6px 13px', borderRadius: '20px',
                                border: `1.5px solid ${active ? '#0EA5E9' : '#E2E8F0'}`,
                                background: active ? '#EFF6FF' : '#FAFBFF',
                                color: active ? '#0284C7' : '#64748B',
                                fontSize: '13px', fontWeight: active ? 700 : 500,
                                cursor: 'pointer', fontFamily: 'inherit',
                                transition: 'all 0.15s ease',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {active && (
                                <span style={{ fontSize: '11px', fontWeight: 800, color: '#0EA5E9' }}>✓</span>
                              )}
                              {chip}
                            </button>
                          );
                        })}
                      </div>
                      {selectedChips.length > 0 && (
                        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', color: '#0284C7' }}>
                            {selectedChips.length} {selectedChips.length === 1 ? 'Wunsch' : 'Wünsche'} ausgewählt
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedChips([])}
                            style={{ fontSize: '11px', color: '#94A3B8', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 6px' }}
                          >
                            Auswahl zurücksetzen
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <LivePreview
                items={preview.items}
                loading={preview.loading}
                remaining={[moods.length > 0, season, budget, duration].filter(x => !x).length}
                onPick={dest => { focusRef.current = dest; handleSubmit(); }}
              />

              {/* Error */}
              {error && (
                <div style={{ padding: '12px 16px', borderRadius: '12px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: '14px', marginBottom: '16px' }}>
                  {error}
                </div>
              )}

              {/* Navigation – am Handy als feste Leiste unten */}
              <div className="wiz-nav" style={{
                paddingTop: '22px', borderTop: '1px solid #F1F5F9',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px',
              }}>
                <div className="wiz-nav-left">
                  {step === 1 && (
                    <span className="wiz-count-wrap">
                      <MiniPreview items={preview.items} />
                      <span className="wiz-count" aria-live="polite">
                        {moods.length === 0 ? 'Bis zu 3 wählen' : `${moods.length} von 3 gewählt`}
                      </span>
                    </span>
                  )}
                  {step > 1 && (
                    <button
                      onClick={() => setStep(s => s - 1)}
                      aria-label="Zurück"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        padding: '11px 18px', borderRadius: '12px',
                        border: '1.5px solid #E2E8F0', background: '#FFFFFF',
                        color: '#64748B', fontSize: '14px', fontWeight: 600,
                        cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      <ChevronLeft size={16} strokeWidth={2.5} />
                      <span className="wiz-back-txt">Zurück</span>
                    </button>
                  )}
                  {step > 1 && <span className="wiz-mini-only"><MiniPreview items={preview.items} /></span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  {step === 1 && <NextBtn onClick={() => setStep(2)} disabled={moods.length === 0} />}
                  {step === 2 && <NextBtn onClick={() => season && setStep(3)} disabled={!season} />}
                  {step === 3 && <NextBtn onClick={() => budget && setStep(4)} disabled={!budget} />}

                  {step === 4 && (
                    <button
                      onClick={duration ? handleSubmit : undefined}
                      disabled={!duration}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '10px',
                        padding: '15px clamp(22px, 4vw, 48px)', borderRadius: '14px', border: 'none',
                        background: duration
                          ? 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)'
                          : '#E2E8F0',
                        color: duration ? '#FFFFFF' : '#94A3B8',
                        cursor: duration ? 'pointer' : 'not-allowed',
                        fontSize: 'clamp(14px, 2vw, 17px)', fontWeight: 700,
                        fontFamily: 'var(--font-heading)',
                        boxShadow: duration ? '0 6px 24px rgba(14,165,233,0.38)' : 'none',
                        transition: 'all 0.22s ease',
                      }}
                    >
                      <Plane size={18} strokeWidth={2.5} />
                      <span><span className="wiz-long">Meinen </span>Traumurlaub finden</span>
                      <span className="wiz-long" style={{ display: 'inline-flex' }}><Sparkles size={16} strokeWidth={2} /></span>
                    </button>
                  )}

                  <div className="wiz-free" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <ShieldCheck size={11} strokeWidth={2} color="#94A3B8" />
                    <span style={{ fontSize: '11px', color: '#94A3B8' }}>
                      100% kostenlos &amp; unverbindlich
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      </Container>
    </section>
  );
}

// Am Handy: Weiter-Leiste bleibt unten sichtbar, Schritt-Namen nur ab Tablet
const WIZ_CSS = `
.wiz-step-labels{display:none}
.wiz-mini{display:none}
.wiz-nav-left{display:flex;align-items:center;gap:10px}
.wiz-count{font-size:13px;font-weight:600;color:#64748B}
.wiz-preview{margin:20px 0 24px;padding:14px;border-radius:16px;background:#F0F9FF;border:1px solid #E0F2FE}
.wiz-preview-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px;font-size:12px;font-weight:700;color:#0369A1;font-family:var(--font-heading)}
.wiz-preview-sub{font-weight:500;color:#64748B;font-family:inherit}
.wiz-preview-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;transition:opacity .2s}
.wiz-preview-item{position:relative;display:block;width:100%;padding:0;border:0;font:inherit;cursor:pointer;aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:#E0F2FE;text-align:left}
.wiz-preview-item:disabled{cursor:default}
.wiz-preview-item:focus-visible{outline:3px solid #0EA5E9;outline-offset:2px}
.wiz-preview-hover{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:4px;padding:8px;text-align:center;font-size:13px;font-weight:700;color:#fff;background:rgba(15,23,42,.55);opacity:0;transition:opacity .18s}
.wiz-preview-item.is-ready .wiz-preview-hover{background:rgba(2,132,199,.72)}
.wiz-preview-hint{margin:8px 2px 0;min-height:0;font-size:12.5px;color:#0369A1;line-height:1.45}
.wiz-preview-hint:empty{display:none}
@media (hover:hover){.wiz-preview-item:hover .wiz-preview-hover,.wiz-preview-item:focus-visible .wiz-preview-hover{opacity:1}}
@media (hover:none){.wiz-preview-item.is-ready .wiz-preview-hover{opacity:1;inset:6px 6px auto auto;width:26px;height:26px;padding:0;border-radius:50%;font-size:0;box-shadow:0 2px 8px rgba(2,132,199,.5)}}
.wiz-preview-item img{width:100%;height:100%;object-fit:cover;display:block;animation:wizFade .35s ease both}
.wiz-preview-ph{position:absolute;inset:0;background:linear-gradient(90deg,#E0F2FE 0%,#F0F9FF 50%,#E0F2FE 100%);background-size:200% 100%;animation:wizShimmer 1.2s linear infinite}
.wiz-preview-name{position:absolute;left:0;right:0;bottom:0;padding:16px 8px 6px;font-size:12px;font-weight:700;color:#fff;line-height:1.2;background:linear-gradient(180deg,rgba(15,23,42,0) 0%,rgba(15,23,42,.75) 100%);text-shadow:0 1px 4px rgba(0,0,0,.6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@keyframes wizFade{from{opacity:0}to{opacity:1}}
@keyframes wizShimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@media (min-width:641px){.wiz-preview-item{aspect-ratio:16/9}.wiz-preview-name{font-size:13px}}
@media (prefers-reduced-motion:reduce){.wiz-preview-item img,.wiz-preview-ph{animation:none}}
@media (min-width:641px){
  .wiz-step-labels{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:6px;font-size:11.5px}
}
@media (max-width:640px){
  .wiz-nav-left{display:flex;align-items:center;gap:10px}
  .wiz-count-wrap{display:inline-flex;align-items:center;gap:8px}
  .wiz-mini{display:inline-flex;align-items:center}
  .wiz-mini img{width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid #fff;box-shadow:0 1px 4px rgba(15,23,42,.18);margin-left:-9px;position:relative}
  .wiz-mini img:first-child{margin-left:0}
  .wiz-nav{position:sticky;bottom:0;z-index:30;margin:0 -24px -24px;padding:12px 16px calc(12px + env(safe-area-inset-bottom)) !important;background:rgba(255,255,255,.97);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-top:1px solid #E2E8F0 !important;border-radius:0 0 28px 28px;box-shadow:0 -6px 18px rgba(15,23,42,.06)}
  .wiz-free{display:none !important}
}
@media (max-width:400px){
  .wiz-back-txt,.wiz-long{display:none !important}
  .wiz-nav button{padding-left:14px !important;padding-right:14px !important}
}
`;
