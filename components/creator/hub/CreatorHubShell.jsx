'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard, Link2, FileText, Wallet, UserRound, ExternalLink, Copy, Share2, Check, Clock,
  MousePointerClick, Luggage, Percent, ShieldCheck, Info, Plane, Tent, House, Globe, Lock, ArrowRight, MessageCircleQuestion, Lightbulb,
} from 'lucide-react';
import CreatorHub from '@/components/creator/CreatorHub';
import ThemeLinks from '@/components/creator/hub/ThemeLinks';
import StoryTemplates from '@/components/creator/hub/StoryTemplates';
import CreatorVideosManager from '@/components/creator/hub/CreatorVideosManager';
import AwinDirectCard from '@/components/creator/hub/AwinDirectCard';
import EarnOverview from '@/components/creator/hub/EarnOverview';
import CreatorQuestionsManager from '@/components/creator/hub/CreatorQuestionsManager';
import BillingCard from '@/components/creator/hub/BillingCard';
import MailSettingsCard from '@/components/creator/hub/MailSettingsCard';
import CreatorFeedback from '@/components/creator/hub/CreatorFeedback';
import DeleteProfileCard from '@/components/creator/hub/DeleteProfileCard';
import CreatorNotices from '@/components/creator/hub/CreatorNotices';

// ── Hilfsfunktionen ──────────────────────────────────────────────────────────
const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));
const num = n => new Intl.NumberFormat('de-DE').format(Number(n || 0));
const pct = n => `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(Number(n || 0))} %`;
const shortDate = d => new Date(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
const longDate = d => new Date(d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

const PROGRAM_ICON = { check24: Plane, campinginfo: Tent, ferienparks: House };
const CONTENT_PATH = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
}

const NAV = [
  { id: 'overview', label: 'Übersicht',   short: 'Übersicht', icon: LayoutDashboard },
  { id: 'links',    label: 'Meine Links', short: 'Links',     icon: Link2 },
  { id: 'content',  label: 'Inhalte',     short: 'Inhalte',   icon: FileText },
  { id: 'questions', label: 'Fragen an dich', short: 'Fragen', icon: MessageCircleQuestion },
  { id: 'payouts',  label: 'Auszahlungen', short: 'Geld',     icon: Wallet },
  { id: 'profile',  label: 'Profil',      short: 'Profil',    icon: UserRound },
  // Am Handy nicht in der unteren Leiste (zu eng) – erreichbar über „Profil“
  { id: 'feedback', label: 'Ideen & Feedback', short: 'Ideen', icon: Lightbulb, desktopOnly: true },
];

// ── Link-Generator ───────────────────────────────────────────────────────────
function useCopy() {
  const [copied, setCopied] = useState('');
  const copy = useCallback(async (text, id = text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
    }
    setCopied(id);
    setTimeout(() => setCopied(''), 1800);
  }, []);
  return { copied, copy };
}

const noopSubscribe = () => () => {};

function buildLink(siteUrl, path, code) {
  const u = new URL(path || '/', siteUrl);
  u.searchParams.set('ref', code);
  return u.toString();
}

