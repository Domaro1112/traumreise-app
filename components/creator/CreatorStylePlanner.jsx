'use client';

// „Reise wie …“: Reisefinder, vorausgefüllt mit dem Reisestil des Creators.
// Der Besucher passt nur Reisezeit, Budget und Dauer an – das Ergebnis zeigt
// passende Ziele und dazu die Tipps des Creators (Buchungen laufen über seinen Code).

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, ArrowRight, Heart, Check, Loader2 } from 'lucide-react';
import { STYLE_MOODS } from '@/lib/creator-style';
import { BUDGET_MAP, DURATION_MAP } from '@/lib/travel/affiliateUrls';

const SEASONS = [
  { id: 'flex', label: 'Flexibel' }, { id: 'spring', label: 'Frühling' }, { id: 'summer', label: 'Sommer' },
  { id: 'autumn', label: 'Herbst' }, { id: 'winter', label: 'Winter' },
];
const BUDGETS = [
  { id: 'open', label: 'Flexibel' }, { id: 'budget', label: 'Sparsam' }, { id: 'mid', label: 'Mittelklasse' },
  { id: 'comfort', label: 'Komfort' }, { id: 'luxury', label: 'Luxus' },
];
const DURATIONS = [
  { id: 'flexible', label: 'Flexibel' }, { id: 'short_trip', label: 'Kurztrip' }, { id: 'one_week', label: 'Eine Woche' },
  { id: 'two_weeks', label: 'Zwei Wochen' }, { id: 'long_trip', label: 'Drei Wochen+' },
];

