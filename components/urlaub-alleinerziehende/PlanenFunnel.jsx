'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { startNavProgress } from '@/components/layout/NavigationProgress';
import Container from '@/components/layout/Container';
import TravelFunnelLoading from '@/components/funnel/TravelFunnelLoading';
import EmailGate from '@/components/funnel/EmailGate';
import { Baby, Car, Wallet, HeartHandshake, MapPin, Check, AlertTriangle, Sparkles, Compass, PiggyBank, BedDouble, ListChecks, Pencil, Lock } from 'lucide-react';


// ── Step definitions ────────────────────────────────────────────────────────

// ── Image base paths ────────────────────────────────────────────────────────
const FUNNEL_IMG  = '/images/urlaub-alleinerziehende/funnel';
const FALLBACK_IMG = '/images/funnel/cards';

const STEPS = [
  {
    id: 'childAge',
    question: 'Wie alt ist dein Kind?',
    multi: false,
    options: [
      { value: '0-3',     label: '0–3 Jahre',                               img: `${FUNNEL_IMG}/child-age-0-3.webp`,       fallbackImg: `${FALLBACK_IMG}/spring.jpg`,   bg: '#0F3460' },
      { value: '4-6',     label: '4–6 Jahre',                               img: `${FUNNEL_IMG}/child-age-4-6.webp`,       fallbackImg: `${FALLBACK_IMG}/family.jpg`,   bg: '#1a4a2e' },
      { value: '7-10',    label: '7–10 Jahre',                              img: `${FUNNEL_IMG}/child-age-7-10.webp`,      fallbackImg: `${FALLBACK_IMG}/active.jpg`,   bg: '#162040' },
      { value: '11-14',   label: '11–14 Jahre',                             img: `${FUNNEL_IMG}/child-age-11-14.webp`,     fallbackImg: `${FALLBACK_IMG}/world.jpg`,    bg: '#221a44' },
      { value: '15+',     label: '15+ Jahre',                               img: `${FUNNEL_IMG}/child-age-15-plus.webp`,   fallbackImg: `${FALLBACK_IMG}/mountain.jpg`, bg: '#1a2030' },
      { value: 'mehrere', label: 'Mehrere Kinder mit unterschiedlichem Alter', img: `${FUNNEL_IMG}/child-age-multiple.webp`,  fallbackImg: `${FALLBACK_IMG}/resort.jpg`,   bg: '#0F3460' },
    ],
  },
  {
    id: 'travelMode',
    question: 'Wie möchtest du am liebsten reisen?',
    multi: false,
    options: [
      { value: 'auto',     label: 'Mit dem Auto',            img: `${FUNNEL_IMG}/travel-car.webp`,            fallbackImg: `${FALLBACK_IMG}/mountain.jpg`, bg: '#1a2030' },
      { value: 'bahn',     label: 'Mit der Bahn',            img: `${FUNNEL_IMG}/travel-train.webp`,          fallbackImg: `${FALLBACK_IMG}/city.jpg`,     bg: '#1e1020' },
      { value: 'flugzeug', label: 'Mit dem Flugzeug',        img: `${FUNNEL_IMG}/travel-plane.webp`,          fallbackImg: `${FALLBACK_IMG}/world.jpg`,    bg: '#0F2A4C' },
      { value: 'kurz',     label: 'Möglichst kurze Anreise', img: `${FUNNEL_IMG}/travel-short-distance.webp`, fallbackImg: `${FALLBACK_IMG}/relax.jpg`,    bg: '#1a3020' },
      { value: 'offen',    label: 'Ich bin offen',           img: `${FUNNEL_IMG}/travel-open.webp`,           fallbackImg: `${FALLBACK_IMG}/active.jpg`,   bg: '#1e2010' },
    ],
  },
  {
    id: 'holidayType',
    question: 'Welche Urlaubsart passt zu euch?',
    multi: false,
    options: [
      { value: 'strand',       label: 'Strandurlaub',    img: `${FUNNEL_IMG}/holiday-beach.webp`,         fallbackImg: `${FALLBACK_IMG}/beach.jpg`,    bg: '#0F2A4C' },
      { value: 'ferienpark',   label: 'Ferienpark',      img: `${FUNNEL_IMG}/holiday-park.webp`,          fallbackImg: `${FALLBACK_IMG}/family.jpg`,   bg: '#1a4a2e' },
      { value: 'bauernhof',    label: 'Bauernhofurlaub', img: `${FUNNEL_IMG}/holiday-farm.webp`,          fallbackImg: `${FALLBACK_IMG}/autumn.jpg`,   bg: '#2a1800' },
      { value: 'camping',      label: 'Camping',         img: `${FUNNEL_IMG}/holiday-camping.webp`,       fallbackImg: `${FALLBACK_IMG}/backpack.jpg`, bg: '#182010' },
      { value: 'allinclusive', label: 'All-Inclusive',   img: `${FUNNEL_IMG}/holiday-all-inclusive.webp`, fallbackImg: `${FALLBACK_IMG}/resort.jpg`,   bg: '#0F1A3C' },
      { value: 'natur',        label: 'Natururlaub',     img: `${FUNNEL_IMG}/holiday-nature.webp`,        fallbackImg: `${FALLBACK_IMG}/mountain.jpg`, bg: '#1a2818' },
      { value: 'staedte',      label: 'Städtetrip',      img: `${FUNNEL_IMG}/holiday-city.webp`,          fallbackImg: `${FALLBACK_IMG}/city.jpg`,     bg: '#1e1020' },
      { value: 'offen',        label: 'Ich bin offen',   img: `${FUNNEL_IMG}/holiday-open.webp`,          fallbackImg: `${FALLBACK_IMG}/world.jpg`,    bg: '#1a1a34' },
    ],
  },
  {
    id: 'childcareNeed',
    question: 'Wie wichtig ist dir Kinderbetreuung oder Animation?',
    multi: false,
    options: [
      { value: 'sehr',      label: 'Sehr wichtig',                           img: `${FUNNEL_IMG}/childcare-important.webp`,      fallbackImg: `${FALLBACK_IMG}/family.jpg`,   bg: '#1a4a2e' },
      { value: 'gut',       label: 'Schön, wenn vorhanden',                  img: `${FUNNEL_IMG}/childcare-nice-to-have.webp`,   fallbackImg: `${FALLBACK_IMG}/resort.jpg`,   bg: '#0F2A4C' },
      { value: 'unwichtig', label: 'Nicht wichtig',                          img: `${FUNNEL_IMG}/childcare-not-important.webp`,  fallbackImg: `${FALLBACK_IMG}/relax.jpg`,    bg: '#1a3020' },
      { value: 'ruhig',     label: 'Lieber ruhige Umgebung ohne Animation',  img: `${FUNNEL_IMG}/childcare-quiet.webp`,          fallbackImg: `${FALLBACK_IMG}/wellness.jpg`, bg: '#221a34' },
    ],
  },
  {
    id: 'stressLevel',
    question: 'Wie stressarm soll die Reise sein?',
    multi: false,
    options: [
      { value: 'maxentspannt', label: 'So entspannt wie möglich',                   img: `${FUNNEL_IMG}/stress-relaxed.webp`,   fallbackImg: `${FALLBACK_IMG}/relax.jpg`,    bg: '#1a3020' },
      { value: 'mix',          label: 'Gute Mischung aus Erholung und Aktivitäten', img: `${FUNNEL_IMG}/stress-balanced.webp`,  fallbackImg: `${FALLBACK_IMG}/active.jpg`,   bg: '#162040' },
      { value: 'abenteuer',    label: 'Wir sind abenteuerlustig',                   img: `${FUNNEL_IMG}/stress-adventure.webp`, fallbackImg: `${FALLBACK_IMG}/mountain.jpg`, bg: '#1a2818' },
      { value: 'guenstig',     label: 'Hauptsache günstig',                         img: `${FUNNEL_IMG}/stress-budget.webp`,    fallbackImg: `${FALLBACK_IMG}/backpack.jpg`, bg: '#2a1800' },
    ],
  },
  {
    id: 'budgetLevel',
    question: 'Welches Budget passt ungefähr?',
    multi: false,
    options: [
      { value: 'low',     label: 'Möglichst günstig',                   img: `${FUNNEL_IMG}/budget-cheap.webp`,   fallbackImg: `${FALLBACK_IMG}/backpack.jpg`, bg: '#182010' },
      { value: 'mid',     label: 'Solides Mittelklasse-Budget',         img: `${FUNNEL_IMG}/budget-middle.webp`,  fallbackImg: `${FALLBACK_IMG}/hotel.jpg`,    bg: '#162040' },
      { value: 'high',    label: 'Komfort darf etwas kosten',           img: `${FUNNEL_IMG}/budget-comfort.webp`, fallbackImg: `${FALLBACK_IMG}/luxury.jpg`,   bg: '#2a1800' },
      { value: 'compare', label: 'Ich möchte erstmal Ideen vergleichen',img: `${FUNNEL_IMG}/budget-compare.webp`, fallbackImg: `${FALLBACK_IMG}/world.jpg`,    bg: '#1a1a34' },
    ],
  },
  {
    id: 'priorities',
    question: 'Was ist dir besonders wichtig?',
    multi: true,
    hint: 'Mehrfachauswahl möglich',
    options: [
      { value: 'kurze_wege',   label: 'Kurze Wege',                        img: `${FUNNEL_IMG}/priority-short-distances.webp`,     fallbackImg: `${FALLBACK_IMG}/relax.jpg`,    bg: '#1a3020' },
      { value: 'sicherheit',   label: 'Sichere Umgebung',                  img: `${FUNNEL_IMG}/priority-safe-area.webp`,            fallbackImg: `${FALLBACK_IMG}/family.jpg`,   bg: '#1a4a2e' },
      { value: 'unterkunft',   label: 'Kinderfreundliche Unterkunft',      img: `${FUNNEL_IMG}/priority-child-friendly-stay.webp`,  fallbackImg: `${FALLBACK_IMG}/hotel.jpg`,    bg: '#162040' },
      { value: 'familien',     label: 'Andere Familien vor Ort',           img: `${FUNNEL_IMG}/priority-other-families.webp`,       fallbackImg: `${FALLBACK_IMG}/resort.jpg`,   bg: '#0F2A4C' },
      { value: 'preis',        label: 'Gutes Preis-Leistungs-Verhältnis',  img: `${FUNNEL_IMG}/priority-good-value.webp`,           fallbackImg: `${FALLBACK_IMG}/backpack.jpg`, bg: '#182010' },
      { value: 'verpflegung',  label: 'Einfache Verpflegung',              img: `${FUNNEL_IMG}/priority-easy-food.webp`,            fallbackImg: `${FALLBACK_IMG}/autumn.jpg`,   bg: '#2a1800' },
      { value: 'aktivitaeten', label: 'Aktivitäten für Kinder',            img: `${FUNNEL_IMG}/priority-kids-activities.png`,      fallbackImg: `${FALLBACK_IMG}/active.jpg`,   bg: '#162040' },
      { value: 'elternteil',   label: 'Erholung für mich als Elternteil',  img: `${FUNNEL_IMG}/priority-parent-relaxation.webp`,    fallbackImg: `${FALLBACK_IMG}/wellness.jpg`, bg: '#221a34' },
    ],
  },
];