function toPath(input, siteUrl) {
  const v = String(input || '').trim();
  if (!v) return null;
  try {
    const u = new URL(v.startsWith('/') ? v : (/^https?:\/\//i.test(v) ? v : `https://${v}`), siteUrl);
    const host = u.hostname.replace(/^www\./, '');
    const own = new URL(siteUrl).hostname.replace(/^www\./, '');
    if (host !== own && host !== 'apearound.de') return null;
    u.searchParams.delete('ref');
    return u.pathname + (u.search || '');
  } catch { return null; }
}

function LinkGenerator({ presets, siteUrl, code, compact = false, onMore }) {
  const [sel, setSel] = useState(presets[0]?.path ?? '/');
  const [custom, setCustom] = useState('');
  const [customErr, setCustomErr] = useState('');
  const { copied, copy } = useCopy();
  const canShare = useSyncExternalStore(noopSubscribe, () => !!navigator.share, () => false);

  const link = buildLink(siteUrl, sel, code);
  const display = link.replace(/^https?:\/\/(www\.)?/, '');

  function applyCustom(e) {
    e.preventDefault();
    const p = toPath(custom, siteUrl);
    if (!p) { setCustomErr('Bitte eine Adresse von apearound.de einfügen.'); return; }
    setCustomErr(''); setSel(p);
  }

  return (
    <div className="ch-stack" style={{ gap: 16 }}>
      <div className="ch-chips" role="group" aria-label="Seite wählen">
        {presets.slice(0, compact ? 10 : presets.length).map(p => (
          <button key={p.path} type="button" className={`ch-chip${sel === p.path ? ' is-on' : ''}`} aria-pressed={sel === p.path} onClick={() => setSel(p.path)}>
            {p.label}
          </button>
        ))}
        {compact && onMore && presets.length > 10 && (
          <button type="button" className="ch-chip" onClick={onMore} style={{ borderStyle: 'dashed' }}>Alle Seiten →</button>
        )}
      </div>
      {!compact && (
        <form onSubmit={applyCustom} className="ch-row" style={{ gap: 8 }}>
          <label className="ch-sr" htmlFor="ch-custom">Eigene Seite von apearound.de</label>
          <input id="ch-custom" className="ch-input" value={custom} onChange={e => setCustom(e.target.value)} placeholder="Eigene Seite, z. B. apearound.de/reiseziele/kreta" inputMode="url" autoCapitalize="off" autoCorrect="off" />
          <button type="submit" className="ch-btn ch-btn-ghost">Übernehmen</button>
        </form>
      )}
      {customErr && <p className="ch-err">{customErr}</p>}
      <div className="ch-linkbox">
        <Link2 size={19} aria-hidden="true" style={{ color: '#0369A1', flexShrink: 0 }} />
        <span className="ch-linktext" title={link}>{display}</span>
      </div>
      <div className="ch-row" style={{ gap: 10 }}>
        <button type="button" className="ch-btn ch-btn-dark" onClick={() => copy(link, 'main')}>
          {copied === 'main' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          {copied === 'main' ? 'Kopiert' : 'Link kopieren'}
        </button>
        {canShare ? (
          <button type="button" className="ch-btn ch-btn-ghost" onClick={() => navigator.share({ url: link }).catch(() => {})}>
            <Share2 size={18} aria-hidden="true" />Teilen
          </button>
        ) : (
          <a className="ch-btn ch-btn-ghost" href={link} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={18} aria-hidden="true" />Öffnen
          </a>
        )}
      </div>
      <p className="ch-note"><Info size={16} aria-hidden="true" />Klickt jemand, der über deinen Link kommt, auf ApeAround einen Partner an, zählt das für dich – auch wenn er vorher noch andere Seiten ansieht.</p>
    </div>
  );
}

// ── Diagramm ─────────────────────────────────────────────────────────────────
function Chart({ series, W = 820, H = 240, fs = 11 }) {
  const L = fs * 3.3, T = 14, B = fs * 2.6;
  const n = series.length || 1;
  const maxC = Math.max(4, ...series.map(s => s.clicks));
  const step = Math.pow(10, Math.floor(Math.log10(maxC)));
  const top = Math.ceil(maxC / step) * step;
  const maxB = Math.max(2, ...series.map(s => s.bookings));
  const cw = (W - L - 8) / n;
  const gap = n > 60 ? 1 : W < 500 ? 2 : 4;
  const y = v => H - B - (v / top) * (H - T - B);
  const yb = v => H - B - (v / maxB) * (H - T - B) * 0.9;
  const ticks = [0, top / 2, top];
  const labelEvery = Math.ceil(n / (W < 500 ? 3 : 5));
  const total = series.reduce((a, s) => a + s.clicks, 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Klicks und Buchungen pro Tag, insgesamt ${total} Klicks`} style={{ display: 'block' }}>
      {ticks.map(t => (
        <g key={t}>
          <line x1={L} x2={W - 4} y1={y(t)} y2={y(t)} stroke="#E2E8F0" />
          <text x={L - 8} y={y(t) + 4} fontSize={fs} fill="#64748B" textAnchor="end">{num(t)}</text>
        </g>
      ))}
      {series.map((s, i) => {
        const h = Math.max(s.clicks > 0 ? 2 : 0, (s.clicks / top) * (H - T - B));
        return <rect key={s.day} x={L + i * cw + gap / 2} y={H - B - h} width={Math.max(1, cw - gap)} height={h} rx={n > 60 ? 1 : 3} fill={i >= n - 7 ? '#0EA5E9' : '#BAE6FD'}><title>{`${shortDate(s.day)}: ${s.clicks} Klicks, ${s.bookings} Buchungen`}</title></rect>;
      })}
      {series.map((s, i) => s.bookings > 0 ? (
        <g key={`b${s.day}`}>
          <circle cx={L + i * cw + cw / 2} cy={yb(s.bookings)} r={n > 60 ? 3.5 : 5} fill="#fff" stroke="#EA580C" strokeWidth="2.4" />
          {n <= 31 && s.bookings > 1 && <text x={L + i * cw + cw / 2} y={yb(s.bookings) - 9} fontSize={fs} fontWeight="700" fill="#C2410C" textAnchor="middle">{s.bookings}</text>}
        </g>
      ) : null)}
      {series.map((s, i) => (i % labelEvery === 0 || i === n - 1) && (n - 1 - i >= labelEvery / 2 || i === n - 1) ? (
        <text key={`l${s.day}`} x={i === n - 1 ? W - 2 : L + i * cw + cw / 2} y={H - fs * 0.7} fontSize={fs} fill="#64748B" textAnchor={i === n - 1 ? 'end' : 'middle'}>{shortDate(s.day)}</text>
      ) : null)}
    </svg>
  );
}

// ── Bausteine ────────────────────────────────────────────────────────────────
function Kpi({ icon: Icon, label, value, sub, tone = 'sky', subTone }) {
  return (
    <div className="ch-card ch-kpi">
      <div className="ch-kpi-head"><span>{label}</span><span className={`ch-ic ch-ic-${tone}`}><Icon size={18} aria-hidden="true" /></span></div>
      <div className="ch-kpi-val">{value}</div>
      {sub && <div className={`ch-kpi-sub${subTone ? ` is-${subTone}` : ''}`}>{sub}</div>}
    </div>
  );
}

function NotEnabled({ name, shareActive }) {
  return (
    <section className="ch-card" style={{ padding: 28, display: 'grid', gap: 14 }}>
      <span className="ch-ic ch-ic-amber" style={{ width: 44, height: 44 }}><Lock size={22} aria-hidden="true" /></span>
      <h2 className="ch-h2" style={{ fontSize: 20 }}>Partnerprogramm noch nicht freigeschaltet</h2>
      <p className="ch-muted" style={{ maxWidth: 620 }}>
        {shareActive ? (
          <>Hallo {name}, sobald ApeAround dich freischaltet, bekommst du hier deine persönlichen Links, siehst Klicks und Buchungen
          und wirst an den Provisionen beteiligt. Deine Inhalte kannst du schon jetzt unter „Inhalte“ einreichen.</>
        ) : (
          <>Hallo {name}, sobald ApeAround dich freischaltet, bekommst du hier deine persönlichen Links und kannst deine eigene
          Awin-ID hinterlegen. Deine Inhalte – auch mit eigenen Partnerlinks – kannst du schon jetzt unter „Inhalte“ einreichen.</>
        )}
      </p>
    </section>
  );
}

function TermsCard({ token, share, shareActive, directNames, onAccepted }) {
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function accept() {
    setBusy(true); setErr('');
    try {
      const res = await fetch(`/api/creator-hub/${token}/terms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accept: true }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler');
      onAccepted(data.acceptedAt);
    } catch (e) { setErr(e.message); setBusy(false); }
  }
  return (
    <section className="ch-card" style={{ padding: 28, display: 'grid', gap: 16 }}>
      <span className="ch-ic ch-ic-green" style={{ width: 44, height: 44 }}><ShieldCheck size={22} aria-hidden="true" /></span>
      <h2 className="ch-h2" style={{ fontSize: 20 }}>Du bist freigeschaltet – noch ein Schritt</h2>
      <p className="ch-muted" style={{ maxWidth: 640 }}>
        {shareActive ? (
          <>Du wirst mit {pct(share)} an der Provision beteiligt, wenn über deine Links gebucht wird. Bitte lies die Teilnahmebedingungen
          und bestätige sie. Danach siehst du hier deine Links, Klicks und Buchungen.</>
        ) : (
          <>Du verdienst direkt bei den Partnern: mit deiner eigenen Awin-ID{directNames ? ` (z. B. bei ${directNames})` : ''} und mit
          eigenen Partnerlinks in deinen Beiträgen. Die Provision zahlt der Partner direkt an dich. Bitte lies die Teilnahmebedingungen
          und bestätige sie. Danach siehst du hier deine Links und Klicks.</>
        )}
      </p>
      <label className="ch-row" style={{ gap: 12, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.5, cursor: 'pointer', maxWidth: 640 }}>
        <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} style={{ width: 22, height: 22, marginTop: 1, accentColor: '#0369A1', flexShrink: 0 }} />
        <span>Ich habe die <a href="/creator-programm/bedingungen" target="_blank" rel="noopener" style={{ color: '#0369A1', fontWeight: 600 }}>Teilnahmebedingungen</a> gelesen und akzeptiere sie.</span>
      </label>
      {err && <p className="ch-err" role="alert">{err}</p>}
      <div><button type="button" className="ch-btn ch-btn-dark" disabled={!checked || busy} onClick={accept}>{busy ? 'Wird gespeichert…' : 'Bedingungen akzeptieren'}</button></div>
    </section>
  );
}

