'use client';

import { useState, useEffect, useRef } from 'react';
import { MapPin, Calendar, Car, ChevronDown, Shield, CheckCircle, Tag, Plane, Building2, TrainFront } from 'lucide-react';
import LandingPageHero from '@/components/layout/LandingPageHero';
import { buildCheck24CarRentalUrl, resolveCarRentalPickup } from '@/lib/car-rental-config';

const HERO_IMAGE = '/images/mietwagen/mietwagen-hero.jpg';

const DRIVER_AGE_OPTIONS = [
  { value: '25', label: '25+ Jahre (Standard)' },
  { value: '21', label: '21–24 Jahre' },
  { value: '18', label: '18–20 Jahre' },
  { value: '65', label: '65+ Jahre' },
];

const TRUST_BADGES = [
  { Icon: CheckCircle, text: 'Über 500 Anbieter weltweit' },
  { Icon: Tag,         text: 'Kostenloser Vergleich' },
  { Icon: Car,         text: 'Powered by CHECK24' },
];

const inputBase = {
  width: '100%',
  padding: '13px 16px 13px 44px',
  border: '1.5px solid #E2E8F0',
  borderRadius: '12px',
  fontSize: '15px',
  color: '#0F172A',
  background: '#F8FAFC',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  transition: 'border-color 0.15s ease, background 0.15s ease',
};

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: '#64748B',
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
  marginBottom: '7px',
};

function onFocusInput(e)  { e.target.style.borderColor = '#0EA5E9'; e.target.style.background = '#FFFFFF'; }
function onBlurInput(e)   { e.target.style.borderColor = '#E2E8F0'; e.target.style.background = '#F8FAFC'; }