// ── Label maps (for display + freeText) ────────────────────────────────────

const AGE_LABELS        = { '0-3':'0–3 Jahre','4-6':'4–6 Jahre','7-10':'7–10 Jahre','11-14':'11–14 Jahre','15+':'15+ Jahre','mehrere':'mehrere Kinder verschiedenen Alters' };
const TRAVEL_LABELS     = { auto:'Auto',bahn:'Bahn',flugzeug:'Flugzeug',kurz:'möglichst kurze Anreise',offen:'offen für alle Reisewege' };
const HOLIDAY_LABELS    = { strand:'Strandurlaub',ferienpark:'Ferienpark',bauernhof:'Bauernhofurlaub',camping:'Camping',allinclusive:'All-Inclusive',natur:'Natururlaub',staedte:'Städtetrip',offen:'offene Urlaubsart' };
const CHILDCARE_LABELS  = { sehr:'Kinderbetreuung ist sehr wichtig',gut:'Kinderbetreuung wäre schön',unwichtig:'keine Kinderbetreuung nötig',ruhig:'lieber ruhige Umgebung ohne Animation' };
const STRESS_LABELS     = { maxentspannt:'so entspannt wie möglich',mix:'Mix aus Erholung und Aktivitäten',abenteuer:'abenteuerlustig',guenstig:'Hauptsache günstig' };
const PRIORITY_LABELS   = { kurze_wege:'kurze Wege',sicherheit:'sichere Umgebung',unterkunft:'kinderfreundliche Unterkunft',familien:'andere Familien vor Ort',preis:'gutes Preis-Leistungs-Verhältnis',verpflegung:'einfache Verpflegung',aktivitaeten:'Aktivitäten für Kinder',elternteil:'Erholung für mich als Elternteil' };