function DirectEarnCard({ directNames, onLinks, onContent }) {
  return (
    <div className="ch-card ch-dark ch-pad ch-stack" style={{ gap: 14 }}>
      <div className="ch-row" style={{ gap: 10, color: '#CBD5E1', fontSize: 14, fontWeight: 500 }}><Wallet size={19} aria-hidden="true" style={{ color: '#7DD3FC' }} />So verdienst du</div>
      <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, color: '#E2E8F0', fontSize: 14, lineHeight: 1.55 }}>
        <li><strong style={{ color: '#fff' }}>Eigene Awin-ID</strong>{directNames ? ` für ${directNames}` : ''}: Klicks über deine Links und Beiträge laufen mit deiner ID.</li>
        <li><strong style={{ color: '#fff' }}>Eigene Partnerlinks</strong> in deinen Beiträgen, z. B. von GetYourGuide oder CJ.</li>
      </ul>
      <p style={{ margin: 0, fontSize: 13, color: '#CBD5E1' }}>Die Provision zahlt der Partner direkt an dich – ApeAround behält nichts ein.</p>
      <div className="ch-row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
        <button type="button" className="ch-btn ch-btn-sky" onClick={onLinks}>Awin-ID eintragen</button>
        <button type="button" className="ch-btn" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }} onClick={onContent}>Beitrag schreiben</button>
      </div>
    </div>
  );
}