export default function CarRentalHero({ focus }) {
  const [pickupLocation, setPickupLocation] = useState('');
  const [pickupDate,     setPickupDate]     = useState('');
  const [returnDate,     setReturnDate]     = useState('');
  const [driverAge,      setDriverAge]      = useState('25');
  const [pickup,         setPickup]         = useState(null);   // gewählter CHECK24-Ort { id, name }
  const [suggestions,    setSuggestions]    = useState([]);
  const [open,           setOpen]           = useState(false);
  const [active,         setActive]         = useState(-1);
  const [error,          setError]          = useState('');
  const boxRef = useRef(null);
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  // Ortsvorschläge (CHECK24-Ortssuche über unsere API), leicht verzögert
  useEffect(() => {
    const q = pickupLocation.trim();
    if (pickup && pickup.name === q) return undefined;
    if (q.length < 2) { setSuggestions([]); return undefined; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/car-rental/suggest?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const data = await res.json();
        setSuggestions(Array.isArray(data.results) ? data.results : []);
        setActive(-1);
      } catch (_) { /* abgebrochen oder offline */ }
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [pickupLocation, pickup]);

  useEffect(() => {
    const onDown = e => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const choose = (s) => {
    setPickup(s);
    setPickupLocation(s.name);
    setSuggestions([]);
    setOpen(false);
    setError('');
  };

  const onLocationKey = (e) => {
    if (!open || !suggestions.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(suggestions[active]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const loc = pickupLocation.trim();
    if (!loc) { setError('Bitte gib einen Abholort ein.'); return; }
    if (pickupDate && returnDate && returnDate < pickupDate) { setError('Das Rückgabedatum liegt vor dem Abholdatum.'); return; }
    setError('');

    // Ohne Auswahl aus der Liste: bekannter Ort oder erster Vorschlag
    let chosen = pickup && pickup.name === loc ? pickup : null;
    if (!chosen) {
      const known = resolveCarRentalPickup(loc);
      if (known) chosen = { id: known.id, name: known.label };
      else if (suggestions[0]) chosen = suggestions[0];
    }

    const carUrl = buildCheck24CarRentalUrl({
      pickupId:       chosen?.id,
      pickupLocation: loc,
      pickupDate:     pickupDate  || undefined,
      returnDate:     returnDate  || undefined,
      driverAge:      driverAge   || undefined,
    });
    const url = `/go/check24?url=${encodeURIComponent(carUrl)}`;
    const win = window.open(url, '_blank');
    if (win) { try { win.opener = null; } catch (_) {} }
    else window.location.href = url;
  };

  const typeIcon = t => (t === 'airport' ? Plane : t === 'railway' ? TrainFront : Building2);

  return (
    <LandingPageHero
      focus={focus}
      backgroundImage={HERO_IMAGE}
      backgroundPosition="right center"
      overlayGradient="linear-gradient(90deg, rgba(15,23,42,0.50) 0%, rgba(15,23,42,0.24) 45%, rgba(15,23,42,0.05) 100%)"
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'clamp(36px, 4vw, 56px) clamp(16px, 4vw, 40px)', position: 'relative', zIndex: 1 }}>
        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', background: 'rgba(12,26,58,0.55)', border: '1px solid rgba(56,189,248,0.55)', borderRadius: '20px', padding: '5px 14px', marginBottom: '20px', backdropFilter: 'blur(6px)' }}>
          <Car size={13} strokeWidth={2} color="#7DD3FC" />
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#BAE6FD', letterSpacing: '0.5px' }}>Mietwagen-Vergleich</span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(28px, 4vw, 46px)',
          fontWeight: 900,
          color: '#FFFFFF',
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
          margin: '0 0 14px',
          maxWidth: '900px',
        }}>
          Mietwagen vergleichen –{' '}
          <span style={{ color: '#38BDF8' }}>günstige Angebote</span>{' '}
          für deinen Urlaub
        </h1>

        <p className="hero-lead" style={{ fontSize: 'clamp(15px, 1.5vw, 18px)', color: 'rgba(255,255,255,0.92)', margin: '0 0 24px', maxWidth: '620px', lineHeight: 1.6 }}>
          Mietwagen-Angebote für deinen Urlaub suchen und vergleichen. Gib deinen Abholort und Zeitraum an und sieh dir passende Fahrzeuge bei CHECK24 an.
        </p>

        {/* Search card */}
        <form
          onSubmit={handleSubmit}
          style={{
            background: '#FFFFFF',
            borderRadius: '24px',
            padding: 'clamp(20px, 3vw, 32px)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.28)',
            maxWidth: '900px',
          }}
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '20px',
          }}>
            {/* Abholort */}
            <div ref={boxRef} style={{ position: 'relative' }}>
              <label htmlFor="cr-pickup" style={labelStyle}>Abholort</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={16} strokeWidth={2} color="#94A3B8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  id="cr-pickup"
                  type="text"
                  placeholder="z.B. Mallorca, Miami…"
                  value={pickupLocation}
                  onChange={e => { setPickupLocation(e.target.value); setPickup(null); setOpen(true); }}
                  onKeyDown={onLocationKey}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  role="combobox"
                  aria-expanded={open && suggestions.length > 0}
                  aria-controls="cr-pickup-list"
                  aria-autocomplete="list"
                  style={{ ...inputBase, fontSize: '16px' }}
                  onFocus={e => { onFocusInput(e); setOpen(true); }}
                  onBlur={onBlurInput}
                />
              </div>
              {open && suggestions.length > 0 && (
                <ul id="cr-pickup-list" role="listbox" className="cr-suggest">
                  {suggestions.map((s, i) => {
                    const Icon = typeIcon(s.type);
                    return (
                      <li key={s.id} role="option" aria-selected={i === active}>
                        <button
                          type="button"
                          className={i === active ? 'is-active' : ''}
                          onPointerDown={e => e.preventDefault()}
                          onClick={() => choose(s)}
                        >
                          <Icon size={16} strokeWidth={2} aria-hidden="true" />
                          <span className="cr-s-name">{s.name}{s.iata ? ` (${s.iata})` : ''}</span>
                          {s.country && <span className="cr-s-country">{s.country}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Abholdatum */}
            <div>
              <label style={labelStyle}>Abholdatum</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={16} strokeWidth={2} color="#94A3B8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', zIndex: 1 }} />
                <input
                  type="date"
                  aria-label="Abholdatum"
                  min={today}
                  value={pickupDate}
                  onChange={e => { setPickupDate(e.target.value); if (returnDate && e.target.value && returnDate < e.target.value) setReturnDate(''); }}
                  style={{ ...inputBase, fontSize: '16px', minHeight: '50px' }}
                  onFocus={onFocusInput}
                  onBlur={onBlurInput}
                />
              </div>
            </div>

            {/* Rückgabedatum */}
            <div>
              <label style={labelStyle}>Rückgabedatum</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={16} strokeWidth={2} color="#94A3B8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', zIndex: 1 }} />
                <input
                  type="date"
                  aria-label="Rückgabedatum"
                  min={pickupDate || today}
                  value={returnDate}
                  onChange={e => setReturnDate(e.target.value)}
                  style={{ ...inputBase, fontSize: '16px', minHeight: '50px' }}
                  onFocus={onFocusInput}
                  onBlur={onBlurInput}
                />
              </div>
            </div>

            {/* Fahreralter */}
            <div>
              <label style={labelStyle}>Fahreralter</label>
              <div style={{ position: 'relative' }}>
                <select
                  value={driverAge}
                  onChange={e => setDriverAge(e.target.value)}
                  aria-label="Fahreralter"
                  style={{ ...inputBase, fontSize: '16px', paddingLeft: '16px', appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer' }}
                  onFocus={onFocusInput}
                  onBlur={onBlurInput}
                >
                  {DRIVER_AGE_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} strokeWidth={2} color="#94A3B8" style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" style={{ margin: '-6px 0 14px', fontSize: '14px', fontWeight: 600, color: '#B91C1C' }}>{error}</p>
          )}

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '16px 32px',
              borderRadius: '14px',
              border: 'none',
              background: 'linear-gradient(135deg, #F97316 0%, #FBBF24 100%)',
              color: '#FFFFFF',
              fontSize: '17px',
              fontWeight: 800,
              fontFamily: 'var(--font-heading)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 6px 24px rgba(249,115,22,0.40)',
              letterSpacing: '-0.01em',
              transition: 'filter 0.15s ease, transform 0.15s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.filter = 'brightness(1.05)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.filter = 'none'; e.currentTarget.style.transform = 'none'; }}
          >
            <Car size={20} strokeWidth={2} />
            Jetzt Mietwagen finden
          </button>

          <p style={{ textAlign: 'center', fontSize: '11px', color: '#94A3B8', marginTop: '12px', marginBottom: 0, lineHeight: 1.6 }}>
            Bei CHECK24 sind Abholort, Zeitraum und Fahreralter schon eingetragen. Startet die Suche nicht von selbst, dort auf „Mietwagen finden“ klicken.<br />
            Hinweis: Bei einer Weiterleitung zu CHECK24 kann ApeAround eine Provision erhalten. Für dich entstehen keine zusätzlichen Kosten.{' '}
            <a href="/affiliate-hinweis" style={{ color: '#94A3B8', textDecoration: 'underline' }}>Mehr erfahren</a>
          </p>
          <style>{SUGGEST_CSS}</style>
        </form>

        {/* Trust badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginTop: '28px' }}>
          {TRUST_BADGES.map(({ Icon, text }) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Icon size={14} strokeWidth={2} color="rgba(255,255,255,0.70)" />
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.80)', fontWeight: 500 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </LandingPageHero>
  );
}

const SUGGEST_CSS = `
.cr-suggest{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:30;list-style:none;margin:0;padding:6px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;box-shadow:0 18px 40px rgba(15,23,42,.18);max-height:300px;overflow-y:auto;-webkit-overflow-scrolling:touch;min-width:min(340px,calc(100vw - 64px))}
.cr-suggest button{width:100%;display:flex;align-items:center;gap:10px;padding:11px 10px;min-height:46px;border:0;background:none;border-radius:10px;text-align:left;cursor:pointer;font:inherit;color:#0F172A;-webkit-tap-highlight-color:transparent}
.cr-suggest button svg{color:#64748B;flex-shrink:0}
.cr-suggest button:hover,.cr-suggest button.is-active{background:#F0F9FF}
.cr-s-name{flex:1;font-size:14.5px;font-weight:600;line-height:1.3}
.cr-s-country{font-size:12.5px;color:#64748B;white-space:nowrap}
`;