// ── Preview computation ─────────────────────────────────────────────────────

function computePreview(a) {
  // Reisearten
  const reisearten = [];
  if (a.holidayType && a.holidayType !== 'offen') reisearten.push(HOLIDAY_LABELS[a.holidayType]);
  if (a.childcareNeed === 'sehr') { if (!reisearten.includes('All-Inclusive')) reisearten.push('All-Inclusive'); if (!reisearten.includes('Ferienpark')) reisearten.push('Ferienpark'); }
  if (a.stressLevel === 'maxentspannt' && !reisearten.includes('Ferienpark') && !reisearten.includes('All-Inclusive')) { reisearten.push('Ferienpark','All-Inclusive'); }
  if (a.budgetLevel === 'low') { ['Camping','Bauernhofurlaub','Ferienwohnung'].forEach(r => { if (!reisearten.includes(r)) reisearten.push(r); }); }

  // Zielrichtungen
  const ziele = [];
  if (a.travelMode === 'auto' || a.travelMode === 'kurz') {
    ziele.push('Nordsee','Ostsee','Niederlande');
    if (a.budgetLevel === 'low' || a.stressLevel === 'guenstig') ziele.push('Ferienpark in Deutschland','Dänemark');
    else ziele.push('Österreich','Südtirol','Tschechien');
  }
  if (a.travelMode === 'bahn') ziele.push('Nordsee','Ostsee','Österreich','Schwarzwald','München','Hamburg');
  if (a.travelMode === 'flugzeug' || a.travelMode === 'offen') {
    if (a.budgetLevel === 'high') ziele.push('Mallorca','Griechenland','Kanaren','Zypern');
    else ziele.push('Mallorca','Kroatien','Griechenland');
    if (a.childcareNeed === 'sehr') ziele.push('Türkei (Clubhotels)','Kreta (All-Inclusive)');
  }
  if (a.holidayType === 'bauernhof' || a.holidayType === 'natur') ['Allgäu','Schwarzwald','Bayerische Alpen','Österreich'].forEach(z => { if (!ziele.includes(z)) ziele.push(z); });
  if (a.holidayType === 'ferienpark') ['Ferienpark in Deutschland','Center Parcs','Dänemark'].forEach(z => { if (!ziele.includes(z)) ziele.push(z); });

  // Worauf achten
  const achten = [];
  const prio = a.priorities || [];
  if (prio.includes('kurze_wege') || a.stressLevel === 'maxentspannt') achten.push('Unterkünfte wählen, bei denen alles auf einem Gelände liegt');
  if (a.childcareNeed === 'sehr' || a.childcareNeed === 'gut') achten.push('Resorts oder Ferienparks mit ausgewiesenem Kinderclub oder Kinderanimation bevorzugen');
  if (prio.includes('unterkunft')) achten.push('Ferienwohnung mit Küche für mehr Flexibilität und Selbstverpflegung');
  if (prio.includes('sicherheit')) achten.push('Touristisch gut erschlossene Ziele mit vielen Familienbewertungen wählen');
  if (prio.includes('elternteil')) achten.push('Mindestens ein ruhiger Nachmittag pro Woche ohne Programm einplanen');
  if (prio.includes('preis') || a.budgetLevel === 'low') achten.push('Frühbucherpreise und Ferienwohnungen außerhalb der Hauptsaison vergleichen');
  if (a.stressLevel === 'abenteuer') achten.push('Abenteuerliche Reisen mit kurzen Tagesetappen planen – Kinder brauchen Pausen');

  // Ehrliche Hinweise
  const hinweise = [];
  if (a.childAge === '0-3' && a.holidayType === 'staedte') hinweise.push('Städtetrips mit Kleinkindern unter 4 Jahren sind oft anstrengend. Kurze Aufenthalte (max. 2–3 Tage) mit wenig Programm und guter Schlafmöglichkeit vor Ort sind empfehlenswert.');
  if (a.childAge === '0-3' && a.travelMode === 'flugzeug') hinweise.push('Lange Flugreisen können mit Kleinkind stressig sein. Flüge unter 3 Stunden oder Autofahrten sind oft einfacher zu handhaben.');
  if (a.budgetLevel === 'low' && a.holidayType === 'allinclusive') hinweise.push('All-Inclusive ist komfortabel, aber selten günstig. Für ein knappes Budget sind Ferienwohnungen oder Campingplätze oft die bessere Wahl.');
  if (a.stressLevel === 'abenteuer' && (a.childAge === '0-3' || a.childAge === '4-6')) hinweise.push('Abenteuerreisen mit Kindern unter 7 Jahren haben ihre Grenzen. Kürzere Tagesetappen und weniger Programm machen die Reise für alle angenehmer.');
  if (a.childAge === '0-3' && a.holidayType === 'camping') hinweise.push('Camping mit Kleinkind erfordert mehr Vorbereitung. Feste Stellplätze mit Sanitäranlagen sind deutlich einfacher als Zelte.');

  return {
    reisearten: [...new Set(reisearten)].slice(0, 4),
    ziele:      [...new Set(ziele)].slice(0, 6),
    achten:     [...new Set(achten)].slice(0, 4),
    hinweise,
  };
}

// ── Matching helpers ──────────────────────────────────────────────────

