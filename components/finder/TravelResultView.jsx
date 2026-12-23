'use client';

import { useState, useEffect, Fragment } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight, Sparkles, Share2, CheckCircle2,
  MapPin, Mail, RotateCcw, Plane, Compass, Briefcase,
  Car, CalendarDays, Backpack, Sun, ChevronDown, ChevronUp,
  Euro, Wallet, Gem, Hotel, MapPinned,
  Info, FileText, Check, Home, MessageCircleHeart, Shirt, Smartphone, Heart, Package, Award, AlertTriangle, Caravan, Tent, TentTree,
} from 'lucide-react';
import { moodOptions } from '@/data/finderOptions';
import { getDestinationImage } from '@/data/destinationImages';
import FerienparkSection from '@/components/finder/FerienparkSection';
import { EarningContext, useEarning, earns, sortByEarning } from '@/components/finder/EarningContext';
import { buildCheck24CarRentalUrl } from '@/lib/car-rental-config';

const MATCHES = [
  { pct: 96, label: 'Perfektes Match',     color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7' },
  { pct: 91, label: 'Sehr gutes Match',    color: '#0EA5E9', bg: '#EFF6FF', border: '#93C5FD' },
  { pct: 87, label: 'Geheimtipp für dich', color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD' },
];

const ACCENT = '#0EA5E9';

function goUrl(provider, rawUrl) {
  if (!rawUrl) return undefined;
  if (process.env.NODE_ENV !== 'production') {
    console.log('[AFFILIATE_BUTTON_HREF]', { component: 'TravelResultView', provider });
  }
  return `/go/${provider}?url=${encodeURIComponent(rawUrl)}`;
}

// Strips emoji and extra whitespace from a string
const stripEmoji = str => str.replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim();

// Split at first German connector with whitespace on both sides — everything before is a complete noun phrase
const CHIP_CONNECTOR_RX = /\s+(?:und|oder|mit|sowie|für|durch|über|unter|neben|zwischen|aber|sondern|an|in|auf|von|zu|nach|bei|am|im|zum|zur)\s+/i;

function chipify(text) {
  const clean = stripEmoji(text.replace(/^[^\wäöüÄÖÜ]+/, ''));
  const idx = clean.search(CHIP_CONNECTOR_RX);
  const phrase = (idx > 2 ? clean.slice(0, idx) : clean).trim();
  return phrase.split(/\s+/).slice(0, 4).join(' ').replace(/[.,!?:;–—]$/, '');
}

function getMatchReasons(result, personality, interests) {
  const seen = new Set();
  const out = [];
  for (const h of (result.highlights || []).slice(0, 3)) {
    const short = chipify(h);
    if (short.length >= 3 && !seen.has(short)) { seen.add(short); out.push(short); }
    if (out.length === 3) break;
  }
  for (const t of (personality?.types || []).slice(0, 1)) {
    if (!seen.has(t)) { seen.add(t); out.push(t); }
  }
  return out.slice(0, 4);
}

function buildWhyWon(result, personality, matchPct) {
  const reasons = [];
  (result.highlights || []).slice(0, 3).forEach(h => {
    const clean = stripEmoji(h).replace(/^[^\wäöüÄÖÜ]+/, '').replace(/[.,!?;]$/, '').trim();
    if (clean.length > 3) reasons.push(clean);
  });
  const matched = (result.matchReasons || []).filter(r => !/^Dein Wunsch/.test(r));
  const profileType = personality?.types?.[0] ? stripEmoji(personality.types[0]).trim() : null;
  if ((result.matchReasons || []).some(r => /^Dein Wunsch/.test(r))) reasons.push('Passt zu deinem persönlichen Wunsch');
  if (matched.length) reasons.push(`Passt zu deinen Wünschen: ${matched.slice(0, 3).join(', ')}`);
  else if (profileType) reasons.push(`Passt zu deinem Reiseprofil: ${profileType}`);
  if (result.budgetPerDay) reasons.push(`Tagesbudget vor Ort: ca. ${result.budgetPerDay}`);
  if (reasons.length < 5) reasons.push(`${matchPct}% Übereinstimmung mit deinen Reisewünschen`);
  return reasons.filter(r => r.length > 3).slice(0, 5);
}

// Creator-Tipp zum Ziel: nur wenn es einen freigegebenen Beitrag genau zu diesem Ziel gibt
const TIP_LABEL = { guide: 'Reiseguide', tip: 'Reisetipp', route: 'Reiseroute' };
function CreatorTipCard({ tip, destination }) {
  const first = String(tip.creatorName || '').split(' ')[0] || 'unserem Creator';
  const label = TIP_LABEL[tip.type] ?? 'Beitrag';
  const initials = String(tip.creatorName || 'A').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section aria-label={`Tipp von ${first} zu ${destination}`} className="ctip">
      <style>{CTIP_CSS}</style>
      <div className="ctip-main">
        <a href={tip.creatorHref} className="ctip-avatar" aria-label={`Profil von ${tip.creatorName}`}>
          {tip.creatorImage
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={tip.creatorImage} alt="" loading="lazy" />
            : <span>{initials}</span>}
        </a>
        <div className="ctip-body">
          <span className="ctip-kicker"><MessageCircleHeart size={13} strokeWidth={2.4} aria-hidden="true" /> {label} von {first} · Creator Club</span>
          <strong className="ctip-title">{tip.title}</strong>
          {tip.excerpt && <p className="ctip-text">{tip.excerpt}</p>}
          <a href={tip.href} className="ctip-btn">{label} lesen <ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" /></a>
        </div>
      </div>
      {tip.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ctip-cover" src={tip.cover} alt="" loading="lazy" />
      )}
    </section>
  );
}
const CTIP_CSS = `
.ctip{display:flex;gap:16px;align-items:stretch;margin-bottom:12px;padding:16px;border-radius:20px;background:linear-gradient(135deg,#FDF2F8 0%,#FFFFFF 60%);border:1px solid #FBCFE8;box-shadow:0 4px 18px rgba(15,23,42,.05)}
.ctip-main{display:flex;gap:14px;align-items:flex-start;flex:1;min-width:0}
.ctip-avatar{width:52px;height:52px;flex-shrink:0;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#FCE7F3;color:#9D174D;font-weight:800;font-size:16px;text-decoration:none;border:2px solid #fff;box-shadow:0 2px 8px rgba(157,23,77,.18)}
.ctip-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.ctip-body{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
.ctip-kicker{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#BE185D}
.ctip-title{font-family:var(--font-heading);font-size:16px;font-weight:800;color:#0F172A;line-height:1.3}
.ctip-text{margin:0;font-size:13.5px;line-height:1.55;color:#475569;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ctip-btn{margin-top:6px;display:inline-flex;align-items:center;gap:6px;padding:9px 14px;min-height:40px;border-radius:11px;background:#fff;border:1.5px solid #F9A8D4;color:#9D174D;font-size:13.5px;font-weight:700;text-decoration:none}
.ctip-btn:hover{background:#FDF2F8}
.ctip-cover{width:180px;flex-shrink:0;border-radius:14px;object-fit:cover;aspect-ratio:4/3;align-self:center}
@media (max-width:640px){
  .ctip{flex-direction:column-reverse;padding:14px}
  .ctip-cover{width:100%;aspect-ratio:16/9}
  .ctip-btn{align-self:stretch;justify-content:center}
}
`;

function SectionLabel({ text, color = ACCENT }) {
  return (
    <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color, fontFamily: 'var(--font-heading)', marginBottom: '3px' }}>
      {text}
    </div>
  );
}