function Chips({ options, value, onChange, multi = false, max = 3 }) {
  return (
    <div className="csp-chips">
      {options.map(o => {
        const on = multi ? value.includes(o.id) : value === o.id;
        const full = multi && !on && value.length >= max;
        return (
          <button key={o.id} type="button" aria-pressed={on} disabled={full}
            className={`csp-chip${on ? ' is-on' : ''}`}
            onClick={() => onChange(multi ? (on ? value.filter(v => v !== o.id) : [...value, o.id]) : o.id)}>
            {on && <Check size={14} strokeWidth={3} aria-hidden="true" />}{o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function CreatorStylePlanner({ slug, name, image, hero, moods: initialMoods = [], interests = [], favourites = [], refCode = null }) {
  const router = useRouter();
  const first = String(name ?? '').split(' ')[0] || name;
  const [moods, setMoods] = useState(initialMoods);
  const [season, setSeason] = useState('flex');
  const [budget, setBudget] = useState('open');
  const [duration, setDuration] = useState('flexible');
  const [preferFavs, setPreferFavs] = useState(favourites.length > 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/traumreise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moodIds: moods,
          interests: [...moods.map(id => STYLE_MOODS.find(m => m.id === id)?.label ?? id), ...interests],
          freeText: preferFavs && favourites.length ? `Lieblingsziele von ${first}: ${favourites.join(', ')}` : '',
          season,
          budget: BUDGET_MAP[budget] || 'open',
          duration: DURATION_MAP[duration] || 'week',
          source: `creator:${slug}`,
          creator: slug,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.id) throw new Error(data.error || 'Das hat leider nicht geklappt. Bitte versuch es noch einmal.');
      router.push(`/traumreise/${data.id}${refCode ? `?ref=${encodeURIComponent(refCode)}` : ''}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <>
      <section className="csp-hero hero-fade" style={{ '--hero-fade-rgb': '248 250 252' }}>
        {hero && <img src={hero} alt={`Reisebild von ${name}`} className="csp-hero-img" />}
        <span className="csp-hero-shade" aria-hidden="true" />
        <div className="csp-wrap hero-fade-top">
          <Link href={`/creator/${slug}`} className="csp-back">← Zum Profil von {first}</Link>
          <div className="csp-id">
            {image ? <img src={image} alt={`Profilbild von ${name}`} className="csp-ava" /> : <span className="csp-ava csp-ava-txt">{first.slice(0, 1)}</span>}
            <div>
              <span className="csp-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />Reiseplaner</span>
              <h1 className="csp-h1">Reise wie {first}</h1>
            </div>
          </div>
          <p className="csp-lede">{first}s Reisestil ist schon eingestellt. Wähl noch Reisezeit, Budget und Dauer – du bekommst passende Ziele und dazu {first}s Tipps.</p>
        </div>
      </section>

      <div className="csp-wrap">
        <div className="csp-card">
          <div className="csp-step">
            <h2 className="csp-h2"><span>1</span>{first}s Reisestil</h2>
            <p className="csp-hint">Vorausgewählt nach {first}s Profil – du kannst bis zu drei Stimmungen ändern.</p>
            <Chips options={STYLE_MOODS} value={moods} onChange={setMoods} multi />
          </div>
          <div className="csp-step">
            <h2 className="csp-h2"><span>2</span>Wann möchtest du reisen?</h2>
            <Chips options={SEASONS} value={season} onChange={setSeason} />
          </div>
          <div className="csp-step">
            <h2 className="csp-h2"><span>3</span>Dein Budget pro Person</h2>
            <Chips options={BUDGETS} value={budget} onChange={setBudget} />
          </div>
          <div className="csp-step">
            <h2 className="csp-h2"><span>4</span>Wie lange?</h2>
            <Chips options={DURATIONS} value={duration} onChange={setDuration} />
          </div>
          {favourites.length > 0 && (
            <label className={`csp-fav${preferFavs ? ' is-on' : ''}`}>
              <input type="checkbox" checked={preferFavs} onChange={e => setPreferFavs(e.target.checked)} />
              <span className="csp-fav-ic"><Heart size={16} strokeWidth={2.4} aria-hidden="true" /></span>
              <span>
                <b>{first}s Lieblingsziele bevorzugen</b>
                <span className="csp-fav-list">{favourites.join(' · ')}</span>
              </span>
            </label>
          )}
          {error && <p className="csp-err" role="alert">{error}</p>}
          <button type="button" className="csp-go" onClick={submit} disabled={busy || moods.length === 0}>
            {busy ? <><Loader2 size={18} className="csp-spin" aria-hidden="true" />Suche Ziele im Stil von {first} …</> : <>Meine Reise im Stil von {first} finden<ArrowRight size={18} strokeWidth={2.6} aria-hidden="true" /></>}
          </button>
          <p className="csp-small">Kostenlos, ohne Anmeldung. Ergebnis in wenigen Sekunden.</p>
        </div>
      </div>

      <style>{`
.csp-wrap{width:100%;max-width:860px;margin:0 auto;padding:0 clamp(16px,4vw,32px);box-sizing:border-box}
.csp-hero{position:relative;overflow:hidden;background:#0C1A2E;color:#fff;padding:clamp(40px,7vw,80px) 0 clamp(90px,12vw,140px)}
.csp-hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
.csp-hero-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,26,46,.62),rgba(12,26,46,.8))}
.csp-back{display:inline-block;margin-bottom:22px;color:#CBD5E1;font-size:14px;font-weight:600;text-decoration:none}
.csp-back:hover{color:#fff}
.csp-id{display:flex;align-items:center;gap:16px}
.csp-ava{width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid #fff;flex-shrink:0;box-shadow:0 8px 24px rgba(0,0,0,.3)}
.csp-ava-txt{display:grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#0EA5E9);font:800 28px/1 var(--font-heading,Poppins),sans-serif}
.csp-kicker{display:inline-flex;align-items:center;gap:6px;color:#C4B5FD;font:800 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.csp-h1{margin:6px 0 0;color:#fff;font:800 clamp(30px,5vw,46px)/1.1 var(--font-heading,Poppins),sans-serif;letter-spacing:-.02em;text-shadow:0 2px 16px rgba(0,0,0,.35)}
.csp-lede{margin:16px 0 0;max-width:620px;font-size:16.5px;line-height:1.6;color:#E2E8F0}
.csp-card{position:relative;z-index:3;margin:-56px auto 72px;background:#fff;border:1px solid #E2E8F0;border-radius:24px;padding:clamp(20px,4vw,36px);box-shadow:0 20px 50px rgba(15,23,42,.10)}
.csp-step{margin-bottom:26px}
.csp-h2{display:flex;align-items:center;gap:10px;margin:0 0 6px;font:800 18px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.csp-h2 span{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#EDE9FE;color:#6D28D9;font-size:13px;flex-shrink:0}
.csp-hint{margin:0 0 12px 38px;font-size:13.5px;color:#64748B}
.csp-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.csp-chip{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff;color:#334155;font:700 14px/1 var(--font-heading,Poppins),sans-serif;cursor:pointer;transition:border-color .15s,background .15s}
.csp-chip:hover:not(:disabled){border-color:#A78BFA}
.csp-chip.is-on{border-color:#7C3AED;background:#F5F3FF;color:#5B21B6}
.csp-chip:disabled{opacity:.45;cursor:not-allowed}
.csp-fav{display:flex;align-items:flex-start;gap:12px;padding:14px 16px;border-radius:16px;border:1.5px solid #E2E8F0;cursor:pointer;margin-bottom:22px}
.csp-fav.is-on{border-color:#F9A8D4;background:#FDF2F8}
.csp-fav input{margin-top:4px;width:18px;height:18px;accent-color:#DB2777;flex-shrink:0}
.csp-fav-ic{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:#FCE7F3;color:#DB2777;flex-shrink:0}
.csp-fav b{display:block;font-size:15px;color:#0F172A}
.csp-fav-list{display:block;margin-top:3px;font-size:13px;color:#64748B;line-height:1.5}
.csp-err{margin:0 0 12px;color:#B91C1C;font-weight:700;font-size:14px}
.csp-go{width:100%;min-height:56px;display:flex;align-items:center;justify-content:center;gap:10px;border:0;border-radius:16px;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 16.5px/1.2 var(--font-heading,Poppins),sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(124,58,237,.32);padding:0 16px;text-align:center}
.csp-go:disabled{opacity:.7;cursor:wait}
.csp-spin{animation:cspSpin 1s linear infinite}
@keyframes cspSpin{to{transform:rotate(360deg)}}
.csp-small{margin:10px 0 0;text-align:center;font-size:13px;color:#94A3B8}
@media (max-width:560px){.csp-hint{margin-left:0}.csp-chip{padding:0 13px;font-size:13.5px}.csp-ava{width:60px;height:60px}}
@media (prefers-reduced-motion:reduce){.csp-spin{animation:none}}
      `}</style>
    </>
  );
}