function mapBudget(b) {
  if (b === 'low')  return 'low';
  if (b === 'high') return 'high';
  return 'mid';
}

function buildInterests(a) {
  const list = [];
  const prio = a.priorities || [];
  if (a.holidayType === 'strand')       list.push('Strandurlaub');
  if (a.holidayType === 'ferienpark')   list.push('Ferienpark','Familie');
  if (a.holidayType === 'bauernhof')    list.push('Natur','Landleben');
  if (a.holidayType === 'camping')      list.push('Outdoor','Camping');
  if (a.holidayType === 'natur')        list.push('Natur','Wandern');
  if (a.holidayType === 'staedte')      list.push('Kultur','Städtereise');
  if (a.holidayType === 'allinclusive') list.push('All-Inclusive','Familie');
  if (prio.includes('aktivitaeten'))    list.push('Kinderurlaub');
  if (prio.includes('elternteil'))      list.push('Entspannung');
  if (prio.includes('sicherheit'))      list.push('Sicherheit');
  if (prio.includes('familien'))        list.push('Familienfreundlich');
  return [...new Set(list)].slice(0, 5);
}

function buildFreeText(a) {
  const prios = (a.priorities || []).map(p => PRIORITY_LABELS[p] || p).join(', ') || 'keine besonderen Prioritäten';
  return [
    `Ich bin alleinerziehend und reise mit meinem Kind (${AGE_LABELS[a.childAge] || a.childAge}).`,
    `Bevorzugte Anreise: ${TRAVEL_LABELS[a.travelMode] || a.travelMode}.`,
    `Gewünschte Urlaubsart: ${HOLIDAY_LABELS[a.holidayType] || a.holidayType}.`,
    `${CHILDCARE_LABELS[a.childcareNeed] || a.childcareNeed}.`,
    `Reisestil: ${STRESS_LABELS[a.stressLevel] || a.stressLevel}.`,
    `Besonders wichtig für uns: ${prios}.`,
  ].join(' ');
}

// ── Style constants ─────────────────────────────────────────────────────────

const S = {
  btnPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: '8px',
    padding: '14px 28px', borderRadius: '14px',
    background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)',
    color: '#fff', textDecoration: 'none', border: 'none',
    fontSize: '15px', fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 6px 24px rgba(14,165,233,0.35)',
    fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
  },
  btnGhost: {
    display: 'inline-flex', alignItems: 'center', gap: '8px',
    padding: '12px 22px', borderRadius: '12px',
    background: 'transparent', border: '1.5px solid #E2E8F0',
    color: '#64748B', fontSize: '14px', fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
  },
  label: {
    fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em',
    textTransform: 'uppercase', color: '#0EA5E9',
    fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
    display: 'block', marginBottom: '12px',
  },
  heading: {
    fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
    fontWeight: 800, color: '#0F172A', lineHeight: 1.2,
  },
};

const ArrowRight = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

const ArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);

// ── VisualCard (matches HomeTravelWizard card style) ────────────────────────