// ── Hauptkomponente ──────────────────────────────────────────────────────────
export default function CreatorHubShell({ profile, initialSubmissions, token, programs, directPrograms = [], sharePrograms = [], shareActive = false, siteUrl, linkTargets, videoDestinations = [], imageRightsAcceptedAt = null, partnerLinksAcceptedAt = null, notices = [] }) {
  // Auszahlungen über ApeAround gibt es nur, wenn ein aktiver Partner eine Beteiligung erlaubt
  const navItems = shareActive ? NAV : NAV.filter(n => n.id !== 'payouts');
  const directNames = directPrograms.map(p => p.label).join(', ');
  // Partner, an denen dieser Creator über ApeAround beteiligt ist (z. B. Eurocamp)
  const myShares = sharePrograms.filter(p => p.share !== null && p.share !== undefined);
  const shareNames = myShares.map(p => p.label).join(', ');
  const shareValues = [...new Set(myShares.map(p => Number(p.share)))];
  const goAwin = () => { setSection('links'); setTimeout(() => document.getElementById('awin-direkt')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120); };
  const earnOverview = <EarnOverview sharePrograms={sharePrograms} directPrograms={directPrograms} awinId={profile.awin_publisher_id} awinDirect={profile.awin_direct_programs} awinVerified={profile.awin_verified_programs ?? []} onSetupAwin={goAwin} />;
  const [section, setSection] = useState('overview');
  // Fragen an den Creator: einmal laden, Zähler für die Navigation
  const [questions, setQuestions] = useState([]);
  const [qLoading, setQLoading] = useState(true);
  const [qErr, setQErr] = useState('');
  const [qMissing, setQMissing] = useState(false);
  const openQuestions = questions.filter(q => q.status === 'new').length;
  // „Online“-Anzeige im Admin: alle 2 Minuten melden, solange der Tab sichtbar ist
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState !== 'visible') return;
      fetch(`/api/creator-hub/${token}/ping`, { method: 'POST', keepalive: true }).catch(() => {});
    };
    ping();
    const t = setInterval(ping, 120_000);
    document.addEventListener('visibilitychange', ping);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', ping); };
  }, [token]);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const res = await fetch(`/api/creator-hub/${token}/questions`, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Fehler');
        if (!off) { setQuestions(data.questions ?? []); setQMissing(!!data.missing); }
      } catch (e) {
        if (!off) setQErr(e.message || 'Fragen konnten nicht geladen werden.');
      } finally {
        if (!off) setQLoading(false);
      }
    })();
    return () => { off = true; };
  }, [token]);
  // Link aus der E-Mail (…#fragen) öffnet direkt die Fragen
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#fragen') setSection('questions');
    if (typeof window !== 'undefined' && window.location.hash === '#feedback') setSection('feedback');
  }, []);
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(!!(profile.partner_enabled && profile.terms_accepted_at));
  const [loadErr, setLoadErr] = useState('');
  const [payoutBusy, setPayoutBusy] = useState(false);
  const [payoutMsg, setPayoutMsg] = useState('');
  const firstName = (profile.display_name || '').split(' ')[0];
  const code = profile.ref_code;
  const [termsAt, setTermsAt] = useState(profile.terms_accepted_at);
  const needsTerms = profile.partner_enabled && !!code && !termsAt;
  const enabled = profile.partner_enabled && !!code && !!termsAt;
  const gate = needsTerms
    ? <TermsCard token={token} share={profile.commission_share} shareActive={shareActive} directNames={directNames} onAccepted={setTermsAt} />
    : <NotEnabled name={firstName} shareActive={shareActive} />;

  const presets = useMemo(() => {
    const list = [
      { label: 'Reisefinder', path: '/finder' },
      { label: 'Startseite', path: '/' },
      { label: 'Reiseziele', path: '/reiseziele' },
      { label: 'Camping', path: '/campingurlaub' },
      { label: 'Ferienparks', path: '/ferienparks' },
      { label: 'Motorradurlaub', path: '/motorradurlaub' },
      { label: 'Alleinerziehende', path: '/urlaub-fuer-alleinerziehende' },
      { label: 'Mietwagen', path: '/mietwagen' },
      { label: 'Koffer & Gepäck', path: '/koffer-gepaeck' },
      { label: 'Inspiration', path: '/inspiration' },
      { label: 'Reiseblog', path: '/reiseblog' },
      { label: 'Mein Profil', path: `/creator/${profile.slug}` },
    ];
    for (const s of initialSubmissions ?? []) {
      if (s.status === 'published' && CONTENT_PATH[s.type]) list.push({ label: s.title.length > 28 ? `${s.title.slice(0, 26)}…` : s.title, path: `/${CONTENT_PATH[s.type]}/${s.slug}` });
    }
    return list;
  }, [initialSubmissions, profile.slug]);

  const [reloadKey, setReloadKey] = useState(0);
  const load = useCallback(() => { setLoading(true); setLoadErr(''); setReloadKey(k => k + 1); }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    let off = false;
    (async () => {
      try {
        const res = await fetch(`/api/creator-hub/${token}/stats?days=${days}`, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Fehler');
        if (!off) { setStats(data); setLoadErr(''); }
      } catch (e) {
        if (!off) setLoadErr(e.message || 'Zahlen konnten nicht geladen werden.');
      } finally {
        if (!off) setLoading(false);
      }
    })();
    return () => { off = true; };
  }, [enabled, token, days, reloadKey]);

  async function requestPayout() {
    setPayoutBusy(true); setPayoutMsg('');
    try {
      const res = await fetch(`/api/creator-hub/${token}/payout`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        // Ohne Auszahlungsdaten: direkt zum Formular
        if (data.needsBilling) {
          setSection('payouts');
          setTimeout(() => document.getElementById('auszahlungsdaten')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
        }
        throw new Error(data.error || 'Fehler');
      }
      setPayoutMsg('Auszahlung angefordert. Wir melden uns, sobald sie überwiesen ist. Die Gutschrift bekommst du automatisch per E-Mail.');
      load();
    } catch (e) { setPayoutMsg(e.message); } finally { setPayoutBusy(false); }
  }

  const s = stats;
  // Ohne Beteiligung kennt ApeAround keine Buchungen – die sieht der Creator in seinem Awin-Konto
  const chartSeries = s ? (shareActive ? s.series : s.series.map(x => ({ ...x, bookings: 0 }))) : [];
  const publishedCount = (initialSubmissions ?? []).filter(x => x.status === 'published').length;
  const delta = s ? s.clicks - s.clicksPrev : 0;
  const canPayout = s && s.available >= 50 && !(s.requested > 0);

  const payoutCard = s && (
    <div className="ch-card ch-dark">
      <div className="ch-row" style={{ gap: 10, color: '#CBD5E1', fontSize: 14, fontWeight: 500 }}><Wallet size={19} aria-hidden="true" style={{ color: '#7DD3FC' }} />Auszahlbares Guthaben</div>
      <div className="ch-big">{eur(s.available)}</div>
      <div className="ch-stack" style={{ gap: 8 }}>
        <div className="ch-bar ch-bar-dark"><span style={{ width: `${Math.min(100, (s.available / 50) * 100)}%`, background: s.available >= 50 ? '#34D399' : '#7DD3FC' }} /></div>
        <div style={{ fontSize: 13, color: '#CBD5E1' }}>{s.available >= 50 ? 'Mindestbetrag von 50 € erreicht' : `Auszahlung ab 50 € – noch ${eur(50 - s.available)}`}</div>
      </div>
      <dl className="ch-dl">
        <dt>Ausstehend</dt><dd>{eur(s.pending)}</dd>
        {s.requested > 0 && (<><dt>Angefordert</dt><dd>{eur(s.requested)}</dd></>)}
        <dt>Bisher ausgezahlt</dt><dd>{eur(s.paid)}</dd>
      </dl>
      <button type="button" className="ch-btn ch-btn-sky" disabled={!canPayout || payoutBusy} onClick={requestPayout} style={{ marginTop: 'auto' }}>
        {payoutBusy ? 'Wird angefordert…' : s.requested > 0 ? 'Auszahlung läuft' : 'Auszahlung anfordern'}
      </button>
      {payoutMsg && <p style={{ margin: 0, fontSize: 13, color: '#E2E8F0' }} role="status">{payoutMsg}</p>}
    </div>
  );

  return (
    <div className="ch-root">
      <style>{CSS}</style>

      {/* Seitenleiste (Computer) */}
      <aside className="ch-side" aria-label="Creator-Bereich">
        <Link href="/" className="ch-brand" aria-label="Zur ApeAround-Startseite">
          <img src="/images/logo/apearound-logo-hell.png" alt="ApeAround" className="ch-logo" />
          <span className="ch-tag">CREATOR</span>
        </Link>
        <nav className="ch-nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`ch-navbtn${section === id ? ' is-on' : ''}`} aria-current={section === id ? 'page' : undefined} onClick={() => setSection(id)}>
              <Icon size={19} aria-hidden="true" /><span>{label}</span>
              {id === 'questions' && openQuestions > 0 && <span className="ch-navnum" aria-label={`${openQuestions} offen`}>{openQuestions}</span>}
            </button>
          ))}
        </nav>
        <div className="ch-sidecard">
          {enabled ? (
            <>
              <div className="ch-row" style={{ gap: 8, color: '#6EE7B7', fontSize: 13, fontWeight: 600 }}><ShieldCheck size={17} aria-hidden="true" />Freigeschaltet</div>
              <div style={{ color: '#E2E8F0', fontSize: 13, lineHeight: 1.55 }}>
                Dein Ref-Code: <strong style={{ color: '#fff' }}>{code}</strong><br />
                Programme: {programs.map(p => p.label).join(', ') || '–'}
              </div>
            </>
          ) : (
            <div className="ch-row" style={{ gap: 8, color: '#FCD34D', fontSize: 13, fontWeight: 600 }}><Lock size={16} aria-hidden="true" />{needsTerms ? 'Bitte Bedingungen bestätigen' : 'Partnerprogramm noch nicht aktiv'}</div>
          )}
        </div>
      </aside>

      {/* Kopfzeile (Handy) */}
      <header className="ch-mtop">
        <Link href="/" className="ch-brand" aria-label="Zur ApeAround-Startseite">
          <img src="/images/logo/apearound-logo-hell.png" alt="ApeAround" className="ch-logo" style={{ height: 28 }} />
          <span className="ch-tag">CREATOR</span>
        </Link>
        <Link href={`/creator/${profile.slug}`} className="ch-iconbtn" aria-label="Öffentliches Profil ansehen"><Globe size={20} aria-hidden="true" /></Link>
      </header>

      <main className="ch-main">
        <CreatorNotices token={token} notices={notices} />
        {section === 'overview' && (
          <>
            <header className="ch-head">
              <div className="ch-stack" style={{ gap: 6 }}>
                <h1 className="ch-h1">{greeting()}, {firstName}</h1>
                <p className="ch-muted">{enabled ? `So entwickeln sich deine Empfehlungen in den letzten ${days} Tagen.` : 'Willkommen in deinem Creator-Bereich.'}</p>
              </div>
              {enabled && (
                <div className="ch-row" style={{ gap: 10 }}>
                  <label className="ch-sr" htmlFor="ch-days">Zeitraum</label>
                  <select id="ch-days" className="ch-select" value={days} onChange={e => setDays(Number(e.target.value))}>
                    <option value={7}>Letzte 7 Tage</option>
                    <option value={30}>Letzte 30 Tage</option>
                    <option value={90}>Letzte 90 Tage</option>
                  </select>
                  <button type="button" className="ch-btn ch-btn-dark ch-hide-m" onClick={() => setSection('links')}><Link2 size={18} aria-hidden="true" />Link erstellen</button>
                </div>
              )}
            </header>

            {openQuestions > 0 && (
              <button type="button" className="ch-card ch-qbanner" onClick={() => { setSection('questions'); window.scrollTo({ top: 0 }); }}>
                <span className="ch-qbanner-ic" aria-hidden="true"><MessageCircleQuestion size={22} /></span>
                <span className="ch-qbanner-txt"><strong>{openQuestions === 1 ? '1 neue Frage an dich' : `${openQuestions} neue Fragen an dich`}</strong><span>Reisende warten auf deine Antwort.</span></span>
                <span className="ch-qbanner-go">Antworten<ArrowRight size={16} aria-hidden="true" /></span>
              </button>
            )}

            {!enabled && gate}
            {enabled && loading && !s && <div className="ch-card ch-skel" aria-busy="true">Zahlen werden geladen …</div>}
            {enabled && loadErr && <div className="ch-card" style={{ padding: 20 }} role="alert">{loadErr} <button type="button" className="ch-link" onClick={load}>Nochmal versuchen</button></div>}

            {enabled && s && (
              <>
                <section className={`ch-kpis${shareActive ? '' : ' is-3'}`} aria-label="Kennzahlen">
                  <Kpi icon={MousePointerClick} label="Klicks zu Partnern" value={num(s.clicks)} sub={`${delta >= 0 ? '+' : ''}${num(delta)} zum Vorzeitraum${shareActive ? ` · ${num(s.visits)} Besuche` : ''}`} subTone={delta >= 0 ? 'up' : 'down'} />
                  {!shareActive && (
                    <>
                      <Kpi icon={Globe} label="Besuche über deine Links" value={num(s.visits)} sub={`in den letzten ${days} Tagen`} />
                      <Kpi icon={FileText} label="Veröffentlichte Beiträge" value={num(publishedCount)} sub="Guides, Tipps und Routen" tone="green" />
                    </>
                  )}
                  {shareActive && (
                    <>
                      <Kpi icon={Luggage} label="Buchungen" value={num(s.bookings)} sub={`${eur(s.earnedPeriod)} für dich`} />
                      <Kpi icon={Clock} label="Ausstehend" value={eur(s.pending)} sub="wird nach Reiseantritt bestätigt" tone="orange" subTone="orange" />
                      <Kpi icon={Check} label="Bestätigt" value={eur(s.available)} sub="auszahlbar" tone="green" subTone="up" />
                      <Kpi icon={Percent} label="Deine Beteiligung" value={shareValues.length > 1 ? `bis ${pct(Math.max(...shareValues))}` : pct(shareValues[0] ?? s.share)} sub={shareNames ? `nur bei ${shareNames}` : 'an der Partner-Provision'} tone="violet" />
                    </>
                  )}
                </section>

                {earnOverview}

                <section className="ch-grid-2-1">
                  <div className="ch-card ch-pad ch-stack" style={{ gap: 16, minWidth: 0 }}>
                    <div className="ch-row ch-between" style={{ gap: 12, flexWrap: 'wrap' }}>
                      <h2 className="ch-h2">{shareActive ? <>Klicks &amp; Buchungen</> : 'Klicks zu Partnern'}</h2>
                      <div className="ch-row" style={{ gap: 16, fontSize: 13, color: '#475569' }}>
                        <span className="ch-row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#0EA5E9' }} />Klicks</span>
                        {shareActive && <span className="ch-row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', border: '2.4px solid #EA580C' }} />Buchungen</span>}
                      </div>
                    </div>
                    <div className="ch-chart-d"><Chart series={chartSeries} /></div>
                    <div className="ch-chart-m"><Chart series={chartSeries} W={360} H={230} fs={12} /></div>
                  </div>
                  {shareActive ? payoutCard : <DirectEarnCard directNames={directNames} onLinks={() => setSection('links')} onContent={() => setSection('content')} />}
                </section>

                <section className="ch-card ch-pad ch-stack" style={{ gap: 18 }}>
                  <div className="ch-stack" style={{ gap: 4 }}>
                    <h2 className="ch-h2">Link-Generator</h2>
                    <p className="ch-muted">Wähle eine Seite – dein persönlicher Link wird automatisch erzeugt.</p>
                  </div>
                  <LinkGenerator presets={presets} siteUrl={siteUrl} code={code} compact onMore={() => setSection('links')} />
                </section>

                <section className="ch-grid-16-1">
                  <div className="ch-card" style={{ minWidth: 0 }}>
                    <div className="ch-row ch-between" style={{ padding: '22px 20px 12px' }}><h2 className="ch-h2">Top-Seiten</h2></div>
                    {s.topPages.length === 0 ? (
                      <p className="ch-muted" style={{ padding: '0 20px 22px' }}>Sobald Besucher über deine Links auf Partner klicken, siehst du hier, welche Seiten am besten laufen.</p>
                    ) : (
                      <div className="ch-tablewrap">
                        <table className="ch-table">
                          <thead><tr><th style={{ textAlign: 'left' }}>Seite</th><th className="ch-hide-s">Klicks</th><th className="ch-hide-s">Buchungen</th>{shareActive && <th>Provision</th>}</tr></thead>
                          <tbody>
                            {s.topPages.map(p => (
                              <tr key={p.path}>
                                <td style={{ textAlign: 'left' }}><span className="ch-path">{p.path}</span><span className="ch-show-s">{num(p.clicks)} Klicks · {num(p.bookings)} Buchungen</span></td>
                                <td className="ch-hide-s">{num(p.clicks)}</td><td className="ch-hide-s">{num(p.bookings)}</td>{shareActive && <td style={{ fontWeight: 600, color: '#0F172A' }}>{eur(p.earned)}</td>}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  <div className="ch-card ch-pad ch-stack" style={{ gap: 18 }}>
                    <h2 className="ch-h2">Nach Partner</h2>
                    {s.byProgram.map(p => {
                      const Icon = PROGRAM_ICON[p.key] ?? Globe;
                      const max = Math.max(1, ...s.byProgram.map(x => x.clicks));
                      return (
                        <div key={p.key} className="ch-stack" style={{ gap: 8 }}>
                          <div className="ch-row" style={{ gap: 10, fontSize: 14, fontWeight: 500 }}>
                            <Icon size={18} aria-hidden="true" style={{ color: '#0369A1' }} />
                            <span style={{ flex: 1 }}>{p.label}</span>
                            <span style={{ color: '#475569', fontSize: 13 }}>{num(p.clicks)} Klicks</span>
                            {shareActive && <span style={{ fontWeight: 600, minWidth: 76, textAlign: 'right' }}>{eur(p.earned)}</span>}
                          </div>
                          <div className="ch-bar"><span style={{ width: `${(p.clicks / max) * 100}%` }} /></div>
                        </div>
                      );
                    })}
                    <p className="ch-hint">{shareActive
                      ? 'Provisionen sind „ausstehend“, sobald gebucht wird, und „bestätigt“, wenn der Partner sie freigibt – meist nach Reiseantritt.'
                      : 'Buchungen und deine Provision siehst du direkt in deinem Awin-Konto bzw. beim jeweiligen Partner.'}</p>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {section === 'links' && (
          <>
            <header className="ch-head"><div className="ch-stack" style={{ gap: 6 }}><h1 className="ch-h1">Meine Links</h1><p className="ch-muted">Jeder Link enthält deinen Code. Teile ihn in Bio, Story, Video-Beschreibung oder Newsletter.</p></div></header>
            {!enabled ? gate : (
              <>
                <section className="ch-card ch-pad"><ThemeLinks siteUrl={siteUrl} code={code} destinations={linkTargets?.destinations ?? []} articles={linkTargets?.articles ?? []} /></section>
                <section className="ch-card ch-pad"><StoryTemplates siteUrl={siteUrl} code={code} name={profile.display_name} destinations={linkTargets?.destinations ?? []} /></section>
                <section className="ch-card ch-pad"><h2 className="ch-h2" style={{ marginBottom: 14 }}>Eigenen Link erstellen</h2><LinkGenerator presets={presets} siteUrl={siteUrl} code={code} /></section>
                <section className="ch-card ch-pad ch-stack" style={{ gap: 12 }}>
                  <h2 className="ch-h2">So funktioniert es</h2>
                  <ol className="ch-steps">
                    <li><strong>Link teilen.</strong> Jede Seite von ApeAround funktioniert – hänge einfach <code>?ref={code}</code> an oder nutze den Generator.</li>
                    <li><strong>Besucher klickt auf einen Partner.</strong> Zum Beispiel {shareActive ? (shareNames || directNames || 'Eurocamp') : (directNames || 'CHECK24')}. Solange er auf ApeAround bleibt, wissen wir, dass er von dir kam – ganz ohne Cookie.</li>
                    {shareActive ? (
                      <li><strong>Buchung wird bestätigt.</strong> {shareNames ? <>Bei {shareNames} bekommst du deinen Anteil an der Provision, die ApeAround erhält.</> : <>Du wirst an der Provision beteiligt, die ApeAround erhält.</>}{directPrograms.length > 0 && <> Bei {directNames} bekommst du 100 % direkt – aber nur mit deiner eigenen Awin-ID (siehe unten).</>} Was bei welchem Partner gilt, zeigt „So verdienst du“.</li>
                    ) : (
                      <li><strong>Der Partner zahlt direkt an dich.</strong> {directPrograms.length > 0 ? <>Bei {directNames} läuft der Klick mit deiner eigenen Awin-ID – die Provision siehst du in deinem Awin-Konto. Wie du die ID einträgst, steht unten.</> : <>Die Provision läuft über deine eigenen Partner-Konten.</>}</li>
                    )}
                  </ol>
                  <p className="ch-hint">Bitte kennzeichne deine Beiträge mit „Werbung“ oder „Anzeige“, wenn du Links teilst, an denen du verdienst. Alle Regeln stehen in den <a href="/creator-programm/bedingungen" target="_blank" rel="noopener" style={{ color: '#0369A1', fontWeight: 600 }}>Teilnahmebedingungen</a>.</p>
                </section>
                {earnOverview}
                <AwinDirectCard token={token} programs={directPrograms} initialId={profile.awin_publisher_id} initialDirect={profile.awin_direct_programs} initialVerified={profile.awin_verified_programs} />
              </>
            )}
          </>
        )}

        {section === 'questions' && (
          <>
            <header className="ch-head"><div className="ch-stack" style={{ gap: 6 }}><h1 className="ch-h1">Fragen an dich</h1><p className="ch-muted">Beantworte Fragen von Reisenden – persönlich und in deinen Worten.</p></div></header>
            <CreatorQuestionsManager token={token} profileSlug={profile.slug} firstName={firstName} questions={questions} setQuestions={setQuestions} loading={qLoading} loadErr={qErr} missing={qMissing} />
          </>
        )}

        {section === 'content' && (
          <>
            <CreatorVideosManager token={token} destinations={videoDestinations} profileSlug={profile.slug} />
            <div className="ch-embed ch-embed-after"><CreatorHub profile={profile} initialSubmissions={initialSubmissions} token={token} embedded imageRightsAcceptedAt={imageRightsAcceptedAt} partnerLinksAcceptedAt={partnerLinksAcceptedAt} /></div>
          </>
        )}

        {section === 'payouts' && shareActive && (
          <>
            <header className="ch-head"><div className="ch-stack" style={{ gap: 6 }}><h1 className="ch-h1">Auszahlungen</h1><p className="ch-muted">Bestätigte Provisionen kannst du ab 50 € auszahlen lassen.</p></div></header>
            {!enabled ? gate : !s ? <div className="ch-card ch-skel">Zahlen werden geladen …</div> : (
              <section className="ch-grid-1-16">
                {payoutCard}
                <div className="ch-card" style={{ minWidth: 0 }}>
                  <div style={{ padding: '22px 20px 12px' }}><h2 className="ch-h2">Verlauf</h2></div>
                  {s.payouts.length === 0 ? <p className="ch-muted" style={{ padding: '0 20px 22px' }}>Noch keine Auszahlungen.</p> : (
                    <div className="ch-tablewrap">
                      <table className="ch-table">
                        <thead><tr><th style={{ textAlign: 'left' }}>Angefordert</th><th style={{ textAlign: 'left' }}>Status</th><th>Betrag</th></tr></thead>
                        <tbody>
                          {s.payouts.map(p => (
                            <tr key={p.id}>
                              <td style={{ textAlign: 'left' }}>{longDate(p.requested_at)}</td>
                              <td style={{ textAlign: 'left' }}><span className={`ch-pill is-${p.status}`}>{p.status === 'paid' ? `Überwiesen ${p.paid_at ? longDate(p.paid_at) : ''}` : p.status === 'rejected' ? 'Abgelehnt' : 'In Bearbeitung'}</span></td>
                              <td style={{ fontWeight: 600, color: '#0F172A' }}>{eur(p.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            )}
            {enabled && <BillingCard token={token} />}
          </>
        )}

        {section === 'profile' && (
          <>
            <header className="ch-head"><div className="ch-stack" style={{ gap: 6 }}><h1 className="ch-h1">Profil</h1><p className="ch-muted">Deine öffentliche Seite auf ApeAround.</p></div></header>
            <section className="ch-grid-2">
              <Link href={`/creator/${profile.slug}`} className="ch-card ch-pad ch-tile">
                <Globe size={24} aria-hidden="true" style={{ color: '#0369A1' }} />
                <span className="ch-h2">Öffentliche Seite ansehen</span>
                <span className="ch-muted">apearound.de/creator/{profile.slug}</span>
                <span className="ch-row ch-link" style={{ gap: 4, marginTop: 'auto' }}>Öffnen<ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
              <Link href={`/creator-onboarding/${token}`} className="ch-card ch-pad ch-tile">
                <UserRound size={24} aria-hidden="true" style={{ color: '#0369A1' }} />
                <span className="ch-h2">Profil bearbeiten</span>
                <span className="ch-muted">Bilder, Bildtexte, Tipps, Lieblingsziele und Social-Links ändern. Änderungen gehen nach kurzer Prüfung online.</span>
                <span className="ch-row ch-link" style={{ gap: 4, marginTop: 'auto' }}>Bearbeiten<ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            </section>
            <button type="button" className="ch-card ch-pad ch-tile ch-feedback-tile" onClick={() => { setSection('feedback'); window.scrollTo({ top: 0 }); }}>
              <Lightbulb size={24} aria-hidden="true" style={{ color: '#F59E0B' }} />
              <span className="ch-h2">Ideen & Feedback</span>
              <span className="ch-muted">Was wünschst du dir? Was können wir besser machen? Schreib uns – wir lesen alles.</span>
              <span className="ch-row ch-link" style={{ gap: 4, marginTop: 'auto' }}>Feedback geben<ArrowRight size={16} aria-hidden="true" /></span>
            </button>
            {profile.status === 'published' && <MailSettingsCard token={token} />}
            <DeleteProfileCard token={token} displayName={profile.display_name} onGoPayouts={shareActive ? () => { setSection('payouts'); window.scrollTo({ top: 0 }); } : undefined} />
          </>
        )}

        {section === 'feedback' && (
          <>
            <header className="ch-head"><div className="ch-stack" style={{ gap: 6 }}><h1 className="ch-h1">Ideen & Feedback</h1><p className="ch-muted">Hilf uns, den Creator Club besser zu machen. Wir antworten dir hier und per E-Mail.</p></div></header>
            <CreatorFeedback token={token} />
          </>
        )}
      </main>

      {/* Navigation unten (Handy) */}
      <nav className="ch-tabbar" aria-label="Creator-Bereich">
        {navItems.filter(n => !n.desktopOnly).map(({ id, short, icon: Icon }) => (
          <button key={id} type="button" className={`ch-tab${section === id ? ' is-on' : ''}`} aria-current={section === id ? 'page' : undefined} onClick={() => { setSection(id); window.scrollTo({ top: 0 }); }}>
            <span className="ch-tabic"><Icon size={22} aria-hidden="true" />{id === 'questions' && openQuestions > 0 && <span className="ch-tabnum" aria-label={`${openQuestions} offen`}>{openQuestions}</span>}</span><span>{short}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

const CSS = `
.ch-root{display:grid;grid-template-columns:264px minmax(0,1fr);min-height:100vh;min-height:100dvh;background:#F4F7FB;color:#0F172A;font-family:var(--font-body,Inter),system-ui,sans-serif}
.ch-root *{box-sizing:border-box}
.ch-side{position:sticky;top:0;height:100vh;height:100dvh;background:#0B1324;padding:24px 16px;display:flex;flex-direction:column;gap:28px;overflow-y:auto}
.ch-brand{display:flex;align-items:center;gap:10px;padding:4px 10px;text-decoration:none;min-height:44px}
.ch-logo{height:34px;width:auto;display:block}
.ch-tag{font-size:11px;font-weight:700;letter-spacing:1.2px;color:#7DD3FC;border:1px solid rgba(125,211,252,.4);border-radius:6px;padding:3px 6px}
.ch-nav{display:flex;flex-direction:column;gap:4px}
.ch-navbtn{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 14px;border-radius:10px;border:0;background:transparent;color:#CBD5E1;font-weight:500;font-size:14.5px;font-family:inherit;cursor:pointer;text-align:left}
.ch-navbtn svg{color:#94A3B8}
.ch-navbtn:hover{background:rgba(255,255,255,.06)}
.ch-navbtn.is-on{background:rgba(14,165,233,.16);color:#E0F2FE;font-weight:600}
.ch-navnum{margin-left:auto;min-width:22px;height:22px;padding:0 7px;border-radius:999px;display:inline-grid;place-items:center;background:#0EA5E9;color:#fff;font-size:12px;font-weight:700}
.ch-tabic{position:relative;display:inline-flex}
.ch-qbanner{display:flex;align-items:center;gap:14px;width:100%;padding:16px 18px;border:1.5px solid #7DD3FC;background:#F0F9FF;text-align:left;font-family:inherit;cursor:pointer;color:#0F172A}
.ch-qbanner-ic{flex-shrink:0;display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#0369A1;color:#fff}
.ch-qbanner-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:14px;color:#475569}
.ch-qbanner-txt strong{color:#0F172A;font-size:15.5px}
.ch-qbanner-go{flex-shrink:0;display:inline-flex;align-items:center;gap:4px;color:#0369A1;font-weight:700;font-size:14px}
@media (max-width:480px){.ch-qbanner-go{display:none}}
.ch-tabnum{position:absolute;top:-6px;right:-10px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;display:grid;place-items:center;background:#0EA5E9;color:#fff;font-size:11px;font-weight:700;box-shadow:0 0 0 2px #fff}
.ch-navbtn.is-on svg{color:#7DD3FC}
.ch-sidecard{margin-top:auto;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px}
.ch-main{padding:32px 40px 56px;display:flex;flex-direction:column;gap:24px;min-width:0;max-width:1240px;width:100%}
.ch-mtop,.ch-tabbar{display:none}
.ch-head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.ch-h1{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:30px;font-weight:700;letter-spacing:-.6px;line-height:1.15}
.ch-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:18px;font-weight:600;color:#0F172A}
.ch-muted{margin:0;color:#475569;font-size:15px;line-height:1.55}
.ch-hint{margin:0;background:#F8FAFC;border-radius:12px;padding:14px;font-size:13px;color:#475569;line-height:1.55}
.ch-note{margin:0;display:flex;align-items:flex-start;gap:8px;font-size:13px;color:#475569;line-height:1.5}
.ch-note svg{flex-shrink:0;margin-top:1px}
.ch-err{margin:0;color:#B91C1C;font-size:13.5px}
.ch-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.ch-stack{display:flex;flex-direction:column}
.ch-row{display:flex;align-items:center}
.ch-between{justify-content:space-between}
.ch-card{background:#fff;border:1px solid #E2E8F0;border-radius:16px}
.ch-pad{padding:24px}
.ch-skel{padding:28px;color:#475569}
.ch-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
.ch-kpi{padding:20px;display:flex;flex-direction:column;gap:14px;min-width:0}
.ch-kpi-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:#475569;font-weight:500}
.ch-kpi-val{font-family:var(--font-heading,Poppins),sans-serif;font-size:25px;font-weight:700;letter-spacing:-.5px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-kpi-sub{font-size:12.5px;color:#475569;font-weight:500;line-height:1.4}
.ch-kpi-sub.is-up{color:#047857}.ch-kpi-sub.is-down{color:#B91C1C}.ch-kpi-sub.is-orange{color:#9A3412}
.ch-ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex-shrink:0}
.ch-ic-sky{background:#E0F2FE;color:#0369A1}.ch-ic-orange{background:#FFEDD5;color:#C2410C}.ch-ic-green{background:#D1FAE5;color:#047857}.ch-ic-violet{background:#EDE9FE;color:#6D28D9}.ch-ic-amber{background:#FEF3C7;color:#B45309}
.ch-grid-2-1{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:20px}
.ch-grid-16-1{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:20px}
.ch-grid-1-16{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:20px;align-items:start}
.ch-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.ch-dark{background:#0F172A;border-color:#0F172A;color:#fff;padding:24px;display:flex;flex-direction:column;gap:18px}
.ch-big{font-family:var(--font-heading,Poppins),sans-serif;font-size:40px;font-weight:700;letter-spacing:-1px;line-height:1}
.ch-dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:10px 12px;font-size:14px}
.ch-dl dt{color:#CBD5E1}.ch-dl dd{margin:0;font-weight:600}
.ch-bar{height:8px;border-radius:99px;background:#F1F5F9;overflow:hidden}
.ch-bar span{display:block;height:8px;border-radius:99px;background:#0EA5E9}
.ch-bar-dark{background:rgba(255,255,255,.12)}
.ch-btn{min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 20px;border-radius:12px;font-weight:600;font-size:14.5px;font-family:inherit;cursor:pointer;text-decoration:none;border:0;white-space:nowrap}
.ch-btn:disabled{opacity:.55;cursor:not-allowed}
.ch-btn-dark{background:#0F172A;color:#fff}
.ch-btn-dark:hover:not(:disabled){background:#1E293B}
.ch-btn-ghost{background:#fff;color:#0F172A;border:1px solid #E2E8F0}
.ch-btn-ghost:hover{background:#F8FAFC}
.ch-btn-sky{background:#7DD3FC;color:#0F172A;font-weight:700;font-size:15px}
.ch-btn-sky:hover:not(:disabled){background:#BAE6FD}
.ch-select{min-height:44px;padding:0 36px 0 14px;border:1px solid #E2E8F0;border-radius:10px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23475569' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center;appearance:none;-webkit-appearance:none;font-weight:500;font-size:15px;font-family:inherit;color:#0F172A}
.ch-input{flex:1;min-width:0;min-height:48px;padding:0 14px;border:1px solid #CBD5E1;border-radius:12px;font-weight:400;font-size:16px;font-family:inherit;color:#0F172A;background:#fff}
.ch-input:focus,.ch-select:focus{outline:2px solid #0EA5E9;outline-offset:1px}
.ch-chips{display:flex;gap:8px;flex-wrap:wrap}
.ch-chip{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #E2E8F0;background:#fff;color:#334155;font-weight:500;font-size:14px;font-family:inherit;cursor:pointer;white-space:nowrap}
.ch-chip.is-on{background:#0F172A;border-color:#0F172A;color:#fff}
.ch-linkbox{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 16px;border:1.5px solid #0EA5E9;border-radius:12px;background:#F0F9FF;min-width:0}
.ch-linktext{font-weight:600;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ch-link{background:none;border:0;padding:0;color:#0369A1;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer;text-decoration:none}
.ch-tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
.ch-table{width:100%;border-collapse:collapse;font-size:14px;min-width:460px}
.ch-table th{padding:8px 16px;font-size:12.5px;color:#475569;font-weight:600;text-align:right}
.ch-table td{padding:14px 16px;border-top:1px solid #F1F5F9;text-align:right;font-variant-numeric:tabular-nums;color:#334155}
.ch-path{font-weight:600;color:#0F172A;word-break:break-all}
.ch-pill{display:inline-block;font-size:12.5px;font-weight:600;border-radius:6px;padding:3px 8px;background:#FEF3C7;color:#92400E}
.ch-pill.is-paid{background:#D1FAE5;color:#065F46}.ch-pill.is-rejected{background:#FEE2E2;color:#991B1B}
.ch-steps{margin:0;padding-left:20px;display:grid;gap:10px;color:#334155;font-size:15px;line-height:1.55}
.ch-steps code{background:#F1F5F9;border-radius:6px;padding:1px 6px;font-size:13.5px}
.ch-tile{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:inherit;min-height:180px}
.ch-tile:hover{border-color:#BAE6FD}
.ch-feedback-tile{width:100%;margin-top:16px;text-align:left;font:inherit;cursor:pointer;min-height:0;align-items:flex-start}
.ch-iconbtn{width:44px;height:44px;display:grid;place-items:center;border-radius:10px;background:rgba(255,255,255,.08);color:#fff}
.ch-embed{margin:-8px -16px 0}
.ch-embed.ch-embed-after{margin-top:0}
.ch-chart-m,.ch-show-s{display:none}
@media (max-width:1240px){.ch-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ch-kpis.is-3{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:960px){
  .ch-root{grid-template-columns:1fr;grid-template-rows:auto 1fr;align-content:start}
  .ch-side{display:none}
  .ch-mtop{display:flex;position:sticky;top:0;z-index:30;align-items:center;justify-content:space-between;background:#0B1324;padding:calc(10px + env(safe-area-inset-top)) 16px 10px}
  .ch-main{padding:20px 16px calc(96px + env(safe-area-inset-bottom));gap:16px}
  .ch-tabbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;background:#fff;border-top:1px solid #E2E8F0;padding:4px 6px calc(4px + env(safe-area-inset-bottom))}
  .ch-tab{flex:1;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:0;background:transparent;color:#64748B;font-weight:600;font-size:11px;font-family:inherit;cursor:pointer}
  .ch-tab.is-on{color:#0369A1}
  .ch-grid-2-1,.ch-grid-16-1,.ch-grid-1-16,.ch-grid-2{grid-template-columns:1fr}
  .ch-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .ch-kpis.is-3{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ch-kpis.is-3 > :first-child{grid-column:1 / -1}
  .ch-kpis>:last-child{grid-column:1/-1}
  .ch-kpis.is-3>:last-child{grid-column:auto}
  .ch-h1{font-size:25px}
  .ch-hide-m{display:none}
  .ch-head{align-items:flex-start}
  .ch-embed{margin:-20px -16px 0}
  .ch-embed.ch-embed-after{margin-top:-8px}
}
@media (max-width:520px){
  .ch-kpi{padding:14px;gap:8px}
  .ch-kpi-val{font-size:21px}
  .ch-kpi-head span:first-child{font-size:12.5px}
  .ch-ic{width:30px;height:30px}
  .ch-pad{padding:18px}
  .ch-dark{padding:20px}
  .ch-big{font-size:34px}
  .ch-chips{flex-wrap:nowrap;overflow-x:auto;margin:0 -18px;padding:0 18px 4px;scrollbar-width:none}
  .ch-chips::-webkit-scrollbar{display:none}
  .ch-row .ch-btn{flex:1}
  .ch-chart-d,.ch-hide-s{display:none}
  .ch-chart-m{display:block}
  .ch-show-s{display:block;font-size:12.5px;color:#64748B;margin-top:2px}
  .ch-table{min-width:0}
  .ch-path{word-break:normal;overflow-wrap:anywhere}
}
`;