function SectionTitle({ label, title, icon: Icon, iconColor = ACCENT, iconBg = '#EFF6FF', iconBorder = '#BFDBFE' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
      {Icon && (
        <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: iconBg, border: `1.5px solid ${iconBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={14} strokeWidth={2} color={iconColor} />
        </div>
      )}
      <div>
        {label && <SectionLabel text={label} color={iconColor} />}
        <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>{title}</h2>
      </div>
    </div>
  );
}

// Overlays direkt in <body> zeigen: Die Ergebnisseite hat eine Einblend-Animation (transform).
// Darin würde „position: fixed“ am Seitenanfang kleben statt mittig im sichtbaren Bereich zu erscheinen.
function Overlay({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // Hintergrund nicht mitscrollen
    return () => { document.body.style.overflow = prev; };
  }, []);
  return mounted ? createPortal(children, document.body) : null;
}

// Reisehinweis des Auswärtigen Amts (lib/traumreise/safety-notes.js)
function SafetyNote({ note, style }) {
  if (!note?.text) return null;
  return (
    <div role="note" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 14px', borderRadius: '14px', background: '#FFFBEB', border: '1px solid #FCD34D', color: '#78350F', fontSize: '13px', lineHeight: 1.55, ...style }}>
      <AlertTriangle size={16} strokeWidth={2.2} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        <strong style={{ color: '#92400E' }}>Reisehinweis: </strong>{note.text}
        {note.url && (
          <> <a href={note.url} target="_blank" rel="noopener noreferrer" style={{ color: '#B45309', fontWeight: 700, textDecoration: 'underline' }}>Aktuelle Hinweise des Auswärtigen Amts</a></>
        )}
        {note.asOf && <span style={{ color: '#A16207' }}> (Stand: {note.asOf})</span>}
      </div>
    </div>
  );
}

// Block „Lieber mit Camper oder Zelt?“ (lib/traumreise/camping-offers.js).
// Nur aktive Partner (earns), eigene Texte, keine Preise, als Anzeige gekennzeichnet.
const CAMPING_ICONS = { tuicamper: Caravan, eurocamp: TentTree, campinginfo: Tent };
function CampingOffers({ offers, earning, destination, style }) {
  const list = (offers || []).filter(o => earns(earning, o.key));
  if (!list.length) return null;
  return (
    <section aria-label="Camping-Angebote" style={{ background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', padding: 'clamp(16px,3vw,22px)', ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: 'clamp(17px,2.4vw,20px)', fontWeight: 800, color: '#0F172A', fontFamily: 'var(--font-heading)', lineHeight: 1.25 }}>
          Lieber mit Camper oder Zelt?
        </h2>
        <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#64748B', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '2px 7px' }}>Anzeige</span>
      </div>
      <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#64748B', lineHeight: 1.55 }}>
        Für {destination}: Camping-Angebote unserer Partner.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: '10px' }}>
        {list.map(o => {
          const Icon = CAMPING_ICONS[o.key] || Tent;
          return (
            <a key={o.key} href={o.url} target="_blank" rel="sponsored nofollow noopener noreferrer"
              style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minHeight: '48px', padding: '14px', borderRadius: '14px', background: '#F0FDF4', border: '1px solid #BBF7D0', textDecoration: 'none', color: '#14532D' }}>
              <span style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} strokeWidth={2} color="#15803D" />
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'block', fontSize: '14px', fontWeight: 800, color: '#14532D', marginBottom: '2px' }}>{o.title}</span>
                <span style={{ display: 'block', fontSize: '12.5px', color: '#166534', lineHeight: 1.5, overflowWrap: 'anywhere' }}>{o.text}</span>
              </span>
              <ArrowRight size={14} strokeWidth={2.5} color="#15803D" style={{ flexShrink: 0, marginTop: '3px' }} />
            </a>
          );
        })}
      </div>
      <p style={{ margin: '12px 0 0', fontSize: '11px', color: '#94A3B8', lineHeight: 1.5 }}>
        Partnerlinks: Bei einer Buchung erhalten wir eine Provision. Für dich ändert sich am Preis nichts.
      </p>
    </section>
  );
}

// Hinweis „Ferienhaus statt Hotel?“ (lib/traumreise/fewo-direkt.js).
// Direkter CJ-Link (unverändert), kein Pixel, keine Preise, als Anzeige gekennzeichnet.
// Bild: eigenes Foto (public/images/partner/ferienhaus.webp), kein Bild von FeWo-direkt.
function FewoOffer({ url, earning, destination, style }) {
  if (!url || !earns(earning, 'fewodirekt')) return null;
  const count = () => { try { navigator.sendBeacon?.('/api/click', JSON.stringify({ provider: 'fewodirekt', url, destination })); } catch { /* Zählung optional */ } };
  return (
    <section aria-label="Ferienhäuser" className="ape-fewo" style={style}>
      <style>{`
        .ape-fewo { display: grid; grid-template-columns: 1fr; overflow: hidden; border-radius: 20px; background: linear-gradient(135deg,#FFF7ED 0%,#FFFBEB 100%); border: 1px solid #FED7AA; box-shadow: 0 8px 24px rgba(194,65,12,0.08); }
        .ape-fewo-img { position: relative; aspect-ratio: 16/9; background: #FED7AA; }
        .ape-fewo-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .ape-fewo-ad { position: absolute; top: 10px; left: 10px; padding: 2px 8px; border-radius: 6px; background: rgba(255,255,255,0.94); color: #475569; font-size: 11px; font-weight: 700; }
        .ape-fewo-body { display: flex; flex-direction: column; gap: 10px; padding: clamp(16px,3vw,24px); }
        .ape-fewo-eyebrow { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #C2410C; }
        .ape-fewo-title { margin: 0; font-size: clamp(18px,2.4vw,22px); font-weight: 800; color: #7C2D12; font-family: var(--font-heading); line-height: 1.25; }
        .ape-fewo-text { margin: 0; font-size: 14px; color: #9A3412; line-height: 1.65; }
        .ape-fewo-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 4px; }
        .ape-fewo-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 11px 20px; border-radius: 12px; background: linear-gradient(135deg,#EA580C,#F97316); color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 700; box-shadow: 0 8px 20px rgba(234,88,12,0.25); }
        .ape-fewo-tm { font-size: 10.5px; color: #A8A29E; }
        @media (min-width: 720px) { .ape-fewo { grid-template-columns: minmax(220px, 38%) 1fr; } .ape-fewo-img { aspect-ratio: auto; min-height: 100%; } .ape-fewo-body { justify-content: center; padding: 22px 26px; } }
        @media (max-width: 480px) { .ape-fewo-btn { width: 100%; } }
      `}</style>
      <div className="ape-fewo-img">
        <img src="/images/partner/ferienhaus.webp" alt="" loading="lazy" width={1200} height={675} />
        <span className="ape-fewo-ad">Anzeige</span>
      </div>
      <div className="ape-fewo-body">
        <span className="ape-fewo-eyebrow"><Home size={13} strokeWidth={2.4} aria-hidden="true" /> Unterkunft-Tipp</span>
        <h2 className="ape-fewo-title">Lieber Ferienhaus statt Hotel?</h2>
        <p className="ape-fewo-text">
          Mehr Platz, eine eigene Küche und Ruhe – gerade mit Familie oder Freunden oft die entspanntere Wahl. Ferienhäuser und -wohnungen für {destination} findest du bei FeWo-direkt.
        </p>
        <div className="ape-fewo-cta">
          <a href={url} target="_blank" rel="sponsored nofollow noopener noreferrer" onClick={count} className="ape-fewo-btn">
            <Home size={14} strokeWidth={2} aria-hidden="true" /> Ferienhäuser ansehen – FeWo-direkt
          </a>
          <span className="ape-fewo-tm">FeWo-direkt ist eine Marke von Expedia, Inc.</span>
        </div>
      </div>
    </section>
  );
}

function ShareModal({ destination, country, tagline, onClose }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url  = window.location.href.split('#')[0];
    const text = `Meine Traumreise: ${destination}, ${country}\n„${tagline}"`;
    if (navigator.share) {
      try { await navigator.share({ title: `Meine Traumreise: ${destination}`, text, url }); onClose(); } catch { /* abgebrochen */ }
      return;
    }
    try {
      await navigator.clipboard?.writeText(`${text}\n\n${url}`);
      setCopied(true);
      setTimeout(onClose, 1400);
    } catch { onClose(); }
  };
  return (
    <Overlay>
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.72)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div role="dialog" aria-modal="true" aria-label="Traumreise teilen" onClick={e => e.stopPropagation()} style={{ background: '#FFFFFF', borderRadius: '24px', boxShadow: '0 24px 80px rgba(15,23,42,0.22)', border: '1.5px solid #BFDBFE', padding: '40px 32px', maxWidth: '380px', width: '100%', textAlign: 'center', position: 'relative' }}>
        <button type="button" aria-label="Schließen" onClick={onClose} style={{ position: 'absolute', top: 14, right: 18, background: 'none', border: 'none', color: '#94A3B8', fontSize: 24, cursor: 'pointer', lineHeight: 1 }}>×</button>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>{destination}</div>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: ACCENT, marginBottom: 14 }}>{country}</div>
        <div style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7, marginBottom: 22, fontStyle: 'italic' }}>„{tagline}"</div>
        <button type="button" onClick={share} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <Share2 size={16} strokeWidth={2} /> {copied ? 'Link kopiert!' : 'Traumreise teilen'}
        </button>
        <p style={{ fontSize: 12, color: '#94A3B8', margin: '12px 0 0' }}>Beim Teilen erscheint ein Vorschaubild mit deinem Reiseziel.</p>
      </div>
    </div>
    </Overlay>
  );
}

const card = {
  background: '#FFFFFF',
  borderRadius: '18px',
  border: '1px solid #EAEFF5',
  boxShadow: '0 2px 16px rgba(15,23,42,0.06), 0 1px 4px rgba(15,23,42,0.04)',
  padding: '18px 20px',
};

function InlineSkeleton({ message }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', borderRadius: '12px', background: '#F8FAFF', border: '1px dashed #BAE6FD', color: '#64748B', fontSize: '13px', fontWeight: 500 }}>
      <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '2px solid #BFDBFE', borderTopColor: '#0EA5E9', animation: 'spin 0.9s linear infinite', flexShrink: 0 }} />
      {message}
    </div>
  );
}

function NextStepCard({ result, onEmail }) {
  const earning = useEarning();
  // Strandziel? Neue Ergebnisse bringen ihre Tags mit; bei älteren nur Tagline & Highlights prüfen
  const isBeach  = Array.isArray(result.tags)
    ? result.tags.slice(0, 3).includes('beach')
    : /strand|beach|küste|badeurlaub/i.test(`${result.tagline || ''} ${(result.highlights || []).join(' ')}`);
  const needsCar = result.carRental?.recommended;
  const hasFlight = !!result.skyUrl;
  let step, reason, StepIcon, iconBg, iconColor, cta1, cta2;
  if (!hasFlight) {
    step = `Unterkunft in ${result.destination} sichern`;
    reason = 'Hier reist du bequem mit Auto oder Bahn an – entscheidend ist eine gute Unterkunft, besonders in den Ferien.';
    StepIcon = Hotel; iconBg = '#F3E8FF'; iconColor = '#7C3AED';
    cta1 = { label: 'Unterkünfte vergleichen', href: result.bookingUrl || result.trivagoUrl, provider: 'booking' };
    cta2 = result.gygUrl ? { label: 'Ausflüge ansehen', href: result.gygUrl, provider: 'getyourguide' } : null;
  } else if (isBeach) {
    step = `Unterkunft in ${result.destination} sichern`;
    reason = 'Gute Strandunterkünfte sind schnell ausgebucht – besonders in der Hochsaison lohnt frühes Buchen.';
    StepIcon = Hotel; iconBg = '#F3E8FF'; iconColor = '#7C3AED';
    cta1 = { label: 'Hotels prüfen', href: result.trivagoUrl || result.bookingUrl, provider: 'trivago' };
    cta2 = { label: 'Flüge vergleichen', href: result.skyUrl, provider: 'skyscanner' };
  } else if (needsCar) {
    step = `Flug + Mietwagen für ${result.destination} kombinieren`;
    reason = 'Ein Kombipaket ist oft günstiger als einzeln buchen – und gibt maximale Freiheit vor Ort.';
    StepIcon = Car; iconBg = '#FEE2E2'; iconColor = '#DC2626';
    cta1 = { label: 'Mietwagen – CHECK24', href: buildCheck24CarRentalUrl({ pickupLocation: result.destination }), provider: 'check24_mietwagen' };
    cta2 = result.check24Url ? { label: 'Flug + Hotel – CHECK24', href: result.check24Url, provider: 'check24' } : { label: 'Nur Flüge', href: result.skyUrl, provider: 'skyscanner' };
  } else {
    step = `Flüge nach ${result.destination} vergleichen`;
    reason = 'Gute Preise entstehen oft Wochen vor dem Abflug – ein früher Vergleich zahlt sich aus.';
    StepIcon = Plane; iconBg = '#DBEAFE'; iconColor = '#1D4ED8';
    cta1 = { label: 'Flüge suchen – Skyscanner', href: result.skyUrl, provider: 'skyscanner' };
    cta2 = { label: 'Hotels prüfen', href: result.bookingUrl, provider: 'booking' };
  }
  // Solange der vorgeschlagene Partner keine Provision bringt, CHECK24 als Hauptknopf zeigen –
  // der bisherige Vorschlag bleibt als zweiter Knopf erhalten.
  if (cta1 && !earns(earning, cta1.provider) && earns(earning, 'check24') && result.check24Url) {
    const c24 = { label: hasFlight ? 'Flug + Hotel – CHECK24' : 'Urlaubsangebote – CHECK24', href: result.check24Url, provider: 'check24' };
    cta2 = cta1;
    cta1 = c24;
  }
  // Knöpfe nur für Partner, die freigeschaltet sind (Vertrag + Partner-ID im Admin)
  if (cta2 && !earns(earning, cta2.provider)) cta2 = null;
  if (cta1 && !earns(earning, cta1.provider)) { cta1 = cta2; cta2 = null; }
  const stepShort = StepIcon === Hotel ? 'Unterkunft sichern' : StepIcon === Car ? 'Flug + Mietwagen' : 'Flüge vergleichen';
  const progress = [
    { label: 'Reiseziel gefunden', state: 'done' },
    { label: stepShort, state: 'now' },
    { label: 'Koffer packen', state: 'next' },
  ];
  return (
    <section aria-label="Nächster Schritt" className="ape-next">
      <style>{`
        .ape-next { position: relative; overflow: hidden; margin-bottom: 12px; border-radius: 20px; padding: clamp(18px,3vw,26px); background: radial-gradient(circle at 100% 0%, rgba(139,92,246,0.22) 0%, transparent 45%), radial-gradient(circle at 0% 100%, rgba(14,165,233,0.20) 0%, transparent 50%), linear-gradient(135deg,#0F172A 0%,#1E293B 100%); }
        .ape-next-grid { position: relative; display: grid; grid-template-columns: 1fr; gap: 18px; }
        .ape-next-main { display: flex; align-items: flex-start; gap: 14px; }
        .ape-next-icon { width: 52px; height: 52px; border-radius: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 8px 22px rgba(0,0,0,0.25); }
        .ape-next-title { margin: 0 0 6px; font-family: var(--font-heading); font-size: clamp(18px,2.3vw,22px); font-weight: 800; color: #F8FAFC; line-height: 1.25; letter-spacing: -0.01em; }
        .ape-next-reason { margin: 0; font-size: 13.5px; color: #94A3B8; line-height: 1.6; }
        .ape-next-steps { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 16px; }
        .ape-next-step { display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 700; white-space: nowrap; }
        .ape-next-step[data-s="done"] { background: rgba(34,197,94,0.14); color: #86EFAC; border: 1px solid rgba(34,197,94,0.3); }
        .ape-next-step[data-s="now"]  { background: rgba(14,165,233,0.2); color: #E0F2FE; border: 1px solid rgba(56,189,248,0.6); box-shadow: 0 0 0 3px rgba(14,165,233,0.12); }
        .ape-next-step[data-s="next"] { background: rgba(255,255,255,0.05); color: #94A3B8; border: 1px solid rgba(255,255,255,0.1); }
        .ape-next-dot { width: 16px; height: 16px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 800; }
        .ape-next-sep { color: #475569; font-size: 12px; }
        .ape-next-cta { display: flex; flex-direction: column; gap: 8px; padding: 16px; border-radius: 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); }
        .ape-next-cta a { width: 100%; }
        @media (max-width: 520px) {
          .ape-next-sep { display: none; }
          .ape-next-step { padding: 5px 9px; font-size: 11px; }
        }
        @media (min-width: 820px) {
          .ape-next-grid { grid-template-columns: minmax(0,1fr) 280px; gap: 28px; align-items: center; }
        }
      `}</style>
      <div className="ape-next-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(14,165,233,0.2)', border: '1px solid rgba(14,165,233,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ArrowRight size={13} strokeWidth={2.5} color="#38BDF8" />
            </div>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: '#38BDF8', fontFamily: 'var(--font-heading)' }}>Dein sinnvollster nächster Schritt</span>
          </div>
          <div className="ape-next-main">
            <div className="ape-next-icon" style={{ background: iconBg }}>
              <StepIcon size={22} strokeWidth={1.75} color={iconColor} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 className="ape-next-title">{step}</h3>
              <p className="ape-next-reason">{reason}</p>
            </div>
          </div>
          <div className="ape-next-steps" aria-label="Deine Reiseplanung">
            {progress.map((s, i) => (
              <Fragment key={s.label}>
                {i > 0 && <span className="ape-next-sep" aria-hidden="true">→</span>}
                <span className="ape-next-step" data-s={s.state}>
                  <span className="ape-next-dot" style={{ background: s.state === 'done' ? '#22C55E' : s.state === 'now' ? '#0EA5E9' : 'rgba(255,255,255,0.12)', color: '#fff' }}>
                    {s.state === 'done' ? <Check size={10} strokeWidth={3.5} /> : i + 1}
                  </span>
                  {s.label}
                </span>
              </Fragment>
            ))}
          </div>
        </div>
        {cta1 && (
          <div className="ape-next-cta">
            <a href={goUrl(cta1.provider, cta1.href)} target="_blank" rel="sponsored noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', minHeight: '46px', padding: '11px 18px', borderRadius: '12px', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#FFFFFF', textDecoration: 'none', fontSize: '13.5px', fontWeight: 700, textAlign: 'center', boxShadow: '0 8px 22px rgba(14,165,233,0.35)' }}>
              <StepIcon size={13} strokeWidth={2} />{cta1.label}
            </a>
            {cta2 && (
              <a href={goUrl(cta2.provider, cta2.href)} target="_blank" rel="sponsored noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', minHeight: '44px', padding: '11px 18px', borderRadius: '12px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#E2E8F0', textDecoration: 'none', fontSize: '12.5px', fontWeight: 600, textAlign: 'center' }}>
                {cta2.label}
              </a>
            )}
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.55)', textAlign: 'center' }}>Anzeige</div>
          </div>
        )}
      </div>
    </section>
  );
}