function VisualCard({ selected, onClick, img, fallbackImg, bg, label, height, order }) {
  const [imgSrc, setImgSrc] = useState(img || fallbackImg || null);

  function handleImgError() {
    if (fallbackImg && imgSrc !== fallbackImg) {
      setImgSrc(fallbackImg);
    } else {
      setImgSrc(null);
    }
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="funnel-visual-card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '16px',
        border: selected ? '2.5px solid #0EA5E9' : '2.5px solid transparent',
        padding: 0,
        display: 'block',
        width: '100%',
        height: height || '160px',
        cursor: 'pointer',
        backgroundColor: bg || '#162040',
        boxShadow: selected
          ? '0 0 0 3px rgba(14,165,233,0.50), 0 0 0 6px rgba(14,165,233,0.14), 0 10px 28px rgba(0,0,0,0.22)'
          : '0 3px 14px rgba(0,0,0,0.18)',
        transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
        fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
        textAlign: 'left',
      }}
    >
      {imgSrc && (
        <>
          {/* Hidden probe — detects load failure and triggers fallback */}
          <img
            key={imgSrc}
            src={imgSrc}
            alt={label || ''}
            aria-hidden="true"
            onError={handleImgError}
            style={{ position: 'absolute', width: 0, height: 0, opacity: 0, pointerEvents: 'none' }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '-1px',
              backgroundImage: `url(${imgSrc})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        </>
      )}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '8px 12px 13px',
        zIndex: 2,
      }}>
        <div style={{
          fontSize: '13px',
          fontWeight: 700,
          color: '#fff',
          textShadow: '0 2px 8px rgba(0,0,0,0.65), 0 1px 2px rgba(0,0,0,0.9)',
          lineHeight: 1.3,
          letterSpacing: '0.01em',
        }}>
          {label}
        </div>
      </div>
      {selected && (
        <div style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          width: '22px',
          height: '22px',
          borderRadius: '50%',
          background: '#0EA5E9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 10px rgba(14,165,233,0.65)',
          zIndex: 3,
          fontSize: '13px',
          color: '#fff',
          fontWeight: 800,
          lineHeight: 1,
          border: order ? '2px solid #fff' : 'none',
        }} aria-hidden="true">
          {order ?? '✓'}
        </div>
      )}
    </button>
  );
}

// ── Main component ──────────────────────────────────────────────────────────

export default function PlanenFunnel() {
  const router = useRouter();

  const [step,      setStep]      = useState(0);
  const [answers,   setAnswers]   = useState({ priorities: [] });
  const [resultId,  setResultId]  = useState(null);
  const [phase,     setPhase]     = useState('questions'); // 'questions' | 'preview' | 'emailgate' | 'loading' | 'error'
  const [errorMsg,  setErrorMsg]  = useState('');
  const [emailData, setEmailData] = useState({ email: '', newsletterConsent: false });

  const initialRenderRef = useRef(true);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (initialRenderRef.current) { initialRenderRef.current = false; return; }
    requestAnimationFrame(() => { window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); });
  }, [step]);

  const totalSteps   = STEPS.length;
  const currentStep  = STEPS[step];
  const isMultiStep  = currentStep?.multi;
  const canAdvance   = isMultiStep
    ? (answers.priorities || []).length > 0
    : !!answers[currentStep?.id];

  // ── Handlers ──────────────────────────────────────────────────────────────

  function selectSingle(value) {
    setAnswers(prev => ({ ...prev, [currentStep.id]: value }));
  }

  function toggleMulti(value) {
    setAnswers(prev => {
      const cur = prev.priorities || [];
      return { ...prev, priorities: cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value] };
    });
  }

  function handleNext() {
    if (step < totalSteps - 1) setStep(s => s + 1);
    else setPhase('preview');
  }

  function handleBack() {
    if (phase === 'emailgate') { setPhase('preview'); return; }
    if (phase === 'preview')   { setPhase('questions'); return; }
    if (step > 0) setStep(s => s - 1);
  }

  async function handleCreateIdeas(email, newsletterConsent) {
    setPhase('loading');
    setErrorMsg('');
    try {
      // Step 1: Find matching destinations (rule-based) and create session
      const res = await fetch('/api/traumreise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freeText:     buildFreeText(answers),
          interests:    buildInterests(answers),
          budget:       mapBudget(answers.budgetLevel),
          duration:     'week',
          season:       'summer',
          moodIds:      [],
          singleParent: answers,
          funnel_type:  'single_parent',
          source:       'urlaub-fuer-alleinerziehende',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) {
        setErrorMsg(data.error || 'Reiseideen konnten nicht erstellt werden. Bitte versuche es erneut.');
        setPhase('error');
        return;
      }

      // Step 2: Attach email to the created session before redirecting.
      // Awaited so the results page finds email_submitted_at set and skips EmailGate.
      // Failure doesn't block redirect — results page has EmailGate as fallback.
      try {
        await fetch('/api/funnel/email', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ sessionId: data.id, email, newsletterConsent }),
        });
      } catch {
        // intentionally ignored — redirect still proceeds
      }

      // Erst alle Schritte grün abhaken lassen, dann zur Auswertung (siehe LoadingView)
      setResultId(data.id);
    } catch {
      setErrorMsg('Verbindungsfehler. Bitte prüfe deine Internetverbindung und versuche es erneut.');
      setPhase('error');
    }
  }

  // ── Render phases ─────────────────────────────────────────────────────────

  if (phase === 'loading')   return (
    <LoadingView
      done={Boolean(resultId)}
      onFinished={() => { startNavProgress(); router.push('/traumreise/' + resultId); }}
    />
  );
  if (phase === 'error')     return <ErrorView msg={errorMsg} onBack={() => setPhase('emailgate')} />;
  if (phase === 'emailgate') return (
    <EmailGate
      funnelType="single_parent"
      topOffset
      defaultEmail={emailData.email}
      defaultConsent={emailData.newsletterConsent}
      title="Fast geschafft – wohin dürfen wir deine Auswertung schicken?"
      intro="Wir erstellen deine persönliche Reiseauswertung direkt nach Eingabe deiner E-Mail-Adresse. So kannst du deinen Ergebnis-Link später jederzeit wieder öffnen."
      hint="Deine E-Mail-Adresse verwenden wir zunächst nur für deine Reiseauswertung. Den ApeAround-Newsletter erhältst du nur, wenn du unten freiwillig zustimmst und deine Anmeldung anschließend per E-Mail bestätigst."
      buttonLabel="Reiseideen jetzt erstellen"
      onSubmitValues={(email, consent) => {
        setEmailData({ email, newsletterConsent: consent });
        handleCreateIdeas(email, consent);
      }}
      onBack={() => setPhase('preview')}
      backLabel="Zurück zur Vorschau"
    />
  );
  if (phase === 'preview') return (
    <PreviewView
      answers={answers}
      preview={computePreview(answers)}
      onGoToEmailGate={() => setPhase('emailgate')}
      onBack={handleBack}
    />
  );

  // Grid: single-select → 1 col mobile / 2 col desktop; multi → 2 col mobile / 4 col desktop
  const gridCols  = isMultiStep ? 'repeat(auto-fill, minmax(160px, 1fr))' : 'repeat(auto-fill, minmax(280px, 1fr))';
  const cardHeight = isMultiStep ? '130px' : '160px';

  // Questions
  return (
    <div style={{
      minHeight: '100vh',
      background: '#F8FAFF',
      paddingTop: 'calc(80px + 48px)',
      paddingBottom: '80px',
    }}>
      <Container>
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>

          {/* ── Intro ──────────────────────────────────────────────────── */}
          {step === 0 && (
            <div style={{ marginBottom: '36px', textAlign: 'center' }}>
              <p style={{
                fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em',
                textTransform: 'uppercase', color: '#0EA5E9', marginBottom: '10px',
                fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
              }}>
                Urlaub für Alleinerziehende
              </p>
              <h1 style={{
                fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
                fontWeight: 800, color: '#0F172A', lineHeight: 1.2,
                fontSize: 'clamp(22px,4vw,32px)',
                marginBottom: '12px',
              }}>
                Urlaub planen, der wirklich zu euch passt
              </h1>
              <p style={{
                fontSize: '15px', color: '#64748B', lineHeight: 1.7,
                maxWidth: '520px', margin: '0 auto 20px',
              }}>
                Beantworte 7 kurze Fragen – danach bekommst du passende Reiseideen für dich und dein Kind.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {['Kindgerecht', 'Budget passend', 'Stressarm geplant'].map(chip => (
                  <span key={chip} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                    padding: '5px 14px', borderRadius: '99px',
                    background: '#EFF6FF', border: '1px solid #BFDBFE',
                    color: '#1D4ED8', fontSize: '12px', fontWeight: 600,
                    fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)',
                  }}>
                    <span style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: '#0EA5E9', flexShrink: 0,
                    }} />
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Progress */}
          <div style={{ marginBottom: '36px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', fontFamily: 'var(--font-heading,"Poppins",system-ui,sans-serif)' }}>
                Schritt {step + 1} von {totalSteps}
              </span>
              <span style={{ fontSize: '13px', color: '#94A3B8' }}>
                {Math.round(((step) / totalSteps) * 100)}% abgeschlossen
              </span>
            </div>
            <div style={{ height: '6px', background: '#E2E8F0', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: '99px',
                background: 'linear-gradient(90deg,#0EA5E9,#06B6D4)',
                width: `${((step) / totalSteps) * 100}%`,
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>

          {/* Question card */}
          <div style={{
            background: '#FFFFFF', borderRadius: '24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 4px 24px rgba(15,23,42,0.07)',
            padding: 'clamp(28px,5vw,48px)',
            marginBottom: '24px',
          }}>
            <h2 style={{ ...S.heading, fontSize: 'clamp(18px,3vw,24px)', marginBottom: isMultiStep && currentStep.hint ? '8px' : '28px' }}>
              {currentStep.question}
            </h2>

            {isMultiStep && currentStep.hint && (
              <p style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '24px' }}>
                {currentStep.hint}
                {(answers.priorities || []).length > 0 && (
                  <span style={{ color: '#0EA5E9', fontWeight: 600, marginLeft: '8px' }}>
                    · {(answers.priorities || []).length} ausgewählt
                  </span>
                )}
              </p>
            )}

            {/* Visual card grid */}
            <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: '10px' }}>
              {currentStep.options.map(opt => {
                const selected = isMultiStep
                  ? (answers.priorities || []).includes(opt.value)
                  : answers[currentStep.id] === opt.value;
                return (
                  <VisualCard
                    key={opt.value}
                    selected={selected}
                    onClick={() => isMultiStep ? toggleMulti(opt.value) : selectSingle(opt.value)}
                    img={opt.img}
                    fallbackImg={opt.fallbackImg}
                    bg={opt.bg}
                    label={opt.label}
                    height={cardHeight}
                    order={isMultiStep && selected ? (answers.priorities || []).indexOf(opt.value) + 1 : undefined}
                  />
                );
              })}
            </div>
          </div>

          {/* Navigation – am Handy als feste Leiste unten */}
          <style>{PF_NAV_CSS}</style>
          <div className="pf-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            {step > 0 ? (
              <button onClick={handleBack} style={S.btnGhost}>
                <ArrowLeft /> Zurück
              </button>
            ) : (
              <a href="/urlaub-fuer-alleinerziehende" style={{ ...S.btnGhost, textDecoration: 'none' }}>
                <ArrowLeft /> Zur Übersicht
              </a>
            )}

            <button
              onClick={handleNext}
              disabled={!canAdvance}
              style={{
                ...S.btnPrimary,
                opacity: canAdvance ? 1 : 0.4,
                cursor: canAdvance ? 'pointer' : 'not-allowed',
              }}
            >
              {step === totalSteps - 1 ? 'Ergebnis anzeigen' : 'Weiter'}
              <ArrowRight />
            </button>
          </div>

        </div>
      </Container>
    </div>
  );
}

// ── Preview view ────────────────────────────────────────────────────────────

// Bilder und Kurz-Begründungen für die Reisearten (eigene Bilder)
const TYPE_INFO = {
  'Strandurlaub':    { img: '/images/alleinerziehende/nordsee.jpg',       text: 'Stundenlange Beschäftigung am Wasser und kurze Wege zum Strand.' },
  'Ferienpark':      { img: '/images/alleinerziehende/ferienpark.jpg',    text: 'Pool, Animation und Restaurant auf einem Gelände.' },
  'Bauernhofurlaub': { img: '/images/alleinerziehende/bauernhof.jpg',     text: 'Tiere, Natur und viel Platz zum Spielen.' },
  'Camping':         { img: '/images/alleinerziehende/camping.jpg',       text: 'Günstig und frei – mit festem Stellplatz ganz entspannt.' },
  'All-Inclusive':   { img: '/images/alleinerziehende/all-inclusive.jpg', text: 'Verpflegung und Kinderclub inklusive, das Budget bleibt planbar.' },
  'Natururlaub':     { img: '/images/reisearten/natur.jpg',                text: 'Ruhe, frische Luft und kleine Abenteuer vor der Tür.' },
  'Städtetrip':      { img: '/images/alleinerziehende/staedtetrip.jpg',   text: 'Kurze Anreise, Parks und kinderfreundliche Museen.' },
  'Ferienwohnung':   { img: '/images/partner/ferienhaus.webp',             text: 'Eigene Küche und ein eigener Schlafbereich für dein Kind.' },
};

const optionLabel = (id, value) => STEPS.find(s => s.id === id)?.options.find(o => o.value === value)?.label ?? null;

function PreviewView({ answers, preview, onGoToEmailGate, onBack }) {
  const { reisearten, ziele, achten, hinweise } = preview;
  const profile = [
    { Icon: Baby, label: 'Kind', value: optionLabel('childAge', answers.childAge) },
    { Icon: Car, label: 'Anreise', value: optionLabel('travelMode', answers.travelMode) },
    { Icon: Wallet, label: 'Budget', value: optionLabel('budgetLevel', answers.budgetLevel) },
    { Icon: HeartHandshake, label: 'Betreuung', value: optionLabel('childcareNeed', answers.childcareNeed) },
  ].filter(p => p.value);

  return (
    <div className="pv">
      <style>{PV_CSS}</style>

      {/* Kopf */}
      <section className="pv-hero">
        <Container>
          <div className="pv-hero-in">
            <span className="pv-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" /> Eure erste Einschätzung</span>
            <h2 className="pv-title">Das passt zu <span>euch beiden</span></h2>
            <p className="pv-sub">Basierend auf deinen Angaben haben wir erste Reiseideen für dich und dein Kind zusammengestellt.</p>
            {profile.length > 0 && (
              <ul className="pv-profile">
                {profile.map(({ Icon, label, value }) => (
                  <li key={label}>
                    <span className="pv-profile-icon"><Icon size={16} strokeWidth={2.2} aria-hidden="true" /></span>
                    <span><small>{label}</small>{value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </section>

      <Container>
        <div className="pv-grid">
          <div className="pv-main">

            {reisearten.length > 0 && (
              <section className="pv-card">
                <h3 className="pv-h3"><span className="pv-ico pv-ico-sky"><Compass size={18} strokeWidth={2.2} aria-hidden="true" /></span>Passende Reisearten für euch</h3>
                <div className="pv-types">
                  {reisearten.map(t => {
                    const info = TYPE_INFO[t] ?? { img: '/images/reisearten/familie.jpg', text: '' };
                    return (
                      <div key={t} className="pv-type">
                        <span className="pv-type-img"><img src={info.img} alt={t} loading="lazy" /></span>
                        <span className="pv-type-body">
                          <strong>{t}</strong>
                          {info.text && <span>{info.text}</span>}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {ziele.length > 0 && (
              <section className="pv-card">
                <h3 className="pv-h3"><span className="pv-ico pv-ico-cyan"><MapPin size={18} strokeWidth={2.2} aria-hidden="true" /></span>Passende Zielrichtungen</h3>
                <ol className="pv-dests">
                  {ziele.map((z, i) => (
                    <li key={z}><b>{i + 1}</b><span>{z}</span></li>
                  ))}
                </ol>
                <p className="pv-note">Im nächsten Schritt bekommst du daraus konkrete Reiseziele mit Reisezeit und Kosten.</p>
              </section>
            )}

            {achten.length > 0 && (
              <section className="pv-card">
                <h3 className="pv-h3"><span className="pv-ico pv-ico-violet"><ListChecks size={18} strokeWidth={2.2} aria-hidden="true" /></span>Worauf ihr besonders achten solltet</h3>
                <ul className="pv-checks">
                  {achten.map(a => (
                    <li key={a}><span><Check size={13} strokeWidth={3.2} aria-hidden="true" /></span>{a}</li>
                  ))}
                </ul>
              </section>
            )}

            {hinweise.length > 0 && (
              <section className="pv-card pv-warn">
                <h3 className="pv-h3"><span className="pv-ico pv-ico-amber"><AlertTriangle size={18} strokeWidth={2.2} aria-hidden="true" /></span>Ehrlicher Hinweis</h3>
                {hinweise.map((h, i) => <p key={i}>{h}</p>)}
              </section>
            )}
          </div>

          {/* Nächster Schritt (am Rechner rechts mitlaufend) */}
          <aside className="pv-side">
            <div className="pv-cta">
              <span className="pv-cta-kicker">Nächster Schritt</span>
              <h3>Möchtest du daraus konkrete Reiseideen machen?</h3>
              <p>ApeAround kann deine Angaben nutzen, um daraus passende Reisevorschläge mit Zielideen, Budgeteinschätzung und Unterkunfts-Tipps zu erstellen.</p>
              <ul>
                <li><MapPin size={15} strokeWidth={2.2} aria-hidden="true" /> Konkrete Reiseziele für euch</li>
                <li><PiggyBank size={15} strokeWidth={2.2} aria-hidden="true" /> Ehrliche Budgeteinschätzung</li>
                <li><BedDouble size={15} strokeWidth={2.2} aria-hidden="true" /> Tipps zur passenden Unterkunft</li>
              </ul>
              <button onClick={onGoToEmailGate} className="pv-btn">
                Konkrete Reiseideen erstellen <ArrowRight />
              </button>
              <button onClick={onBack} className="pv-btn-ghost">
                <Pencil size={14} strokeWidth={2.2} aria-hidden="true" /> Antworten bearbeiten
              </button>
              <span className="pv-cta-note"><Lock size={12} strokeWidth={2.2} aria-hidden="true" /> Kostenlos und unverbindlich</span>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}

const PV_CSS = `
.pv{min-height:100vh;padding-bottom:80px;background:linear-gradient(90deg,#EAF3FF 0%,#F8FAFF 18%,#F8FAFF 82%,#EAF3FF 100%)}
.pv-hero{position:relative;overflow:hidden;padding:calc(80px + clamp(36px,6vw,64px)) 0 clamp(70px,9vw,96px);background:radial-gradient(circle at 85% 10%,rgba(14,165,233,.35) 0%,transparent 45%),radial-gradient(circle at 5% 95%,rgba(139,92,246,.25) 0%,transparent 45%),linear-gradient(135deg,#0F172A 0%,#12324A 100%)}
.pv-hero-in{max-width:760px}
.pv-kicker{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;background:rgba(14,165,233,.18);border:1px solid rgba(56,189,248,.45);color:#7DD3FC;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-bottom:16px}
.pv-title{margin:0 0 12px;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:clamp(30px,5vw,50px);font-weight:900;line-height:1.08;letter-spacing:-.03em;color:#fff}
.pv-title span{background:linear-gradient(90deg,#38BDF8 0%,#A78BFA 60%,#FBBF24 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.pv-sub{margin:0;max-width:580px;font-size:clamp(15px,1.8vw,17px);line-height:1.7;color:#CBD5E1}
.pv-profile{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 0;padding:0;list-style:none}
.pv-profile li{display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(6px);color:#fff;font-size:13.5px;font-weight:700}
.pv-profile li small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#94A3B8}
.pv-profile-icon{width:32px;height:32px;border-radius:10px;background:rgba(56,189,248,.2);color:#7DD3FC;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.pv-grid{display:grid;grid-template-columns:1fr;gap:20px;margin-top:-44px;position:relative;z-index:2}
@media (min-width:1000px){.pv-grid{grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start}}
.pv-main{display:flex;flex-direction:column;gap:18px;min-width:0}
.pv-card{background:#fff;border:1px solid #E2E8F0;border-radius:22px;padding:clamp(20px,3vw,28px);box-shadow:0 10px 30px rgba(15,23,42,.06)}
.pv-h3{display:flex;align-items:center;gap:12px;margin:0 0 18px;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:clamp(17px,2vw,19px);font-weight:800;color:#0F172A}
.pv-ico{width:40px;height:40px;flex-shrink:0;border-radius:12px;display:flex;align-items:center;justify-content:center}
.pv-ico-sky{background:#E0F2FE;color:#0284C7}.pv-ico-cyan{background:#CFFAFE;color:#0E7490}.pv-ico-violet{background:#EDE9FE;color:#7C3AED}.pv-ico-amber{background:#FEF3C7;color:#D97706}
.pv-types{display:grid;grid-template-columns:1fr;gap:12px}
@media (min-width:600px){.pv-types{grid-template-columns:1fr 1fr}}
.pv-type{display:flex;align-items:stretch;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;background:#F8FAFF}
.pv-type-img{position:relative;width:104px;flex-shrink:0;background:#E2E8F0}
.pv-type-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pv-type-body{display:flex;flex-direction:column;gap:3px;padding:12px 14px;font-size:13px;line-height:1.5;color:#64748B}
.pv-type-body strong{font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:15px;color:#0F172A}
.pv-dests{display:grid;grid-template-columns:1fr;gap:8px;margin:0;padding:0;list-style:none}
@media (min-width:600px){.pv-dests{grid-template-columns:1fr 1fr;gap:10px}}
@media (min-width:1200px){.pv-dests{grid-template-columns:repeat(3,1fr)}}
.pv-dests li{display:flex;align-items:center;gap:10px;padding:10px 14px;min-width:0;hyphens:auto;border-radius:14px;background:linear-gradient(135deg,#ECFEFF 0%,#F0F9FF 100%);border:1px solid #A5F3FC;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:14.5px;font-weight:700;color:#0F172A}
.pv-dests b{width:26px;height:26px;flex-shrink:0;border-radius:50%;background:#06B6D4;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center}
.pv-note{margin:14px 0 0;font-size:13px;color:#64748B}
.pv-checks{display:flex;flex-direction:column;gap:12px;margin:0;padding:0;list-style:none}
.pv-checks li{display:flex;align-items:flex-start;gap:12px;font-size:14.5px;line-height:1.6;color:#334155}
.pv-checks li>span{width:24px;height:24px;flex-shrink:0;border-radius:50%;background:#8B5CF6;color:#fff;display:flex;align-items:center;justify-content:center;margin-top:1px}
.pv-warn{background:#FFFBEB;border-color:#FDE68A}
.pv-warn .pv-h3{color:#92400E}
.pv-warn p{margin:0 0 10px;font-size:14.5px;line-height:1.7;color:#78350F}
.pv-warn p:last-child{margin:0}
.pv-side{min-width:0}
@media (min-width:1000px){.pv-side{position:sticky;top:104px}}
.pv-cta{display:flex;flex-direction:column;gap:12px;padding:clamp(22px,3vw,28px);border-radius:24px;color:#fff;background:radial-gradient(circle at 90% 0%,rgba(14,165,233,.4) 0%,transparent 55%),linear-gradient(160deg,#0F172A 0%,#12324A 100%);box-shadow:0 20px 50px rgba(15,23,42,.25)}
.pv-cta-kicker{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#7DD3FC}
.pv-cta h3{margin:0;color:#fff;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:clamp(19px,2.2vw,22px);font-weight:800;line-height:1.3}
.pv-cta p{margin:0;font-size:14px;line-height:1.65;color:#CBD5E1}
.pv-cta ul{display:flex;flex-direction:column;gap:8px;margin:2px 0 6px;padding:0;list-style:none}
.pv-cta li{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;color:#E2E8F0}
.pv-cta li svg{color:#4ADE80}
.pv-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:13px 22px;border:none;border-radius:14px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 8px 26px rgba(14,165,233,.4)}
.pv-btn-ghost{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:10px 18px;border-radius:12px;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.18);color:#CBD5E1;font-family:var(--font-heading,"Poppins",system-ui,sans-serif);font-size:14px;font-weight:600;cursor:pointer}
.pv-cta-note{display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:12px;color:#94A3B8}
`;

// ── Loading view ────────────────────────────────────────────────────────────

const LOADING_STEPS = [
  'Eure Angaben werden ausgewertet',
  'Kinderfreundliche Ziele werden gesucht',
  'Anreise und Budget werden geprüft',
  'Unterkünfte mit kurzen Wegen werden verglichen',
  'Eure Reiseideen werden vorbereitet',
];

function LoadingView({ done, onFinished }) {
  return (
    <div style={{
      minHeight: '100vh', padding: 'calc(80px + clamp(24px,5vw,56px)) 16px clamp(40px,6vw,72px)',
      background: 'radial-gradient(circle at 85% 15%,rgba(14,165,233,.14) 0%,transparent 45%),linear-gradient(90deg,#EAF3FF 0%,#F8FAFF 20%,#F8FAFF 80%,#EAF3FF 100%)',
    }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', background: '#FFFFFF', borderRadius: '28px', border: '1px solid #E2E8F0', boxShadow: '0 24px 60px rgba(15,23,42,0.10)' }}>
        <TravelFunnelLoading steps={LOADING_STEPS} title="Eure Reiseideen entstehen" badge="Für dich und dein Kind" done={done} onFinished={onFinished} />
      </div>
    </div>
  );
}

// ── Error view ──────────────────────────────────────────────────────────────

function ErrorView({ msg, onBack }) {
  return (
    <div style={{
      minHeight: '100vh', background: '#F8FAFF',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      paddingTop: '80px', padding: '80px 24px',
      textAlign: 'center',
    }}>
      <div style={{
        width: '56px', height: '56px', borderRadius: '16px',
        background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '24px',
      }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <h2 style={{ ...S.heading, fontSize: '22px', marginBottom: '12px' }}>
        Das hat leider nicht geklappt
      </h2>
      <p style={{ fontSize: '15px', color: '#64748B', maxWidth: '420px', lineHeight: 1.7, marginBottom: '32px' }}>
        {msg}
      </p>
      <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={onBack} style={S.btnPrimary}>
          Nochmal versuchen
        </button>
        <a href="/urlaub-fuer-alleinerziehende" style={{ ...S.btnGhost, textDecoration: 'none' }}>
          Zurück zur Übersicht
        </a>
      </div>
    </div>
  );
}

// Am Handy bleibt die Weiter-Leiste unten sichtbar (auch bei langen Kartenlisten)
const PF_NAV_CSS = `
@media (max-width:640px){
  .pf-nav{position:sticky;bottom:0;z-index:30;margin:0 calc(50% - 50vw);padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:rgba(255,255,255,.97);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-top:1px solid #E2E8F0;box-shadow:0 -6px 18px rgba(15,23,42,.06)}
}
`;
