'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, Check, Lightbulb } from 'lucide-react';

// Schritte laufen einmal nacheinander durch und bleiben beim letzten stehen
const STEPS = [
  'Deine Wünsche werden ausgewertet',
  'Passende Traumziele werden gesucht',
  'Beste Reisezeiten werden geprüft',
  'Geheimtipps werden verglichen',
  'Dein Reiseplan wird vorbereitet',
];

const TIPS = [
  'In der Nebensaison sind Unterkünfte oft deutlich günstiger und die Strände leerer.',
  'Flüge unter der Woche sind häufig günstiger als am Wochenende.',
  'Vor der Buchung lohnt ein Blick auf die aktuellen Reisehinweise des Auswärtigen Amts.',
  'Eine Ferienwohnung mit Küche spart im Urlaub schnell einiges an Restaurantkosten.',
];

const IMAGES = [
  '/images/funnel/funnel-01.jpg',
  '/images/funnel/funnel-02.jpg',
  '/images/funnel/funnel-03.jpg',
  '/images/funnel/funnel-04.jpg',
  '/images/funnel/funnel-05.jpg',
  '/images/funnel/funnel-06.jpg',
];

// done: Ergebnis ist fertig → restliche Schritte werden zügig grün abgehakt, dann onFinished()
export default function TravelFunnelLoading({ steps = STEPS, title = 'Deine Traumreise entsteht', badge = 'Wird für dich zusammengestellt', done = false, onFinished = null }) {
  const [stepIdx,   setStepIdx]   = useState(0);
  const [imgIdx,    setImgIdx]    = useState(0);
  const [tipIdx,    setTipIdx]    = useState(0);
  const [progress,  setProgress]  = useState(0);
  const [imgErrors, setImgErrors] = useState({});

  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const allDone = stepIdx >= steps.length;

  // Fertig: verbleibende Schritte nacheinander abhaken, Balken auf 100 %
  useEffect(() => {
    if (!done) return;
    setProgress(100);
    const fi = setInterval(() => setStepIdx(i => Math.min(i + 1, steps.length)), 320);
    return () => clearInterval(fi);
  }, [done, steps.length]);

  // Alle Haken grün → kurz zeigen, dann weiter zur Auswertung
  useEffect(() => {
    if (!allDone) return;
    const t = setTimeout(() => onFinishedRef.current?.(), 700);
    return () => clearTimeout(t);
  }, [allDone]);

  useEffect(() => {
    const si = setInterval(() => setStepIdx(i => (i >= steps.length - 1 ? i : i + 1)), 1800);
    const ii = setInterval(() => setImgIdx(i => (i + 1) % IMAGES.length), 2400);
    const ti = setInterval(() => setTipIdx(i => (i + 1) % TIPS.length), 4200);
    const pi = setInterval(() => setProgress(p => {
      const remaining = 88 - p;
      if (remaining <= 0) return p;
      return p + Math.max(0.12, remaining * 0.042);
    }), 250);
    return () => { clearInterval(si); clearInterval(ii); clearInterval(ti); clearInterval(pi); };
  }, [steps.length]);

  return (
    <div className="tfl" role="status" aria-live="polite">
      <style>{CSS}</style>

      {/* Bilder (4:3, nur opacity wird animiert – kein Layout-Sprung) */}
      <div className="tfl-media">
        <div className="tfl-frame">
          {IMAGES.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              aria-hidden="true"
              onError={() => setImgErrors(e => ({ ...e, [i]: true }))}
              style={{
                opacity: i === imgIdx && !imgErrors[i] ? 1 : 0,
                display: imgErrors[i] ? 'none' : 'block',
              }}
            />
          ))}
          <span className="tfl-badge"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" /> {badge}</span>
        </div>
      </div>

      <div className="tfl-body">
        <div className="tfl-head">
          <span className="tfl-spin" aria-hidden="true"><Sparkles size={20} strokeWidth={2} color="#fff" /></span>
          <div>
            <p className="tfl-title">{title}</p>
            <p className="tfl-sub">{allDone ? 'Fertig – deine Auswertung wird geöffnet.' : 'Das dauert nur einen Moment.'}</p>
          </div>
        </div>

        <ol className="tfl-steps">
          {steps.map((s, i) => {
            const state = i < stepIdx ? 'done' : i === stepIdx ? 'now' : 'next';
            return (
              <li key={s} data-s={state}>
                <span className="tfl-dot" aria-hidden="true">
                  {state === 'done' ? <Check size={12} strokeWidth={3.5} /> : state === 'now' ? <span className="tfl-ring" /> : null}
                </span>
                <span>{s}{state === 'now' ? '…' : ''}</span>
              </li>
            );
          })}
        </ol>

        <div className="tfl-bar" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>

        <div className="tfl-tip">
          <Lightbulb size={16} strokeWidth={2.2} aria-hidden="true" />
          <p key={tipIdx}><strong>Gut zu wissen:</strong> {TIPS[tipIdx]}</p>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.tfl{display:grid;grid-template-columns:1fr;gap:24px;align-items:center;padding:clamp(20px,4vw,40px) clamp(16px,4vw,40px);text-align:left}