function getProfileCardData(typeStr) {
  const lower = typeStr.toLowerCase();
  if (/romantik|paar|zweisamkeit|liebe|herz|couple|romance/.test(lower))
    return { Icon: Heart,      iconColor: '#E11D48', iconBg: '#FFF1F2', iconBorder: '#FECDD3' };
  if (/genuss|kulinar|essen|café|kaffee|wein|speise|food|gourmet/.test(lower))
    return { Icon: Euro,       iconColor: '#D97706', iconBg: '#FFFBEB', iconBorder: '#FDE68A' };
  if (/kultur|museum|architektur|geschichte|kunst|heritage|historic/.test(lower))
    return { Icon: MapPinned,  iconColor: '#7C3AED', iconBg: '#F5F3FF', iconBorder: '#DDD6FE' };
  if (/abenteuer|aktiv|outdoor|sport|wandern|trekking|adventure/.test(lower))
    return { Icon: Compass,    iconColor: '#EA580C', iconBg: '#FFF7ED', iconBorder: '#FED7AA' };
  if (/wellness|spa|erholung|entspann|ruhe|yoga|relax/.test(lower))
    return { Icon: Sparkles,   iconColor: '#0EA5E9', iconBg: '#EFF6FF', iconBorder: '#BFDBFE' };
  if (/natur|berg|strand|meer|wald|see|landschaft|nature/.test(lower))
    return { Icon: Sun,        iconColor: '#16A34A', iconBg: '#F0FDF4', iconBorder: '#BBF7D0' };
  if (/city|stadt|urban|metro|nightlife|städte/.test(lower))
    return { Icon: MapPinned,  iconColor: '#0284C7', iconBg: '#EFF6FF', iconBorder: '#BFDBFE' };
  if (/budget|preis|günstig|sparen/.test(lower))
    return { Icon: Wallet,     iconColor: '#15803D', iconBg: '#F0FDF4', iconBorder: '#BBF7D0' };
  return   { Icon: Award,      iconColor: '#0EA5E9', iconBg: '#EFF6FF', iconBorder: '#BFDBFE' };
}

// Single shared style block — rendered once before both banner sections
function VisualBannerStyles() {
  return (
    <style>{`
      .ape-visual-banner {
        position: relative;
        flex: 1;
        min-height: clamp(360px,36vw,480px);
        border-radius: 14px;
        overflow: hidden;
      }
      .ape-profile-banner {
        border: 1.5px solid #BFDBFE;
        box-shadow: 0 4px 28px rgba(14,165,233,0.10);
      }
      .ape-analysis-banner {
        border: 1.5px solid #BBF7D0;
        box-shadow: 0 4px 28px rgba(16,185,129,0.10);
      }
      .ape-profile-overlay {
        position: relative;
        z-index: 1;
        max-width: 54%;
        padding: clamp(16px,3vw,24px);
        display: flex;
        flex-direction: column;
        gap: 8px;
        justify-content: center;
        min-height: clamp(360px,36vw,480px);
        box-sizing: border-box;
      }
      .ape-analysis-content {
        position: relative;
        z-index: 1;
        padding: clamp(14px,2.5vw,20px);
        padding-bottom: clamp(140px,17vw,185px);
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-width: 92%;
      }
      @media (max-width: 580px) {
        .ape-visual-banner  { min-height: 370px; }
        .ape-profile-overlay { max-width: 100%; min-height: 370px; }
        .ape-analysis-content { padding-bottom: 120px; max-width: 100%; }
      }
    `}</style>
  );
}