.tfl-media{width:100%;max-width:520px;margin:0 auto}
.tfl-frame{position:relative;padding-bottom:75%;border-radius:24px;overflow:hidden;background:linear-gradient(135deg,#1E3A5F 0%,#0369A1 100%);box-shadow:0 18px 44px rgba(15,23,42,.16)}
.tfl-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;transition:opacity .7s ease-in-out}
.tfl-badge{position:absolute;left:14px;bottom:14px;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(15,23,42,.62);backdrop-filter:blur(6px);color:#fff;font-size:12px;font-weight:700}
.tfl-body{display:flex;flex-direction:column;gap:18px;width:100%;max-width:520px;margin:0 auto}
.tfl-head{display:flex;align-items:center;gap:14px}
.tfl-spin{width:48px;height:48px;flex-shrink:0;border-radius:50%;background:linear-gradient(135deg,#0EA5E9 0%,#06B6D4 100%);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 28px rgba(14,165,233,.35);animation:spin 1.6s linear infinite}
.tfl-title{margin:0;font-family:var(--font-heading);font-size:clamp(19px,2.6vw,24px);font-weight:800;color:#0F172A;line-height:1.25}
.tfl-sub{margin:2px 0 0;font-size:13.5px;color:#64748B}
.tfl-steps{display:flex;flex-direction:column;gap:10px;margin:0;padding:0;list-style:none}
.tfl-steps li{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:14px;font-size:14.5px;font-weight:600;transition:background .3s,color .3s,border-color .3s;border:1px solid transparent}
.tfl-steps li[data-s="done"]{color:#15803D;background:#F0FDF4}
.tfl-steps li[data-s="now"]{color:#0F172A;background:#F0F9FF;border-color:#BAE6FD;box-shadow:0 6px 18px rgba(14,165,233,.12)}
.tfl-steps li[data-s="next"]{color:#94A3B8}
.tfl-dot{width:24px;height:24px;flex-shrink:0;border-radius:50%;display:flex;align-items:center;justify-content:center}
[data-s="done"] .tfl-dot{background:#22C55E;color:#fff}
[data-s="now"] .tfl-dot{background:#E0F2FE}
[data-s="next"] .tfl-dot{border:2px solid #E2E8F0}
.tfl-ring{width:14px;height:14px;border-radius:50%;border:2.5px solid #BAE6FD;border-top-color:#0EA5E9;animation:spin .9s linear infinite}
.tfl-bar{height:6px;border-radius:3px;background:#E2E8F0;overflow:hidden}
.tfl-bar span{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#0EA5E9 0%,#06B6D4 100%);transition:width .25s linear}
.tfl-tip{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;min-height:64px}
.tfl-tip svg{flex-shrink:0;margin-top:2px;color:#D97706}
.tfl-tip p{margin:0;font-size:13.5px;line-height:1.55;animation:fadeUp .4s ease both}
@media (min-width:860px){
  .tfl{grid-template-columns:minmax(0,11fr) minmax(0,9fr);gap:40px;padding:40px 44px}
  .tfl-media,.tfl-body{max-width:none;margin:0}
}
@media (max-width:520px){
  .tfl-steps li{padding:8px 12px;font-size:13.5px}
  .tfl-steps li[data-s="next"]{display:none}
}
`;