function ProfileBannerCard({ profileCards, summary }) {
  const [imgError, setImgError] = useState(false);
  const bgStyle = imgError
    ? { background: 'linear-gradient(135deg,#EFF6FF 0%,#DBEAFE 100%)' }
    : { background: "linear-gradient(90deg,rgba(255,255,255,0.96) 0%,rgba(255,255,255,0.84) 38%,rgba(255,255,255,0.20) 62%,rgba(255,255,255,0.02) 100%),url('/images/travel-profile-monkey.png') right center / cover no-repeat" };
  return (
    <div className="ape-visual-banner ape-profile-banner" style={bgStyle}>
      {!imgError && (
        <img src="/images/travel-profile-monkey.png" alt="" aria-hidden="true"
          onError={() => setImgError(true)}
          style={{ position: 'absolute', width: 0, height: 0, opacity: 0, pointerEvents: 'none' }}
        />
      )}
      <div className="ape-profile-overlay">
        {profileCards.map(({ Icon, iconColor, iconBg, iconBorder, title }, j) => (
          <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 13px', borderRadius: '11px', background: 'rgba(255,255,255,0.84)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(191,219,254,0.8)', boxShadow: '0 1px 8px rgba(14,165,233,0.07)' }}>
            <div style={{ width: '30px', height: '30px', minWidth: '30px', borderRadius: '9px', background: iconBg, border: `1px solid ${iconBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={13} strokeWidth={1.75} color={iconColor} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', lineHeight: 1.3 }}>{title}</span>
          </div>
        ))}
        {summary && (
          <div style={{ display: 'flex', gap: '9px', marginTop: '2px', padding: '11px 13px', borderRadius: '10px', background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(8px)', border: '1px solid rgba(191,219,254,0.7)' }}>
            <div style={{ width: '3px', minWidth: '3px', borderRadius: '2px', background: 'linear-gradient(to bottom,#0EA5E9,#06B6D4)', alignSelf: 'stretch' }} />
            <p style={{ margin: 0, fontSize: '12px', fontStyle: 'italic', color: '#1E40AF', lineHeight: 1.65, fontWeight: 500 }}>„{summary}"</p>
          </div>
        )}
        {imgError && (
          <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
            <Compass size={22} strokeWidth={1.25} color="#93C5FD" />
            <MapPin  size={22} strokeWidth={1.25} color="#BFDBFE" />
            <Heart   size={22} strokeWidth={1.25} color="#DBEAFE" />
          </div>
        )}
      </div>
    </div>
  );
}

function AnalysisBannerCard({ reasons, intro = null }) {
  const [imgError, setImgError] = useState(false);
  const bgStyle = imgError
    ? { background: 'linear-gradient(180deg,#F0FDF4 0%,#DCFCE7 55%,#BBF7D0 100%)' }
    : { background: "linear-gradient(180deg,rgba(255,255,255,0.97) 0%,rgba(255,255,255,0.92) 44%,rgba(255,255,255,0.42) 68%,rgba(255,255,255,0.06) 100%),url('/images/apearound-analysis-bags.png') center bottom / cover no-repeat" };
  return (
    <div className="ape-visual-banner ape-analysis-banner" style={bgStyle}>
      {!imgError && (
        <img src="/images/apearound-analysis-bags.png" alt="" aria-hidden="true"
          onError={() => setImgError(true)}
          style={{ position: 'absolute', width: 0, height: 0, opacity: 0, pointerEvents: 'none' }}
        />
      )}
      <div className="ape-analysis-content">
        {intro && (
          <p style={{ margin: '0 0 2px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(34,197,94,0.22)', fontSize: '13px', color: '#14532D', lineHeight: 1.6, fontWeight: 500, overflowWrap: 'anywhere' }}>{intro}</p>
        )}
        {reasons.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 13px', borderRadius: '12px', background: 'rgba(255,255,255,0.86)', backdropFilter: 'blur(8px)', border: '1px solid rgba(34,197,94,0.22)', boxShadow: '0 2px 10px rgba(15,23,42,0.07)' }}>
            <CheckCircle2 size={14} strokeWidth={2.5} color="#16A34A" style={{ flexShrink: 0, marginTop: '1px' }} />
            <span style={{ fontSize: '12px', color: '#166534', fontWeight: 500, lineHeight: 1.55 }}>{r}</span>
          </div>
        ))}
      </div>
      {imgError && (
        <div style={{ position: 'absolute', bottom: '18px', right: '18px', display: 'flex', gap: '10px', opacity: 0.22 }}>
          <Briefcase size={38} strokeWidth={1.25} color="#16A34A" />
          <Plane    size={28} strokeWidth={1.25} color="#16A34A" />
          <MapPin   size={24} strokeWidth={1.25} color="#16A34A" />
        </div>
      )}
    </div>
  );
}

const HOTEL_IMAGE_MAP = {
  city:      '/images/hotels/city-hotel.png',
  boutique:  '/images/hotels/boutique-hotel.png',
  wellness:  '/images/hotels/wellness-hotel.png',
  family:    '/images/hotels/family-hotel.png',
  beach:     '/images/hotels/beach-resort.png',
  mountain:  '/images/hotels/mountain-hotel.png',
  budget:    '/images/hotels/budget-hotel.png',
  romantic:  '/images/hotels/romantic-hotel.png',
};

function getHotelImage(hotel = {}, destination = '', personality = {}) {
  try {
    // Direct type lookup takes priority (used by generic fallback hotels)
    if (hotel?.type && HOTEL_IMAGE_MAP[hotel.type]) return HOTEL_IMAGE_MAP[hotel.type];
    const personalityTypes = Array.isArray(personality?.types) ? personality.types : [];
    const text = [
      hotel?.name, hotel?.description, hotel?.type, hotel?.category,
      typeof destination === 'string' ? destination : destination?.name,
      personality?.summary,
      ...personalityTypes,
    ].filter(Boolean).join(' ').toLowerCase();
    if (/wellness|spa|therme|entspannung|relax/.test(text))           return HOTEL_IMAGE_MAP.wellness;
    if (/familie|kinder|family/.test(text))                           return HOTEL_IMAGE_MAP.family;
    if (/strand|beach|meer|resort|küste/.test(text))                  return HOTEL_IMAGE_MAP.beach;
    if (/berg|alpen|mountain|h.tte|chalet/.test(text))                return HOTEL_IMAGE_MAP.mountain;
    if (/budget|günstig|preiswert|preis.leistung/.test(text))         return HOTEL_IMAGE_MAP.budget;
    if (/romantik|romantic|paar|zweisamkeit|verliebt/.test(text))     return HOTEL_IMAGE_MAP.romantic;
    if (/boutique|charmant|historisch|design|flair/.test(text))       return HOTEL_IMAGE_MAP.boutique;
  } catch {
    // Fallback on any unexpected error
  }
  return HOTEL_IMAGE_MAP.city;
}

function isRealHotelRecommendation(hotel) {
  const name = String(hotel?.name || '').trim();
  if (!name || hotel?.isGeneric) return false;
  const genericRx = [
    /^stadthotel in /i, /^boutique-hotel in /i, /^wellnesshotel in /i,
    /^romantikhotel in /i, /^alpenhotel in /i, /^strandresort in /i,
    /^familienhotel in /i, /^budgethotel in /i, /^günstiges hotel in /i,
  ];
  return !genericRx.some(rx => rx.test(name));
}

function buildHotelSearchQuery(hotel, cur) {
  const dest = cur?.destination || cur?.name || '';
  if (!hotel || hotel?.mode === 'destinationSearch') {
    return ['Hotels', dest].filter(Boolean).join(' ');
  }
  const name = String(hotel?.searchQuery || hotel?.name || '').trim();
  return [name, dest].filter(Boolean).join(' ');
}

function buildHotelProviderTargetUrl(providerKey, searchQuery) {
  const encoded = encodeURIComponent(searchQuery);
  switch (providerKey) {
    case 'booking':      return `https://www.booking.com/searchresults.de.html?ss=${encoded}&lang=de&selected_currency=EUR`;
    case 'trivago':      return `https://www.trivago.de/`;
    case 'check24':      return `https://hotel.check24.de/`;
    case 'expedia':      return `https://www.expedia.de/Hotel-Search?destination=${encoded}`;
    case 'holidaycheck': return `https://www.holidaycheck.de/hotel-search?countryId=0&terms=${encoded}`;
    default:             return `https://www.google.com/search?q=${encoded}+Hotel`;
  }
}

function HotelProviderModal({ hotel, cur, onClose }) {
  const earning = useEarning();
  const isSpecific  = hotel?.mode !== 'destinationSearch';
  const destName    = cur?.destination || 'deinem Reiseziel';
  const searchQuery = buildHotelSearchQuery(hotel, cur);
  return (
    <Overlay>
    <div
      role="dialog" aria-modal="true" aria-label="Hotelangebote vergleichen"
      style={{ position: 'fixed', inset: 0, zIndex: 9000, background: 'rgba(15,23,42,0.52)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      onClick={onClose}
    >
      <div
        style={{ background: '#FFFFFF', borderRadius: '20px 20px 0 0', padding: 'clamp(18px,4vw,28px)', width: '100%', maxWidth: '560px', boxShadow: '0 -8px 40px rgba(15,23,42,0.18)', maxHeight: '85vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '18px' }}>
          <div>
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2, marginBottom: '5px' }}>Hotelangebote vergleichen</div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.5 }}>
              {isSpecific
                ? `Angebote für „${hotel.name}" in ${destName} direkt beim Anbieter öffnen`
                : `Passende Hotels in ${destName} bei unseren Partnern finden`}
            </div>
          </div>
          <button onClick={onClose} aria-label="Schließen"
            style={{ all: 'unset', cursor: 'pointer', width: '32px', height: '32px', borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '14px', color: '#475569', fontWeight: 700 }}
          >✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          {sortByEarning(HOTEL_PROVIDERS.filter(p => earns(earning, p.key)), p => p.key, earning).map(({ key, name, sub, logo, Icon, accent, bg, border }) => {
            const targetUrl = buildHotelProviderTargetUrl(key, searchQuery);
            return (
              <a key={key} href={goUrl(key, targetUrl)} target="_blank" rel="noopener noreferrer" onClick={onClose}
                style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 16px', borderRadius: '13px', background: bg, border: `1.5px solid ${border}`, textDecoration: 'none', boxShadow: '0 1px 5px rgba(15,23,42,0.04)' }}
              >
                <div style={{ width: '44px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ProviderLogo logo={logo} name={name} FallbackIcon={Icon} accent={accent} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>{name}</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{sub}</div>
                </div>
                <ArrowRight size={13} strokeWidth={2} color={accent} style={{ flexShrink: 0 }} />
              </a>
            );
          })}
        </div>
      </div>
    </div>
    </Overlay>
  );
}

function HotelCardHeader({ src, isTopPick, price }) {
  const [imgErr, setImgErr] = useState(false);
  const handleError = () => {
    if (process.env.NODE_ENV === 'development') console.warn('[HotelCardHeader] image failed to load:', src);
    setImgErr(true);
  };
  return (
    <div style={{ height: 'clamp(150px,16vw,185px)', position: 'relative', overflow: 'hidden', borderRadius: '16px 16px 0 0', flexShrink: 0, background: imgErr ? 'linear-gradient(135deg,#0F172A 0%,#1E3A5F 100%)' : '#F1F5F9' }}>
      {!imgErr ? (
        <img
          src={src}
          alt=""
          loading="eager"
          onError={handleError}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
        />
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '15px', background: 'rgba(255,255,255,0.13)', border: '1px solid rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Hotel size={24} strokeWidth={1.5} color="rgba(255,255,255,0.88)" />
          </div>
        </div>
      )}
      {/* Gradient overlay — only rendered when image loaded, keeps badges readable */}
      {!imgErr && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(15,23,42,0.22) 0%,rgba(15,23,42,0.04) 45%,rgba(15,23,42,0.30) 100%)', pointerEvents: 'none' }} />}
      {isTopPick && (
        <div style={{ position: 'absolute', top: '10px', left: '10px', padding: '4px 10px', borderRadius: '8px', background: 'linear-gradient(135deg,#F59E0B,#EF4444)', fontSize: '10px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.4px', zIndex: 1 }}>Top Pick</div>
      )}
      {price && (
        <div style={{ position: 'absolute', top: '10px', right: '10px', padding: '5px 11px', borderRadius: '8px', background: 'rgba(15,23,42,0.62)', backdropFilter: 'blur(8px)', fontSize: '13px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.2px', zIndex: 1 }}>{price}</div>
      )}
    </div>
  );
}

function ProviderLogo({ logo, name, FallbackIcon, accent }) {
  const [logoErr, setLogoErr] = useState(false);
  if (!logo || logoErr) {
    return (
      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: accent + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <FallbackIcon size={16} strokeWidth={1.75} color={accent} />
      </div>
    );
  }
  return (
    <img
      src={logo}
      alt={`${name} Logo`}
      loading="lazy"
      onError={() => setLogoErr(true)}
      style={{ maxHeight: '28px', maxWidth: '110px', width: 'auto', objectFit: 'contain', display: 'block' }}
    />
  );
}

// All providers are in ALLOWED_BASE_DOMAINS — routed through /go/[provider] for affiliate tracking
const HOTEL_PROVIDERS = [
  { key: 'booking',      name: 'Booking.com',  sub: 'Hotels ansehen',       logo: null,      Icon: Hotel,     accent: '#003580', bg: '#EFF6FF', border: '#BFDBFE',
    getUrl: r => r.bookingUrl      || `https://www.booking.com/searchresults.de.html?ss=${encodeURIComponent((r.destination||'')+', '+(r.country||''))}&lang=de&selected_currency=EUR` },
  { key: 'trivago',      name: 'Trivago',       sub: 'Preise vergleichen',   logo: '/images/providers/trivago.png',      Icon: Gem,       accent: '#c0100f', bg: '#FFF1F2', border: '#FECDD3',
    getUrl: r => r.trivagoUrl      || `https://www.trivago.de/` },
  { key: 'check24',      name: 'CHECK24',       sub: 'Angebote vergleichen', logo: '/images/providers/check24.png',      Icon: Briefcase, accent: '#003399', bg: '#EEF2FF', border: '#C7D2FE',
    getUrl: r => r.check24Url      || `https://hotel.check24.de/` },
  { key: 'expedia',      name: 'Expedia',       sub: 'Deals entdecken',      logo: '/images/providers/expedia.png',      Icon: Plane,     accent: '#C9920A', bg: '#FFFBEB', border: '#FDE68A',
    getUrl: r => r.expediaUrl      || `https://www.expedia.de/Hotel-Search?destination=${encodeURIComponent((r.destination||'')+', '+(r.country||''))}` },
  { key: 'holidaycheck', name: 'HolidayCheck',  sub: 'Bewertungen lesen',    logo: '/images/providers/holidaycheck.png', Icon: Award,     accent: '#D95E00', bg: '#FFF7ED', border: '#FED7AA',
    getUrl: r => r.holidaycheckUrl || `https://www.holidaycheck.de/hotel-search?countryId=0&terms=${encodeURIComponent(r.destination||'')}` },
];

export default function TravelResultView({ earning = [], packingListHref = null, results, personality, interests, packingList, surprise, duration, budget, phase2Loading, onReset, onEmail, renderAfterHero = null, showHotelSection = true, season = null, kiInfo = null }) {
  const [idx, setIdxRaw]                        = useState(0);
  const [showShare, setShowShare]               = useState(false);
  const [openPackCategory, setOpenPackCategory] = useState(null);
  const [selectedHotel, setSelectedHotel]       = useState(null);

  const setIdx = (i) => { setIdxRaw(i); setSelectedHotel(null); };

  // In der Live-Vorschau angetipptes Ziel zuerst zeigen (/traumreise/…?ziel=Mallorca)
  useEffect(() => {
    try {
      const ziel = new URLSearchParams(window.location.search).get('ziel');
      if (!ziel) return;
      const i = results.findIndex(r => String(r.destination).toLowerCase() === ziel.toLowerCase());
      if (i > 0) setIdxRaw(i);
    } catch { /* ohne Auswahl bleibt Platz 1 */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const cur        = results[idx];
  const baseMatch  = MATCHES[Math.min(idx, MATCHES.length - 1)];
  const match      = { ...baseMatch, pct: cur?.matchScore ?? baseMatch.pct };
  const realHotels = Array.isArray(cur?.hotels) ? cur.hotels.filter(isRealHotelRecommendation) : [];


  // 1. Titelbild des Reiseziels aus dem Admin, 2. eigenes Bild passend zu Region und
  // Jahreszeit – innerhalb der Ergebnisliste ohne doppelte Bilder.
  const destImages = (() => {
    const used = new Set();
    return results.map((r, i) => {
      if (r.ownImage) { used.add(r.ownImage); return r.ownImage; }
      const moodId   = interests[i % Math.max(interests.length, 1)];
      const heroMood = moodOptions.find(m => m.id === moodId) || moodOptions[0];
      const img = getDestinationImage(r.destination, heroMood.imageUrl, r.country, {
        interest: moodId, catalogId: r.catalogId, season, avoid: used, resultType: 'travel-finder',
      });
      used.add(img);
      return img;
    });
  })();

  function getDestImage(r, i) {
    return destImages[i] ?? destImages[0];
  }



  const packCategories = [
    { key: 'documents', label: 'Dokumente',  Icon: FileText,   color: '#0284C7' },
    { key: 'clothes',   label: 'Kleidung',   Icon: Shirt,      color: '#7C3AED' },
    { key: 'tech',      label: 'Technik',    Icon: Smartphone, color: '#0EA5E9' },
    { key: 'health',    label: 'Gesundheit', Icon: Heart,      color: '#E11D48' },
    { key: 'misc',      label: 'Sonstiges',  Icon: Package,    color: '#EA580C' },
  ];

  const moodLabels = (interests || []).map(id => moodOptions.find(m => m.id === id)?.label).filter(Boolean);

  const profileCards = [
    ...(personality?.types || []).map(t => stripEmoji(t).trim()).filter(t => t.length > 2),
    ...moodLabels.filter(l => !(personality?.types || []).some(t => stripEmoji(t).toLowerCase().includes(l.toLowerCase()))),
  ].slice(0, 4).map(title => ({ title, ...getProfileCardData(title) }));

  return (
    <EarningContext.Provider value={earning}>
    <div style={{ maxWidth: '1080px', margin: '0 auto', padding: 'clamp(12px,4vw,28px)', animation: 'fadeUp .4s cubic-bezier(0.16,1,0.3,1) both' }}>

      {/* Schema.org */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'TravelDestination', name: cur.destination, description: cur.tagline, containedInPlace: { '@type': 'Country', name: cur.country } }) }}
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          KOPF DER ERGEBNISSEITE
      ════════════════════════════════════════════════════════════════════════ */}
      <header className="ape-result-head">
        <div className="ape-result-eyebrow"><Sparkles size={14} strokeWidth={2} /> Dein persönliches Ergebnis</div>
        <h1 className="ape-result-title">Deine Traumreise <span>wartet schon auf dich</span></h1>
        <p className="ape-result-sub">
          {results.length > 1 ? `${results.length} Reiseziele` : 'Dein Reiseziel'}{surprise ? ', ein geheimes Traumziel' : ''} und dein Reiseplan – ganz auf deine Wünsche abgestimmt.
        </p>
        <p className="ape-result-ad">
          <Info size={12} strokeWidth={2.2} aria-hidden="true" />
          <span>Diese Seite enthält Partnerlinks zu Buchungsportalen (Anzeige). Bei einer Buchung erhalten wir eine Provision – für dich ändert sich am Preis nichts.</span>
        </p>
        <style>{`
          .ape-result-head { text-align: center; padding: clamp(8px, 2vw, 20px) 8px clamp(18px, 3vw, 28px); }
          .ape-result-eyebrow { display: inline-flex; align-items: center; gap: 7px; padding: 6px 14px; border-radius: 999px; background: linear-gradient(135deg, #E0F2FE, #F3E8FF); border: 1px solid #DDD6FE; color: #6D28D9; font-size: 12px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; margin-bottom: 14px; }
          .ape-result-title { margin: 0 0 10px; font-family: var(--font-heading); font-size: clamp(30px, 5.4vw, 52px); font-weight: 900; line-height: 1.08; letter-spacing: -0.03em; color: #0F172A; }
          .ape-result-title span { display: block; background: linear-gradient(90deg, #0EA5E9 0%, #8B5CF6 55%, #F59E0B 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
          .ape-result-sub { margin: 0 auto 12px; max-width: 620px; font-size: clamp(15px, 1.8vw, 18px); color: #475569; line-height: 1.55; }
          .ape-result-ad { display: inline-flex; align-items: flex-start; gap: 6px; margin: 0; max-width: 640px; font-size: 11.5px; color: #94A3B8; line-height: 1.5; text-align: left; }
          .ape-result-ad svg { flex-shrink: 0; margin-top: 2px; }
        `}</style>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════════════════════════════ */}
      <section
        aria-label={`${cur.destination} – Empfehlung`}
        style={{ position: 'relative', minHeight: 'clamp(280px,42vw,460px)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', borderRadius: '24px', overflow: 'hidden', marginBottom: '14px' }}
      >
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${getDestImage(cur, idx)})`, backgroundSize: 'cover', backgroundPosition: 'center', transition: 'opacity 0.5s ease' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,rgba(0,0,0,0.06) 0%,rgba(0,0,0,0.35) 35%,rgba(0,0,0,0.84) 100%)' }} />
        <div style={{ position: 'relative', padding: 'clamp(56px,8vw,72px) clamp(18px,4vw,36px) clamp(18px,4vw,36px)' }}>
          <div style={{ marginBottom: '10px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 13px', borderRadius: '20px', background: match.color + 'dd', fontSize: '12px', fontWeight: 700, color: '#fff', backdropFilter: 'blur(6px)' }}>
              <Award size={11} strokeWidth={2.5} /> {match.pct}% Übereinstimmung
            </span>
          </div>
          <h1 style={{ margin: '0 0 5px', fontSize: 'clamp(26px,5vw,52px)', fontWeight: 900, color: '#FFFFFF', fontFamily: 'var(--font-heading)', lineHeight: 1.05, textShadow: '0 2px 24px rgba(0,0,0,0.6)' }}>
            {cur.destination}
          </h1>
          <div style={{ fontSize: 'clamp(12px,1.8vw,15px)', color: 'rgba(255,255,255,0.9)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', textShadow: '0 1px 6px rgba(0,0,0,0.65)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={11} strokeWidth={2.5} />{cur.country}</span>
            {cur.flightTime && <span style={{ opacity: 0.85 }}>· {cur.flightTime}</span>}
            {cur.weather && <span style={{ opacity: 0.85 }}>· {cur.weather}</span>}
          </div>
          {cur.tagline && (
            <p style={{ margin: '0 0 18px', fontSize: 'clamp(13px,1.8vw,16px)', color: 'rgba(255,255,255,0.88)', lineHeight: 1.65, fontWeight: 500, maxWidth: '580px', fontStyle: 'italic', textShadow: '0 1px 8px rgba(0,0,0,0.4)' }}>
              „{cur.tagline}"
            </p>
          )}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {earns(earning, 'check24') && cur.check24Url && (
            <a href={goUrl('check24', cur.check24Url)} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 20px', borderRadius: '12px', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#fff', textDecoration: 'none', fontSize: '13px', fontWeight: 700, boxShadow: '0 4px 16px rgba(14,165,233,0.4)' }}>
              <Briefcase size={13} strokeWidth={2} /> {cur.skyUrl ? 'Flug + Hotel vergleichen' : 'Angebote vergleichen'}
            </a>
            )}
            {cur.skyUrl && earns(earning, 'skyscanner') && (
            <a href={goUrl('skyscanner', cur.skyUrl)} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.18)', border: '1.5px solid rgba(255,255,255,0.35)', color: '#fff', textDecoration: 'none', fontSize: '13px', fontWeight: 700, backdropFilter: 'blur(8px)' }}>
              <Plane size={13} strokeWidth={2} /> Flüge finden
            </a>
            )}
            {earns(earning, 'booking') && (
            <a href={goUrl('booking', cur.bookingUrl)} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.18)', border: '1.5px solid rgba(255,255,255,0.35)', color: '#fff', textDecoration: 'none', fontSize: '13px', fontWeight: 700, backdropFilter: 'blur(8px)' }}>
              <Hotel size={13} strokeWidth={2} /> Hotels ansehen
            </a>
            )}
          </div>
        </div>
      </section>

      <SafetyNote note={cur.safetyNote} style={{ marginBottom: '14px' }} />

      {renderAfterHero}

      {/* ═══════════════════════════════════════════════════════════════════════
          TOP 3 DESTINATION CARDS
      ════════════════════════════════════════════════════════════════════════ */}
      <section aria-label="Deine Top 3 Traumziele" style={{ ...card, marginBottom: '14px' }}>
        <SectionTitle label="ApeAround-Empfehlungen" title="Deine Top 3 Traumziele" icon={MapPin} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '10px' }}>
          {results.map((r, i) => {
            const m      = MATCHES[Math.min(i, MATCHES.length - 1)];
            const active = i === idx;
            return (
              <button
                type="button"
                key={i}
                onClick={() => setIdx(i)}
                style={{ position: 'relative', height: '210px', borderRadius: '16px', overflow: 'hidden', border: `2.5px solid ${active ? '#0EA5E9' : 'transparent'}`, cursor: 'pointer', padding: 0, background: '#0F172A', boxShadow: active ? '0 0 0 4px rgba(14,165,233,0.2),0 8px 32px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.1)', transition: 'all 0.22s ease', fontFamily: 'inherit' }}
              >
                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${getDestImage(r, i)})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,rgba(0,0,0,0.02) 0%,rgba(0,0,0,0.22) 40%,rgba(0,0,0,0.85) 100%)' }} />
                <div style={{ position: 'absolute', top: '10px', left: '10px', width: '28px', height: '28px', borderRadius: '50%', background: active ? '#0EA5E9' : 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-heading)', border: active ? 'none' : '1px solid rgba(255,255,255,0.38)' }}>
                  {i + 1}
                </div>
                <div style={{ position: 'absolute', top: '10px', right: '10px', padding: '4px 9px', borderRadius: '20px', background: m.color + 'dd', fontSize: '11px', fontWeight: 700, color: '#FFFFFF', backdropFilter: 'blur(4px)' }}>
                  {r.matchScore ?? m.pct}%
                </div>
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 14px', textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-heading)', lineHeight: 1.1, textShadow: '0 1px 6px rgba(0,0,0,0.5)', marginBottom: '3px' }}>{r.destination}</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.72)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: r.tagline ? '5px' : 0 }}>
                    <MapPin size={8} strokeWidth={2.5} />{r.country}
                    {r.flightTime && <span style={{ opacity: 0.75 }}>· {r.flightTime}</span>}
                  </div>
                  {r.tagline && (
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.58)', lineHeight: 1.4, fontStyle: 'italic', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {r.tagline}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Warum es zu dir passt – premium list cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '10px', marginTop: '14px' }}>
          {results.map((r, i) => {
            const highlights = (r.highlights || [])
              .slice(0, 3)
              .map(h => stripEmoji(h).replace(/^[^\wäöüÄÖÜ]+/, '').replace(/[.,!?;]$/, '').trim())
              .filter(h => h.length > 3);
            if (!highlights.length) return null;
            const m = MATCHES[Math.min(i, MATCHES.length - 1)];
            return (
              <div key={i} style={{ background: m.bg, border: `1.5px solid ${m.border}`, borderRadius: '14px', padding: '14px 16px', boxShadow: `0 2px 12px ${m.color}18` }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: m.color, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <CheckCircle2 size={9} strokeWidth={2.5} color={m.color} /> Warum {r.destination} zu dir passt
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  {highlights.map((h, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <div style={{ width: '5px', height: '5px', minWidth: '5px', borderRadius: '50%', background: m.color, marginTop: '7px', flexShrink: 0 }} />
                      <span style={{ fontSize: '12px', color: '#1E293B', lineHeight: 1.6, fontWeight: 500 }}>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          PER-DESTINATION ANIMATED CONTENT
      ════════════════════════════════════════════════════════════════════════ */}
      <div key={idx} style={{ animation: 'fadeUp .3s cubic-bezier(0.16,1,0.3,1) both' }}>

        {kiInfo?.wishReply && (
          <section aria-label="Zu deinem Wunsch" className="ape-wish">
            <style>{`
              .ape-wish { position: relative; overflow: hidden; display: flex; gap: 16px; align-items: center; margin-bottom: 12px; padding: 18px 20px 18px 18px; border-radius: 18px; background: linear-gradient(135deg,#F0F9FF 0%,#FFFFFF 70%); border: 1.5px solid #7DD3FC; box-shadow: 0 10px 28px rgba(14,165,233,0.12); }
              .ape-wish::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: linear-gradient(180deg,#0EA5E9,#8B5CF6); }
              .ape-wish-badge { position: relative; width: 60px; height: 60px; flex-shrink: 0; border-radius: 18px; background: linear-gradient(135deg,#0EA5E9 0%,#8B5CF6 100%); color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 24px rgba(99,102,241,0.35); }
              .ape-wish-badge::after { content: ''; position: absolute; inset: -6px; border-radius: 22px; border: 2px solid rgba(14,165,233,0.25); animation: apeWishPulse 2.4s ease-out infinite; }
              .ape-wish-label { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 6px; padding: 3px 10px; border-radius: 999px; background: #E0F2FE; color: #0369A1; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; }
              .ape-wish-text { margin: 0; font-size: 15px; color: #0F172A; line-height: 1.6; overflow-wrap: anywhere; }
              @keyframes apeWishPulse { 0% { opacity: .9; transform: scale(.94); } 70%,100% { opacity: 0; transform: scale(1.12); } }
              @media (prefers-reduced-motion: reduce) { .ape-wish-badge::after { animation: none; } }
              @media (max-width: 480px) { .ape-wish { align-items: flex-start; gap: 12px; padding: 16px 16px 16px 16px; } .ape-wish-badge { width: 46px; height: 46px; border-radius: 14px; } .ape-wish-text { font-size: 14.5px; } }
            `}</style>
            <span className="ape-wish-badge" aria-hidden="true">
              <MessageCircleHeart size={26} strokeWidth={2} />
            </span>
            <div style={{ minWidth: 0 }}>
              <span className="ape-wish-label"><Sparkles size={11} strokeWidth={2.5} aria-hidden="true" /> Zu deinem Wunsch</span>
              <p className="ape-wish-text">{kiInfo.wishReply}</p>
            </div>
          </section>
        )}

        {/* ── WHY PERFECT + WHY WON ──────────────────────────────────────── */}
        <VisualBannerStyles />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '12px', marginBottom: '12px', alignItems: 'stretch' }}>

          {personality && (
            <section aria-label="Warum diese Reise passt" style={{ ...card, display: 'flex', flexDirection: 'column' }}>
              <SectionTitle label="Dein Reiseprofil" title="Warum diese Reise perfekt zu dir passt" icon={Compass} />
              <ProfileBannerCard
                profileCards={profileCards}
                summary={personality.summary ? stripEmoji(personality.summary) : ''}
              />
            </section>
          )}

          <section aria-label="Warum Platz 1" style={{ ...card, display: 'flex', flexDirection: 'column' }}>
            <SectionTitle
              label="ApeAround-Analyse"
              title={idx === 0 ? `Warum ${cur.destination} auf Platz 1 ist` : `Was ${cur.destination} überzeugt`}
              icon={Award} iconColor="#16A34A" iconBg="#F0FDF4" iconBorder="#86EFAC"
            />
            <AnalysisBannerCard intro={cur.kiWhy || null} reasons={buildWhyWon(cur, personality, match.pct).slice(0, cur.kiWhy ? 3 : 5)} />
          </section>
        </div>

        {cur.creatorTip && <CreatorTipCard tip={cur.creatorTip} destination={cur.destination} />}

        {/* ── DETAILS STRIP ───────────────────────────────────────────────── */}
        {(cur.weather || cur.flightTime || cur.budgetPerDay || cur.highlights?.length > 0) && (
          <section aria-label="Reiseziel-Details" style={{ ...card, marginBottom: '12px' }}>
            {(cur.weather || cur.flightTime || cur.budgetPerDay) && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,170px),1fr))', gap: '10px', marginBottom: cur.highlights?.length > 0 ? '12px' : 0 }}>
                {cur.weather && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '11px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Sun size={16} strokeWidth={2} color="#D97706" /></div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#C2410C', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Wetter</div>
                      <div style={{ fontSize: '13px', color: '#78350F', fontWeight: 600 }}>{cur.weather}</div>
                    </div>
                  </div>
                )}
                {cur.flightTime && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '11px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{/^Anreise/i.test(cur.flightTime) ? <Car size={16} strokeWidth={2} color="#1D4ED8" /> : <Plane size={16} strokeWidth={2} color="#1D4ED8" />}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#1D4ED8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>{/^Anreise/i.test(cur.flightTime) ? 'Anreise' : 'Flugzeit'}</div>
                      <div style={{ fontSize: '13px', color: '#1E3A8A', fontWeight: 600 }}>{cur.flightTime.replace(/^Anreise mit /i, '')}</div>
                    </div>
                  </div>
                )}
                {cur.budgetPerDay && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', background: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '11px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Wallet size={16} strokeWidth={2} color="#15803D" /></div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#15803D', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Tagesbudget</div>
                      <div style={{ fontSize: '13px', color: '#14532D', fontWeight: 600 }}>{cur.budgetPerDay}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
            {cur.highlights?.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {cur.highlights.map((h, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '7px', fontSize: '12px', color: '#374155' }}>
                    <CheckCircle2 size={11} strokeWidth={2} color={ACCENT} style={{ flexShrink: 0, marginTop: '2px' }} />
                    {h}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <CampingOffers offers={cur.campingOffers} earning={earning} destination={cur.destination} style={{ marginBottom: '12px' }} />
        <FewoOffer url={cur.fewoUrl} earning={earning} destination={cur.destination} style={{ marginBottom: '12px' }} />

        {/* ── HOTELS ─────────────────────────────────────────────────────── */}
        {showHotelSection && !realHotels.length && phase2Loading && (
          <div style={{ ...card, marginBottom: '12px' }}>
            <SectionTitle label="ApeAround-Empfehlungen" title="Empfohlene Hotels" icon={Hotel} />
            <InlineSkeleton message="Hotelvorschläge werden geladen…" />
          </div>
        )}
        {showHotelSection && (!phase2Loading || realHotels.length > 0) && (
          <section aria-label="Empfohlene Hotels" style={{ ...card, marginBottom: '12px' }}>
            <SectionTitle label="ApeAround-Empfehlungen" title="Empfohlene Hotels" icon={Hotel} />

            {realHotels.length > 0 ? (
              <>
                {/* Real hotel cards — clickable, open provider picker */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,340px))', justifyContent: 'center', gap: 'clamp(10px,2vw,16px)', marginBottom: '16px' }}>
                  {realHotels.map((hotel, i) => (
                    <button
                      key={`${hotel?.name}-${i}`}
                      onClick={() => setSelectedHotel(hotel)}
                      aria-label={`Anbieter für ${hotel?.name} auswählen`}
                      style={{ all: 'unset', borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0', boxShadow: '0 3px 18px rgba(15,23,42,0.08)', background: '#FFFFFF', display: 'flex', flexDirection: 'column', cursor: 'pointer', textAlign: 'left', boxSizing: 'border-box' }}
                    >
                      <HotelCardHeader
                        src={getHotelImage(hotel, cur.destination, personality)}
                        isTopPick={i === 0}
                        price={hotel?.pricePerNight}
                      />
                      <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A', fontFamily: 'var(--font-heading)', marginBottom: '4px', lineHeight: 1.25 }}>{hotel?.name}</div>
                        {hotel?.category && (
                          <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 500, marginBottom: '8px' }}>{hotel.category}</div>
                        )}
                        {hotel?.why && (
                          <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, flex: 1 }}>{hotel.why}</div>
                        )}
                        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <ArrowRight size={10} strokeWidth={2.5} color="#0EA5E9" />
                          <span style={{ fontSize: '10px', color: '#0EA5E9', fontWeight: 600, lineHeight: 1 }}>Anbieter vergleichen</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                <div style={{ marginBottom: '16px', textAlign: 'center', fontSize: '10px', color: '#CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                  <Info size={10} strokeWidth={2} color="#CBD5E1" />
                  Symbolbilder im ApeAround-Stil — keine echten Hotelfotos
                </div>
              </>
            ) : (
              <>
                {/* No real hotels: seriöser Suchbereich */}
                <div style={{ marginBottom: '14px', padding: '14px 16px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>Hotels für {cur?.destination || 'dein Reiseziel'} finden</div>
                  <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>Wir zeigen dir passende Hotelangebote bei unseren Partnern. Die konkrete Auswahl öffnet sich direkt beim Anbieter.</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                  <button
                    onClick={() => setSelectedHotel({ mode: 'destinationSearch' })}
                    aria-label={`Passende Hotels in ${cur?.destination || 'deinem Reiseziel'} suchen`}
                    style={{ all: 'unset', display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', borderRadius: '14px', background: 'linear-gradient(135deg,#EFF6FF,#F0F9FF)', border: '1.5px solid #BFDBFE', cursor: 'pointer', boxSizing: 'border-box' }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Hotel size={18} strokeWidth={1.5} color="#1D4ED8" />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E40AF' }}>Passende Hotels in {cur?.destination || 'deinem Reiseziel'} suchen</div>
                      <div style={{ fontSize: '11px', color: '#3B82F6', marginTop: '2px' }}>Anbieter vergleichen →</div>
                    </div>
                  </button>
                </div>
              </>
            )}

            {/* CTA + provider grid */}
            <div style={{ marginBottom: '14px', paddingBottom: '14px', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>Hotels & Preise vergleichen</div>
              <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>Vergleiche passende Angebote bei unseren Hotelpartnern und finde den besten Deal für deine Reise.</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '8px', marginBottom: '10px' }}>
              {sortByEarning(HOTEL_PROVIDERS.filter(p => earns(earning, p.key)), p => p.key, earning).map(({ key, name, sub, logo, Icon, accent, bg, border, getUrl }) => {
                const url = getUrl(cur);
                return (
                  <a key={key} href={goUrl(key, url)} target="_blank" rel="noopener noreferrer"
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '14px 10px 11px', borderRadius: '13px', background: bg, border: `1.5px solid ${border}`, textDecoration: 'none', boxShadow: '0 1px 6px rgba(15,23,42,0.05)' }}
                  >
                    <div style={{ height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ProviderLogo logo={logo} name={name} FallbackIcon={Icon} accent={accent} />
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A', textAlign: 'center', lineHeight: 1.2 }}>{name}</div>
                    <div style={{ fontSize: '10px', color: '#64748B', textAlign: 'center', lineHeight: 1.3 }}>{sub}</div>
                  </a>
                );
              })}
            </div>
            <div style={{ fontSize: '10px', color: '#CBD5E1', textAlign: 'center', lineHeight: 1.5 }}>
              Partnerlinks (Anzeige) – bei einer Buchung erhalten wir eine Provision, für dich bleibt der Preis gleich.
            </div>

            {/* Hotel provider modal */}
            {selectedHotel && <HotelProviderModal hotel={selectedHotel} cur={cur} onClose={() => setSelectedHotel(null)} />}
          </section>
        )}

        {/* ── FERIENPARKS & FAMILIENUNTERKÜNFTE ──────────────────────────── */}
        <FerienparkSection interests={interests} destination={cur} budget={budget} holidayParkUrls={cur.holidayParkUrls} />

        {/* ── REISEPLAN (TIMELINE) ────────────────────────────────────────── */}
        {!cur.itinerary?.length && phase2Loading && (
          <div style={{ ...card, marginBottom: '12px' }}>
            <SectionTitle label="Dein Reiseplan" title="Reiseplan wird erstellt…" icon={CalendarDays} />
            <InlineSkeleton message="Reiseplan wird erstellt… Einen kurzen Augenblick noch." />
          </div>
        )}
        {cur.itinerary?.length > 0 && (
          <section aria-label="Dein Reiseplan" style={{ ...card, marginBottom: '12px' }}>
            <SectionTitle label="Dein Reiseplan" title={`${cur.destination} – Tag für Tag`} icon={CalendarDays} />
            <div className="ape-plan">
                {cur.itinerary.map((day, i) => (
                  <div key={i} className="ape-plan-day">
                    <div style={{ position: 'absolute', left: '2px', top: '2px', width: '18px', height: '18px', borderRadius: '50%', background: i === 0 ? 'linear-gradient(135deg,#0EA5E9,#06B6D4)' : '#FFFFFF', border: `2px solid ${i === 0 ? '#0EA5E9' : '#BFDBFE'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                      {i === 0 && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} />}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '7px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.8px', flexShrink: 0 }}>Tag {day.day}</span>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', fontFamily: 'var(--font-heading)' }}>{day.title}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {(day.activities || []).filter(act => String(act).trim().toLowerCase() !== String(day.title ?? '').trim().toLowerCase()).map((act, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>
                          <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#CBD5E1', flexShrink: 0, marginTop: '7px' }} />
                          {act}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
            <style>{`
              .ape-plan { columns: 1; column-gap: 40px; }
              .ape-plan-day { position: relative; break-inside: avoid; padding: 0 0 18px 30px; }
              .ape-plan-day::before { content: ''; position: absolute; left: 10px; top: 14px; bottom: -2px; width: 2px; background: #DBEAFE; }
              .ape-plan-day:first-child::before { background: linear-gradient(to bottom,#0EA5E9 0%,#DBEAFE 100%); }
              .ape-plan-day:last-child::before { display: none; }
              @media (min-width: 900px) { .ape-plan { columns: 2; } }
            `}</style>
          </section>
        )}

        {/* ── AKTIVITÄTEN ─────────────────────────────────────────────────── */}
        {!cur.activities?.length && phase2Loading && (
          <div style={{ ...card, marginBottom: '12px' }}>
            <SectionTitle label="Aktivitäten" title="Perfekt für dich ausgewählt" icon={MapPinned} iconColor="#EA580C" iconBg="#FFF7ED" iconBorder="#FED7AA" />
            <InlineSkeleton message="Aktivitäten werden geladen…" />
          </div>
        )}
        {cur.activities?.length > 0 && (
          <section aria-label="Empfohlene Aktivitäten" style={{ ...card, marginBottom: '12px' }}>
            <SectionTitle label="Aktivitäten" title="Perfekt für dich ausgewählt" icon={MapPinned} iconColor="#EA580C" iconBg="#FFF7ED" iconBorder="#FED7AA" />
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
              {cur.activities.map((act, i) => (
                <div key={i} style={{ flex: '1 1 200px', maxWidth: '280px', padding: '14px', borderRadius: '12px', background: '#F8FAFF', border: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '5px' }}>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: ACCENT, textTransform: 'uppercase', letterSpacing: '1px' }}>{act.category}</div>
                    {act.price && <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748B' }}>{act.price}</div>}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '3px', fontFamily: 'var(--font-heading)', lineHeight: 1.3 }}>{act.name}</div>
                  {act.why && <div style={{ fontSize: '11px', color: '#64748B', fontStyle: 'italic', lineHeight: 1.4 }}>{act.why}</div>}
                </div>
              ))}
            </div>
            {earns(earning, 'getyourguide') && cur.gygUrl && (
            <a href={goUrl('getyourguide', cur.gygUrl)} target="_blank" rel="sponsored noopener noreferrer" className="ape-cta-auto" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '10px 20px', background: 'linear-gradient(135deg,#FF5533,#FF8C00)', color: '#FFFFFF', borderRadius: '10px', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
              <MapPinned size={13} strokeWidth={2} /> Alle Aktivitäten in {cur.destination} – GetYourGuide
            </a>
            )}
          </section>
        )}

        {/* ── GEHEIMTIPP ──────────────────────────────────────────────────── */}
        {(cur.highlights?.length > 0 || (cur.activities?.length > 0 && !phase2Loading)) && (() => {
          const act = !phase2Loading ? cur.activities?.[1] : null;
          const tipTitle = act?.name || cur.highlights?.[1] || cur.highlights?.[0] || cur.destination;
          const tipText = act?.why || cur.highlights?.[2] || `${cur.destination} hat weit mehr zu bieten als die typischen Touristenpfade.`;
          // Zwei Sätze zum Geheimtipp: von der KI, sonst aus den Daten des Ziels zusammengesetzt –
          // je Ziel eine andere Variante, damit die drei Ergebnisse nicht gleich klingen.
          const tipStory = cur.kiTip || (() => {
            const seed = [...String(cur.destination)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
            const name = act?.name || tipTitle;
            const why = (act?.why || cur.highlights?.[2] || '').replace(/[.!]+$/, '');
            const other = (cur.highlights || []).find(h => h && h !== name && h !== why);
            // Ohne Zielnamen im Satz, damit die Grammatik immer passt („die Provence“, „nach Kanada“ …)
            const first = [
              why ? `${why} – genau das macht ${name} zu einem Erlebnis, das viele auf ihrer Reise verpassen.` : `${name} zeigt dir eine Seite, die auf den bekannten Fotos fehlt.`,
              `Wer mehr als die bekannten Fotomotive sehen will, sollte ${name} auf keinen Fall auslassen.`,
              `${name} gehört zu den Momenten, die du so nicht erwartest.`,
            ];
            const second = [
              other ? `Kombiniere es mit ${other}, dann wird aus einem schönen Tag ein unvergesslicher.` : 'Plane dafür ruhig etwas mehr Zeit ein, es lohnt sich.',
              'Nimm dir dafür bewusst Zeit statt es nur schnell abzuhaken – genau dann wird es zum Höhepunkt deiner Reise.',
              why ? `${why} – so etwas erlebst du nicht auf jeder Reise.` : 'So etwas erlebst du nicht auf jeder Reise.',
            ];
            const i = seed % 3;
            // passende zweite Sätze je erster Variante (keine doppelte Beschreibung)
            const j = [[0, 1], [0, 2], [1, 2]][i][(seed >>> 4) % 2];
            return `${first[i]} ${second[j]}`;
          })();
          return (
            <section aria-label="ApeAround-Geheimtipp" className="ape-gem">
              <Sparkles className="ape-gem-deco" size={180} strokeWidth={0.8} aria-hidden="true" />
              <div className="ape-gem-inner">
                <div className="ape-gem-head">
                <div className="ape-gem-icon"><Sparkles size={26} strokeWidth={1.8} color="#78350F" /></div>
                <div className="ape-gem-main">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <span className="ape-gem-label">ApeAround-Geheimtipp</span>
                    <span className="ape-gem-badge">★ Nur bei uns</span>
                  </div>
                  <div className="ape-gem-dest">Unser Tipp für {cur.destination}</div>
                  <h3 className="ape-gem-title">{tipTitle}</h3>
                  <p className="ape-gem-text">{tipText}</p>
                  {act?.price && <span className="ape-gem-price">{act.price}</span>}
                </div>
                </div>
                <p className="ape-gem-story">{tipStory}</p>
                {earns(earning, 'check24') && cur.check24Url && (
                  <div className="ape-gem-ctas">
                    <a href={goUrl('check24', cur.check24Url)} target="_blank" rel="sponsored noopener noreferrer" className="ape-gem-btn">
                      <Briefcase size={15} strokeWidth={2.2} /> Reise nach {cur.destination} finden – CHECK24 <ArrowRight size={14} strokeWidth={2.5} />
                    </a>
                    <span className="ape-ad-note ape-ad-note-dark">Anzeige</span>
                  </div>
                )}
              </div>
              <style>{`
                .ape-gem { position: relative; overflow: hidden; margin-bottom: 12px; border-radius: 22px; padding: clamp(20px, 4vw, 32px);
                  background: radial-gradient(circle at 12% 20%, rgba(251,191,36,0.28) 0%, rgba(251,191,36,0) 38%),
                              radial-gradient(circle at 88% 85%, rgba(168,85,247,0.35) 0%, rgba(168,85,247,0) 45%),
                              linear-gradient(135deg, #0F172A 0%, #1E1B4B 55%, #3B0764 100%);
                  border: 1.5px solid rgba(251,191,36,0.55); box-shadow: 0 18px 44px rgba(30,27,75,0.35), inset 0 0 0 1px rgba(255,255,255,0.04); }
                .ape-gem::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .55;
                  background-image: radial-gradient(1.5px 1.5px at 20% 30%, #FDE68A 50%, transparent 51%), radial-gradient(1px 1px at 70% 20%, #fff 50%, transparent 51%),
                    radial-gradient(1.5px 1.5px at 85% 55%, #FDE68A 50%, transparent 51%), radial-gradient(1px 1px at 40% 80%, #fff 50%, transparent 51%),
                    radial-gradient(1px 1px at 60% 60%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 10% 75%, #FDE68A 50%, transparent 51%); }
                .ape-gem-deco { position: absolute; right: -30px; top: -30px; color: rgba(251,191,36,0.14); pointer-events: none; }
                .ape-gem-inner { position: relative; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); grid-template-areas: "head story" "cta story"; gap: 0 32px; align-items: center; }
                .ape-gem-head { grid-area: head; display: flex; gap: 18px; align-items: center; align-self: end; min-width: 0; }
                .ape-gem-story { grid-area: story; }
                .ape-gem-inner > .ape-gem-ctas { grid-area: cta; align-self: start; }
                .ape-gem-main { min-width: 0; flex: 1; }
                .ape-gem-story { margin: 0; padding: 16px 18px; border-radius: 16px; background: rgba(255,255,255,0.07); border: 1px solid rgba(253,230,138,0.28); font-size: 14.5px; line-height: 1.65; color: rgba(255,255,255,0.92); backdrop-filter: blur(4px); }
                @media (max-width: 860px) { .ape-gem-inner { grid-template-columns: 1fr; grid-template-areas: "head" "story" "cta"; gap: 18px; } .ape-gem-inner > .ape-gem-ctas { margin-top: 0; } }
                .ape-gem-icon { width: 58px; height: 58px; border-radius: 18px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
                  background: linear-gradient(135deg, #FDE68A 0%, #F59E0B 100%); box-shadow: 0 0 0 6px rgba(251,191,36,0.15), 0 0 30px rgba(251,191,36,0.55); }
                .ape-gem-label { font-size: 11px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; color: #FCD34D; }
                .ape-gem-badge { font-size: 11px; font-weight: 700; color: #1E1B4B; background: linear-gradient(135deg, #FDE68A, #FBBF24); border-radius: 999px; padding: 3px 10px; }
                .ape-gem-dest { font-size: 13px; color: rgba(255,255,255,0.7); margin-bottom: 4px; }
                .ape-gem-title { margin: 0 0 8px; font-family: var(--font-heading); font-size: clamp(22px, 3vw, 30px); font-weight: 900; line-height: 1.15; letter-spacing: -0.02em;
                  background: linear-gradient(90deg, #FFFFFF 0%, #FDE68A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; overflow-wrap: anywhere; }
                .ape-gem-text { margin: 0; font-size: 15px; line-height: 1.6; color: rgba(255,255,255,0.88); max-width: 640px; }
                .ape-gem-price { display: inline-flex; margin-top: 12px; padding: 4px 12px; border-radius: 999px; background: rgba(251,191,36,0.15); border: 1px solid rgba(251,191,36,0.5); font-size: 12px; font-weight: 700; color: #FDE68A; }
                .ape-gem-ctas { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 20px; }
                .ape-gem-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 12px 20px; border-radius: 14px; text-decoration: none; font-size: 14px; font-weight: 800; color: #1E1B4B; background: linear-gradient(135deg, #FDE68A 0%, #F59E0B 100%); box-shadow: 0 8px 24px rgba(245,158,11,0.35); transition: transform .15s ease; text-align: center; }
                .ape-gem-btn:hover { transform: translateY(-2px); }
                .ape-gem-btn svg { flex-shrink: 0; }
                .ape-ad-note-dark { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.6); padding-left: 4px; }
                @media (max-width: 480px) { .ape-gem-btn { flex: 1 1 100%; } }
                @media (max-width: 480px) { .ape-gem-head { flex-direction: column; align-items: flex-start; gap: 14px; } .ape-gem-icon { width: 50px; height: 50px; } .ape-gem-ctas { align-items: stretch; } }
              `}</style>
            </section>
          );
        })()}

        {/* ── KOSTENSCHÄTZUNG ─────────────────────────────────────────────── */}
        {cur.costEstimate && (() => {
          const BUDGET_META = {
            low:    { display: 'bis 500 €',     max: 500   },
            mid:    { display: '500–1.500 €',   max: 1500  },
            high:   { display: '1.500–5.000 €', max: 5000  },
            luxury: { display: 'ab 5.000 €',    max: 12000 },
          };
          const budgetMeta = BUDGET_META[budget] ?? null;

          // Parses the MAXIMUM EUR value from a cost string like "380–670 € p.P." → 670
          const parseMaxEur = (str) => {
            if (!str) return null;
            const nums = (str.match(/\d+/g) ?? []).map(Number).filter(n => n > 10);
            return nums.length ? Math.max(...nums) : null;
          };

          // Determine budget status: prefer stored field, fall back to numeric comparison
          const aiStatus     = cur.costEstimate.budgetStatus; // "passt"|"knapp"|"ueber"|"nur_sparreise"
          const totalMax     = parseMaxEur(cur.costEstimate.total);
          const budgetLimit  = budgetMeta?.max ?? null;
          const numericRatio = (budgetLimit && totalMax) ? totalMax / budgetLimit : null;
          const derivedStatus = numericRatio === null ? 'passt'
            : numericRatio <= 1.0  ? 'passt'
            : numericRatio <= 1.20 ? 'knapp'
            : numericRatio <= 1.60 ? 'ueber'
            : 'nur_sparreise';

          const effectiveStatus = budget === 'open' || aiStatus === 'offen'
            ? 'offen'
            : (aiStatus && ['passt','knapp','ueber','nur_sparreise'].includes(aiStatus))
              ? aiStatus
              : derivedStatus;

          // Visual config per status
          const STATUS_CFG = {
            offen:         { badgeLabel: 'Budget offen – grobe Richtwerte', badgeBg: '#F1F5F9', badgeColor: '#475569', badgeBorder: '#E2E8F0', totalBg: 'linear-gradient(135deg,#EFF6FF,#ECFEFF)', totalBorder: '2px solid #BFDBFE', totalColor: '#0284C7', gemBg: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', totalLabel: 'Gesamt', showWarning: false, disclaimer: '* Grobe Richtwerte auf Basis typischer Preise. Tatsächliche Preise hängen von Reisedatum und Anbieter ab.' },
            passt:         { badgeLabel: 'Passt zu deinem Budget',        badgeBg: '#F0FDF4', badgeColor: '#15803D', badgeBorder: '#BBF7D0', totalBg: 'linear-gradient(135deg,#EFF6FF,#ECFEFF)', totalBorder: '2px solid #BFDBFE', totalColor: '#0284C7', gemBg: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', totalLabel: 'Gesamt', showWarning: false, disclaimer: '* Grobe Richtwerte auf Basis typischer Preise. Tatsächliche Preise hängen von Reisedatum und Anbieter ab.' },
            knapp:         { badgeLabel: 'Knapp im Budget',               badgeBg: '#FFFBEB', badgeColor: '#92400E', badgeBorder: '#FDE68A', totalBg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', totalBorder: '2px solid #FDE68A', totalColor: '#B45309', gemBg: 'linear-gradient(135deg,#F59E0B,#FBBF24)', totalLabel: 'Gesamt*', showWarning: true,  disclaimer: '* Schätzwerte – knapp im Budget. Mit Frühbucher-Rabatt oder Nebensaison oft erreichbar.' },
            ueber:         { badgeLabel: 'Über deinem Budget',            badgeBg: '#FEF2F2', badgeColor: '#991B1B', badgeBorder: '#FECACA', totalBg: 'linear-gradient(135deg,#FEF2F2,#FEE2E2)', totalBorder: '2px solid #FECACA', totalColor: '#991B1B', gemBg: 'linear-gradient(135deg,#EF4444,#F87171)', totalLabel: 'Gesamt*', showWarning: true,  disclaimer: '* Schätzwerte basieren auf realistischen Marktpreisen – dieses Ziel liegt über deinem Budget.' },
            nur_sparreise: { badgeLabel: 'Nur als Sparreise realistisch', badgeBg: '#EFF6FF', badgeColor: '#1D4ED8', badgeBorder: '#BFDBFE', totalBg: 'linear-gradient(135deg,#EFF6FF,#ECFEFF)', totalBorder: '2px solid #BFDBFE', totalColor: '#1D4ED8', gemBg: 'linear-gradient(135deg,#3B82F6,#0EA5E9)', totalLabel: 'Gesamt*', showWarning: true,  disclaimer: '* Dieses Ziel ist mit dem gewählten Budget nur als sehr günstige Reise in der Nebensaison realistisch.' },
          };
          const cfg = STATUS_CFG[effectiveStatus];

          const WARNING_MSG = {
            knapp:         'Dieses Ziel liegt knapp über deinem gewählten Budget. Mit Frühbucherpreis, Nebensaison oder günstiger Unterkunft ist es oft erreichbar.',
            ueber:         'Dieses Ziel liegt voraussichtlich über deinem gewählten Budget. Die Kostenschätzung basiert auf realistischen Marktpreisen – wir erfinden keine Lockpreise.',
            nur_sparreise: 'Dieses Ziel ist mit deinem Budget nur als günstige Kurzreise in der Nebensaison realistisch. Für mehr Komfort empfehlen wir ein höheres Budget.',
          };

          // Normalize cost strings: strip inconsistent "gesamt" / "p.P." labels, füge einheitliches "p.P." hinzu
          const cleanValue = (str) => {
            if (!str) return str;
            return str.replace(/\s*(gesamt|p\.P\.|pro Person)\s*/gi, '').trim() + ' p.P.';
          };

          return (
            <section aria-label="Kostenschätzung" style={{ ...card, marginBottom: '12px' }}>
              <SectionTitle label="Budget-Übersicht" title="Kostenschätzung für deine Reise" icon={Euro} iconColor="#15803D" iconBg="#F0FDF4" iconBorder="#BBF7D0" />

              {/* Two-row header: selected budget + status badge */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                {budgetMeta && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 11px', borderRadius: '20px', background: '#F1F5F9', border: '1px solid #E2E8F0', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                    <Wallet size={12} strokeWidth={2.5} />
                    Gewähltes Budget: {budgetMeta.display} p.P.
                  </div>
                )}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 11px', borderRadius: '20px', background: cfg.badgeBg, border: `1px solid ${cfg.badgeBorder}`, fontSize: '12px', color: cfg.badgeColor, fontWeight: 700 }}>
                  {cfg.badgeLabel}
                </div>
              </div>

              {/* Warning message for non-"passt" statuses */}
              {cfg.showWarning && WARNING_MSG[effectiveStatus] && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 12px', borderRadius: '10px', marginBottom: '12px', background: effectiveStatus === 'ueber' ? 'rgba(239,68,68,0.07)' : effectiveStatus === 'knapp' ? 'rgba(245,158,11,0.08)' : 'rgba(59,130,246,0.08)', border: `1px solid ${effectiveStatus === 'ueber' ? 'rgba(239,68,68,0.25)' : effectiveStatus === 'knapp' ? 'rgba(245,158,11,0.30)' : 'rgba(59,130,246,0.25)'}`, fontSize: '12px', color: effectiveStatus === 'ueber' ? '#991B1B' : effectiveStatus === 'knapp' ? '#92400E' : '#1D4ED8', lineHeight: 1.5 }}>
                  <Info size={14} strokeWidth={2} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{WARNING_MSG[effectiveStatus]}</span>
                </div>
              )}

              {/* Cost cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: '8px', alignItems: 'stretch' }}>
                {[
                  (cur.costEstimate.travelType === 'boden' || /anreise/i.test(cur.costEstimate.flight || ''))
                    ? { label: 'Anreise',   value: cur.costEstimate.flight === 'eigene Anreise' ? null : cur.costEstimate.flight, Icon: Car, iconBg: '#DBEAFE', iconColor: '#1D4ED8' }
                    : { label: 'Flug',      value: cur.costEstimate.flight,     Icon: Plane,     iconBg: '#DBEAFE', iconColor: '#1D4ED8' },
                  { label: 'Unterkunft',  value: cur.costEstimate.hotel,      Icon: Hotel,     iconBg: '#F3E8FF', iconColor: '#7C3AED' },
                  { label: 'Aktivitäten', value: cur.costEstimate.activities, Icon: MapPinned, iconBg: '#FEE2E2', iconColor: '#DC2626' },
                  { label: 'Mietwagen',   value: cur.costEstimate.carRental,  Icon: Car,       iconBg: '#F5F3FF', iconColor: '#7C3AED' },
                ].filter(r => r.value && !['0€','0€ p.P.','0 € p.P.','0 €'].includes(r.value.trim())).map((row, i) => (
                  <div key={i} style={{ padding: '14px 10px', borderRadius: '13px', background: '#F8FAFF', border: '1px solid #F1F5F9', textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                      <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: row.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <row.Icon size={15} strokeWidth={1.75} color={row.iconColor} />
                      </div>
                    </div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{row.label}</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>{cleanValue(row.value)}</div>
                    <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '2px' }}>pro Person</div>
                  </div>
                ))}
                {cur.costEstimate.total && (
                  <div style={{ padding: '14px 10px', borderRadius: '13px', textAlign: 'center', background: cfg.totalBg, border: cfg.totalBorder }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                      <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: cfg.gemBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Gem size={15} strokeWidth={1.75} color="#FFFFFF" />
                      </div>
                    </div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: cfg.totalColor, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{cfg.totalLabel}</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: cfg.totalColor, lineHeight: 1.2, fontFamily: 'var(--font-heading)' }}>{cleanValue(cur.costEstimate.total)}</div>
                    <div style={{ fontSize: '10px', color: '#64748B', marginTop: '2px' }}>pro Person</div>
                  </div>
                )}
              </div>
              <div style={{ marginTop: '8px', fontSize: '11px', color: '#94A3B8' }}>{cfg.disclaimer}</div>
            </section>
          );
        })()}

        <NextStepCard result={cur} onEmail={onEmail} />

        {/* ── BOTTOM GRID ─────────────────────────────────────────────────── */}
        <div className="ape-bottom-grid">

          {/* Gut zu wissen */}
          <section aria-label="Gut zu wissen" style={{ ...card, display: 'flex', flexDirection: 'column' }}>
            <SectionTitle label="Gut zu wissen" title={`${cur.destination} auf einen Blick`} icon={Info} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { Icon: Sun,      label: 'Wetter zur Reisezeit', value: cur.weather },
                { Icon: Plane,    label: 'Anreise',              value: cur.flightTime },
                { Icon: Wallet,   label: 'Budget pro Tag',       value: cur.budgetPerDay },
                // Mietwagen steht in eigener Karte daneben – hier nicht doppelt
              ].filter(row => row.value).map(row => (
                <div key={row.label} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '9px 11px', borderRadius: '10px', background: '#F8FAFF', border: '1px solid #E2E8F0' }}>
                  <row.Icon size={14} strokeWidth={2} color={ACCENT} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{row.label}</div>
                    <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.5 }}>{row.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Flüge + Mietwagen untereinander */}
          {((cur.skyUrl && (earns(earning, 'skyscanner') || (earns(earning, 'check24') && cur.check24Url))) || cur.carRental) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 }}>
          {cur.skyUrl && (earns(earning, 'skyscanner') || (earns(earning, 'check24') && cur.check24Url)) && (
          <section aria-label="Empfohlene Flüge" style={{ ...card, display: 'flex', flexDirection: 'column' }}>
            <SectionTitle label="Flüge buchen" title="Empfohlene Flüge" icon={Plane} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', background: '#EFF6FF', border: '1.5px solid #BFDBFE', marginBottom: '10px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: 'linear-gradient(135deg,#0770e3,#00a0de)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Plane size={16} strokeWidth={1.75} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>Flüge nach {cur.destination}</div>
                {cur.flightTime && <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{cur.flightTime}{earns(earning, 'skyscanner') ? ' · via Skyscanner' : ' · Flug + Hotel im Paket'}</div>}
              </div>
            </div>
            <a href={earns(earning, 'skyscanner') ? goUrl('skyscanner', cur.skyUrl) : goUrl('check24', cur.check24Url)} target="_blank" rel="sponsored noopener noreferrer" className="ape-cta-auto" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '11px 18px', background: 'linear-gradient(135deg,#0770e3,#00a0de)', color: '#FFFFFF', borderRadius: '12px', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
              <Plane size={13} strokeWidth={2} /> {earns(earning, 'skyscanner') ? `Flüge nach ${cur.destination} suchen` : `Flug + Hotel nach ${cur.destination} – CHECK24`}
              <ArrowRight size={13} strokeWidth={2.5} style={{ marginLeft: 'auto' }} />
            </a>
          </section>
          )}

          {/* Mietwagen */}
          {cur.carRental && (
            <section aria-label="Mietwagen" style={{ ...card, display: 'flex', flexDirection: 'column' }}>
              <SectionTitle label="Mobilität vor Ort" title="Mietwagen" icon={Car} iconColor="#7C3AED" iconBg="#F5F3FF" iconBorder="#DDD6FE" />
              <div style={{ padding: '12px', borderRadius: '12px', background: cur.carRental.recommended ? '#F0FDF4' : '#F8FAFF', border: `1.5px solid ${cur.carRental.recommended ? '#BBF7D0' : '#E2E8F0'}`, marginBottom: cur.carRental.recommended ? '10px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: cur.carRental.recommended ? '#DCFCE7' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                    {cur.carRental.recommended ? <Car size={14} strokeWidth={2} color="#15803D" /> : <Info size={14} strokeWidth={2} color="#64748B" />}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '3px' }}>{cur.carRental.recommended ? 'Mietwagen empfohlen' : 'Kein Mietwagen nötig'}</div>
                    <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.5 }}>{cur.carRental.reason}</div>
                  </div>
                </div>
              </div>
              {cur.carRental.recommended && earns(earning, 'check24') && (
                <a href={goUrl('check24_mietwagen', buildCheck24CarRentalUrl({ pickupLocation: cur.destination }))} target="_blank" rel="sponsored noopener noreferrer" className="ape-cta-auto" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '11px 18px', background: 'linear-gradient(135deg,#003399,#e30613)', color: '#FFFFFF', borderRadius: '12px', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
                  <Car size={13} strokeWidth={2} /> Mietwagen – CHECK24
                </a>
              )}
            </section>
          )}

          </div>
          )}
        </div>

        {/* ── AKTIONSLEISTE ───────────────────────────────────────────────── */}
        <div style={{ marginBottom: '12px' }}>
          <div className="ape-action-row">
{earns(earning, 'check24') && cur.check24Url && (
            <a href={goUrl('check24', cur.check24Url)} target="_blank" rel="sponsored noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 16px', background: 'linear-gradient(135deg,#003399,#e30613)', color: '#FFFFFF', borderRadius: '14px', textDecoration: 'none', fontSize: '13px', fontWeight: 700, boxShadow: '0 4px 16px rgba(227,6,19,0.22)' }}>
              <Briefcase size={15} strokeWidth={2} />
              Pauschalreise nach {cur.destination} – CHECK24
              <ArrowRight size={13} strokeWidth={2.5} style={{ marginLeft: 'auto' }} />
            </a>
            )}
            <div style={{ ...card, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '12px', background: '#DBEAFE', border: '1.5px solid #93C5FD', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Mail size={16} strokeWidth={1.5} color="#0284C7" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>Newsletter abonnieren</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Neue Reiseideen & Angebote</div>
              </div>
              <button type="button" onClick={onEmail} style={{ padding: '8px 13px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#FFFFFF', fontWeight: 700, fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', flexShrink: 0, boxShadow: '0 3px 10px rgba(14,165,233,0.3)' }}>
                Kostenlos →
              </button>
            </div>
            <button type="button" onClick={() => setShowShare(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '11px', borderRadius: '12px', border: '1.5px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontWeight: 700, fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit' }}>
              <Share2 size={13} strokeWidth={2} /> Traumreise teilen
            </button>
          </div>
          <button type="button" onClick={onReset} style={{ margin: '6px auto 0', minHeight: '40px', background: 'none', border: 'none', color: '#94A3B8', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit', padding: '6px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
            <RotateCcw size={11} strokeWidth={2} /> Neue Suche starten
          </button>
        </div>
        <style>{`
          .ape-cta-auto { max-width: 100%; }
          @media (max-width: 480px) { .ape-cta-auto { display: flex !important; width: 100%; justify-content: center; align-self: stretch !important; } }
          .ape-bottom-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin-bottom: 12px; align-items: start; }
          @media (min-width: 760px) { .ape-bottom-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
          .ape-action-row { display: grid; grid-template-columns: 1fr; gap: 10px; align-items: stretch; }
          .ape-action-row > * { margin: 0 !important; min-height: 52px; }
          @media (min-width: 760px) { .ape-action-row { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); } }
        `}</style>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          ÜBERRASCHUNGSZIEL (global)
      ════════════════════════════════════════════════════════════════════════ */}
      {surprise && (
        <section aria-label="Überraschungsziel" style={{ ...card, marginBottom: '12px', background: 'linear-gradient(135deg,#FDF4FF 0%,#F0F9FF 100%)', border: '1.5px solid #E9D5FF', display: 'flex', flexDirection: 'column' }}>
          <SectionTitle label={surprise.fromCreator ? 'Aus dem Creator-Profil' : 'ApeAround-Überraschung'} title={surprise.fromCreator ? 'Noch ein Lieblingsziel für dich' : 'Dein geheimes Traumziel'} icon={Sparkles} iconColor="#A855F7" iconBg="#F3E8FF" iconBorder="#E9D5FF" />
          <div className="ape-surprise-grid">
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'linear-gradient(135deg,#A855F7,#7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 20px rgba(124,58,237,0.3)' }}>
                  <Sparkles size={22} strokeWidth={1.6} color="#FFFFFF" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', fontWeight: 900, color: '#6D28D9', fontFamily: 'var(--font-heading)', lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>{surprise.destination}</div>
                  <div style={{ fontSize: '12.5px', color: '#8B5CF6', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontWeight: 600 }}>
                    <MapPin size={12} strokeWidth={2.5} />{surprise.country}
                  </div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '15px', fontStyle: 'italic', color: '#581C87', lineHeight: 1.6, fontWeight: 500, borderLeft: '3px solid #C4B5FD', paddingLeft: '12px' }}>„{surprise.tagline}"</p>
            </div>
            {surprise.whySurprising && (
              <div style={{ padding: '16px 18px', borderRadius: '14px', background: 'rgba(255,255,255,0.8)', border: '1px solid #DDD6FE', fontSize: '14px', color: '#4C1D95', lineHeight: 1.65, boxShadow: '0 4px 14px rgba(124,58,237,0.06)' }}>
                {!surprise.fromCreator && <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '1.2px', textTransform: 'uppercase', color: '#7C3AED', marginBottom: '6px' }}>Warum überraschend?</div>}
                {surprise.whySurprising}
              </div>
            )}
          </div>
          <style>{`
            .ape-surprise-grid { display: grid; grid-template-columns: 1fr; gap: 14px; align-items: center; }
            @media (min-width: 760px) { .ape-surprise-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; } }
            @media (max-width: 480px) { .ape-surprise-btn { align-self: stretch !important; justify-content: center; } }
          `}</style>
          <SafetyNote note={surprise.safetyNote} style={{ marginTop: '10px' }} />
          {surprise.destinationSlug && (
            <a href={`/reiseziele/${surprise.destinationSlug}`} style={{ marginTop: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', fontSize: '13px', fontWeight: 700, color: '#7C3AED', textDecoration: 'none' }}>
              Mehr über {surprise.destination} <ArrowRight size={13} strokeWidth={2.5} />
            </a>
          )}
          {surprise.fromKi && !surprise.catalogId && !surprise.destinationSlug && (
            <p style={{ margin: '10px 0 0', fontSize: '11.5px', color: '#7E22CE', lineHeight: 1.5 }}>
              Ein freier Tipp abseits unserer Ziel-Liste. Bitte vor der Planung die aktuellen Reisehinweise des Auswärtigen Amts prüfen.
            </p>
          )}
          {surprise.check24Url && earns(earning, 'check24') && (
            <a href={goUrl('check24', surprise.check24Url)} target="_blank" rel="sponsored noopener noreferrer" className="ape-surprise-btn"
              style={{ marginTop: '14px', alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '10px', minHeight: '48px', padding: '12px 20px', background: 'linear-gradient(135deg,#7C3AED,#A855F7)', color: '#FFFFFF', borderRadius: '14px', textDecoration: 'none', fontSize: '14px', fontWeight: 700, boxShadow: '0 4px 16px rgba(124,58,237,0.25)' }}>
              <Briefcase size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
              <span style={{ minWidth: 0 }}>{surprise.check24Scope === 'country' ? `Reisen nach ${surprise.country} – CHECK24` : `Flug + Hotel für ${surprise.destination} – CHECK24`}</span>
              <ArrowRight size={13} strokeWidth={2.5} style={{ flexShrink: 0 }} />
            </a>
          )}
          {surprise.check24Url && earns(earning, 'check24') && (
            <span style={{ marginTop: '6px', paddingLeft: '4px', fontSize: '11px', fontWeight: 600, color: '#A78BFA' }}>Anzeige</span>
          )}
        </section>
      )}

      {/* Hinweis immer anzeigen; der KI-Satz nur, wenn die Texte mit KI erstellt wurden */}
      <p role="note" style={{ margin: '0 0 12px', padding: '10px 14px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px', color: '#64748B', lineHeight: 1.55, display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
        <Info size={14} strokeWidth={2} style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>
          {kiInfo && 'Die persönlichen Texte auf dieser Seite wurden mit KI erstellt. '}
          Reiseziele, Kosten und Reisedaten stammen aus unserer redaktionell gepflegten Ziel-Liste und sind unverbindliche Richtwerte. Bitte prüfe Preise, Verfügbarkeit, Einreisebestimmungen und die{' '}
          <a href="https://www.auswaertiges-amt.de/de/ReiseUndSicherheit/reise-und-sicherheitshinweise" target="_blank" rel="noopener noreferrer" style={{ color: '#0284C7', textDecoration: 'underline' }}>aktuellen Reisehinweise des Auswärtigen Amts</a>{' '}
          vor deiner Buchung selbst. Links zu Buchungsportalen sind Partnerlinks (Anzeige): Bei einer Buchung erhalten wir eine Provision, für dich ändert sich am Preis nichts. Alle Angaben ohne Gewähr.{earns(earning, 'fewodirekt') && results.some(r => r.fewoUrl) && ' FeWo-direkt ist eine Marke von Expedia, Inc.'}
        </span>
      </p>

      {/* ═══════════════════════════════════════════════════════════════════════
          PACKLISTE (global)
      ════════════════════════════════════════════════════════════════════════ */}
      {!packingList && phase2Loading && (
        <div style={{ ...card, marginBottom: '12px' }}>
          <SectionTitle label="Packliste" title="Was du einpacken solltest" icon={Backpack} />
          <InlineSkeleton message="Packliste wird vorbereitet…" />
        </div>
      )}
      {packingList && (
        <section aria-label="Packliste" style={{ ...card, marginBottom: '12px' }}>
          <style>{`
            .ape-pack { display: grid; grid-template-columns: 1fr; gap: 16px; }
            .ape-pack-img { order: -1; display: block; width: 100%; height: 170px; object-fit: cover; object-position: center 40%; border-radius: 16px; box-shadow: 0 10px 28px rgba(15,23,42,0.12); }
            .ape-pack-cats { display: grid; grid-template-columns: 1fr; gap: 6px; }
            .ape-pack-link { text-align: left; }
            @media (min-width: 560px) { .ape-pack-cats { grid-template-columns: 1fr 1fr; } .ape-pack-img { height: 210px; } }
            @media (min-width: 860px) {
              .ape-pack { grid-template-columns: minmax(0,1fr) 300px; gap: 28px; align-items: start; }
              .ape-pack-img { order: 0; width: 300px; height: 300px; object-position: center; border-radius: 20px; }
            }
          `}</style>
          <div className="ape-pack">
          <div style={{ minWidth: 0 }}>
          <SectionTitle label="Packliste" title="Was du einpacken solltest" icon={Backpack} />
          <p style={{ margin: '-4px 0 12px', fontSize: '13.5px', color: '#475569', lineHeight: 1.55 }}>
            Passend zu deinem Reiseziel und deiner Reisezeit – klapp die Bereiche auf und sieh auf einen Blick, was mit muss.
          </p>
          {packingListHref && (
            <a href={packingListHref} target="_blank" rel="noopener" className="ape-cta-auto" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minHeight: '44px', padding: '0 20px', marginBottom: '10px', borderRadius: '12px', background: '#F0F9FF', border: '1.5px solid #BAE6FD', color: '#0369A1', fontWeight: 700, fontSize: '13px', textDecoration: 'none' }}>
              <FileText size={14} strokeWidth={2} /> Packliste zum Ausdrucken (PDF)
            </a>
          )}
          <a href="/koffer-gepaeck" className="ape-pack-link" style={{ display: 'block', margin: '0 0 12px', fontSize: '12.5px', fontWeight: 600, color: '#0284C7', textDecoration: 'none' }}>
            Noch kein passender Koffer? Handgepäck-Maße &amp; Koffer-Tipps →
          </a>
          <div className="ape-pack-cats">
            {packCategories.map(cat => {
              const items = packingList[cat.key] || [];
              if (!items.length) return null;
              const isOpen = openPackCategory === cat.key;
              return (
                <div key={cat.key} style={{ borderRadius: '10px', border: '1px solid #F1F5F9', overflow: 'hidden', gridColumn: isOpen ? '1 / -1' : 'auto' }}>
                  <button type="button" onClick={() => setOpenPackCategory(isOpen ? null : cat.key)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: isOpen ? '#EFF6FF' : '#F8FAFF', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: isOpen ? cat.color + '20' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <cat.Icon size={11} strokeWidth={2} color={isOpen ? cat.color : '#64748B'} />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', flex: 1 }}>{cat.label}</span>
                    <span style={{ fontSize: '10px', color: '#94A3B8' }}>{items.length}</span>
                    {isOpen ? <ChevronUp size={12} strokeWidth={2.5} color="#94A3B8" /> : <ChevronDown size={12} strokeWidth={2.5} color="#94A3B8" />}
                  </button>
                  {isOpen && (
                    <div style={{ padding: '10px 12px', background: '#FFFFFF', borderTop: '1px solid #F1F5F9' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {items.map((item, i) => (
                          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 9px', borderRadius: '20px', background: '#F8FAFF', border: '1px solid #E2E8F0', fontSize: '11px', color: '#334155', fontWeight: 500 }}>
                            <CheckCircle2 size={9} strokeWidth={2.5} color={ACCENT} />{item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          </div>
          <img
            src="/images/packliste/koffer-packliste.webp"
            alt="Geöffneter Koffer mit Sommerkleidung, Sonnenhut, Reisepass, Kopfhörern und Kulturbeutel"
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className="ape-pack-img"
          />
          </div>
        </section>
      )}

      <div style={{ fontSize: '11px', color: '#94A3B8', textAlign: 'center', paddingBottom: '16px' }}>
        Partnerlinks (Anzeige) – bei einer Buchung erhalten wir eine Provision, für dich ändert sich am Preis nichts.
      </div>

      {showShare && (
        <ShareModal destination={cur.destination} country={cur.country} tagline={cur.tagline} onClose={() => setShowShare(false)} />
      )}
    </div>
    </EarningContext.Provider>
  );
}
