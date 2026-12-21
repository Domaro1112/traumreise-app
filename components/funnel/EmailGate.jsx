'use client';

import { useState } from 'react';
import { Lock, MailCheck, BellOff, Sparkles, Compass, Sun, Check } from 'lucide-react';


// Wird auf der Ergebnisseite (eigene Anfrage an /api/funnel/email) und im Reiseplaner für
// Alleinerziehende (onSubmitValues: Planer erstellt erst die Auswertung) verwendet.
export default function EmailGate({
  sessionId, onComplete, funnelType = null,
  onSubmitValues = null, defaultEmail = '', defaultConsent = false,
  title = 'Deine persönliche Reiseauswertung ist bereit',
  intro = null, hint = null,
  buttonLabel = 'Meine Reiseauswertung anzeigen',
  onBack = null, backLabel = 'Zurück',
  topOffset = false,
}) {
  const isSingleParent = funnelType === 'single_parent';
  const [email,    setEmail]    = useState(defaultEmail || '');
  const [consent,  setConsent]  = useState(Boolean(defaultConsent)); // newsletter opt-in, NOT pre-checked
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailValid) { setError('Bitte eine gültige E-Mail-Adresse eingeben.'); return; }
    setError('');
    if (onSubmitValues) { onSubmitValues(email.trim(), consent); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/funnel/email', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ sessionId, email: email.trim(), newsletterConsent: consent }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Ein Fehler ist aufgetreten. Bitte erneut versuchen.'); return; }
      onComplete({ email: email.trim(), newsletterQueued: data.newsletterQueued ?? false });
    } catch {
      setError('Verbindungsfehler. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`eg${topOffset ? ' eg-offset' : ''}`}>
      <style>{CSS}</style>
      <div className="eg-grid">
      <div className="eg-card">
        {/* Icon */}
        <div style={{
          width: '56px', height: '56px', borderRadius: '16px', marginBottom: '24px',
          background: 'linear-gradient(135deg, #EFF6FF, #ECFEFF)',
          border: '1.5px solid rgba(14,165,233,0.20)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
          </svg>
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
          fontSize: 'clamp(20px, 4vw, 26px)', fontWeight: 900,
          color: '#0F172A', margin: '0 0 12px', lineHeight: 1.2, letterSpacing: '-0.02em',
        }}>
          {title}
        </h1>

        <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.7, margin: '0 0 10px' }}>
          {intro ?? 'Wir haben deine Angaben analysiert und passende Reiseziele, Empfehlungen, Budget-Hinweise und erste Ideen für deine Traumreise vorbereitet. Gib deine E-Mail-Adresse ein – wir schicken dir den Link zu deiner Auswertung per Mail, damit du sie jederzeit wieder öffnen kannst.'}
        </p>

        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '24px',
          background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.15)',
          fontSize: '13px', color: '#475569', lineHeight: 1.6,
        }}>
          <strong style={{ color: '#0F172A' }}>Hinweis:</strong>{' '}
          {hint ?? 'Deine E-Mail-Adresse verwenden wir nur, um dir deine Reiseauswertung zu schicken. Den ApeAround-Newsletter erhältst du nur, wenn du unten freiwillig zustimmst und deine Anmeldung anschließend per E-Mail bestätigst.'}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* E-Mail */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block', fontSize: '13px', fontWeight: 700,
              color: '#374151', marginBottom: '6px',
            }}>
              E-Mail-Adresse <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <input
              type="email" value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              placeholder="deine@email.de"
              disabled={loading}
              style={{
                width: '100%', padding: '13px 14px', borderRadius: '12px',
                border: `1.5px solid ${error ? '#EF4444' : emailValid && email ? '#0EA5E9' : '#E2E8F0'}`,
                background: '#F8FAFC', fontSize: '15px', color: '#0F172A',
                fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
              }}
            />
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>
              Pflichtfeld für deine persönliche Auswertung
            </div>
          </div>

          {/* Newsletter opt-in — NOT pre-checked */}
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', marginBottom: '20px' }}>
            <div
              onClick={() => !loading && setConsent(c => !c)}
              role="checkbox" aria-checked={consent}
              style={{
                width: '20px', height: '20px', minWidth: '20px', borderRadius: '6px',
                border: `2px solid ${consent ? '#0EA5E9' : '#CBD5E1'}`,
                background: consent ? '#EFF6FF' : '#FFFFFF',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginTop: '2px', cursor: 'pointer', flexShrink: 0,
              }}
            >
              {consent && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </div>
            <span style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>
              {isSingleParent ? (
                <>
                  Ich möchte den ApeAround-Newsletter erhalten und gelegentlich Reiseideen, Tipps,
                  Angebote und Neuigkeiten{' '}
                  <strong>für Alleinerziehende per E-Mail</strong>{' '}
                  bekommen.
                </>
              ) : (
                <>Ich möchte den ApeAround-Newsletter mit Reiseideen, Tipps und Angeboten per E-Mail erhalten.</>
              )}{' '}
              Ich kann mich jederzeit wieder abmelden. Die Anmeldung wird erst nach
              Bestätigung per E-Mail aktiv.
            </span>
          </label>

          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: '10px', marginBottom: '16px',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)',
              color: '#DC2626', fontSize: '13px',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading || !emailValid}
            style={{
              width: '100%', padding: '15px', borderRadius: '14px', border: 'none',
              background: loading || !emailValid
                ? '#E2E8F0'
                : 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
              color: loading || !emailValid ? '#94A3B8' : '#FFFFFF',
              fontSize: '16px', fontWeight: 700, cursor: loading || !emailValid ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
              boxShadow: loading || !emailValid ? 'none' : '0 6px 24px rgba(14,165,233,0.35)',
              transition: 'all 0.15s',
            }}
          >
            {loading ? 'Einen Moment …' : buttonLabel}
          </button>

          {/* Trust signals */}
          <div className="eg-trust">
            <span><Lock size={13} strokeWidth={2.2} aria-hidden="true" /> Kein Spam</span>
            <span><MailCheck size={13} strokeWidth={2.2} aria-hidden="true" /> Newsletter nur nach Bestätigung</span>
            <span><BellOff size={13} strokeWidth={2.2} aria-hidden="true" /> Jederzeit abbestellbar</span>
          </div>

          <p style={{ fontSize: '12px', color: '#94A3B8', textAlign: 'center', margin: '12px 0 0', lineHeight: 1.5 }}>
            Deine Daten werden ausschließlich zur Nutzung von ApeAround verwendet.{' '}
            <a href="/datenschutz" style={{ color: '#94A3B8', textDecoration: 'underline' }}>Datenschutzerklärung</a>
          </p>
        </form>
        {onBack && (
          <button type="button" onClick={onBack} className="eg-back">← {backLabel}</button>
        )}
      </div>

      {/* Beispiel-Ansicht des Newsletters (nur Illustration, eigene Bilder) */}
      <aside className="eg-news" aria-label="So sieht der ApeAround-Newsletter aus">
        <p className="eg-news-kicker"><Sparkles size={14} strokeWidth={2.4} aria-hidden="true" /> Optional: unser Newsletter</p>
        <h2 className="eg-news-title">Reiseideen, die zu dir passen – direkt ins Postfach</h2>
        <div className="eg-mail" aria-hidden="true">
          <div className="eg-mail-bar"><i /><i /><i /><span>Posteingang</span></div>
          <div className="eg-mail-meta">
            <b>ApeAround</b>
            <span>Neue Reiseideen für deinen nächsten Urlaub</span>
          </div>
          <div className="eg-mail-hero">
            <img src="/images/reisearten/strand.jpg" alt="" loading="lazy" />
            <span>Geheimtipps der Saison</span>
          </div>
          <div className="eg-mail-tiles">
            <div><img src="/images/reisearten/natur.jpg" alt="" loading="lazy" /><span>Ruhige Ziele für Naturfans</span></div>
            <div><img src="/images/reisearten/staedte.jpg" alt="" loading="lazy" /><span>Städtetrips mit kurzer Anreise</span></div>
          </div>
          <div className="eg-mail-btn">Reiseidee ansehen</div>
          <span className="eg-mail-tag">Beispiel</span>
        </div>
        <ul className="eg-news-list">
          <li><Check size={14} strokeWidth={3} aria-hidden="true" /><span><Compass size={14} strokeWidth={2.2} aria-hidden="true" /> Neue Reiseziele und Geheimtipps</span></li>
          <li><Check size={14} strokeWidth={3} aria-hidden="true" /><span><Sun size={14} strokeWidth={2.2} aria-hidden="true" /> Tipps passend zur Reisezeit</span></li>
          <li><Check size={14} strokeWidth={3} aria-hidden="true" /><span><BellOff size={14} strokeWidth={2.2} aria-hidden="true" /> Kostenlos und jederzeit abbestellbar</span></li>
        </ul>
        <p className="eg-news-note">Freiwillig: Einfach im Formular das Häkchen setzen. Deine Reiseauswertung bekommst du auch ohne Newsletter.</p>
      </aside>
      </div>
    </div>
  );
}

const CSS = `
.eg{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:clamp(20px,4vw,48px) 16px;background:radial-gradient(circle at 85% 20%,rgba(14,165,233,.28) 0%,transparent 45%),radial-gradient(circle at 10% 85%,rgba(139,92,246,.20) 0%,transparent 45%),linear-gradient(135deg,#0F172A 0%,#12324a 60%,#0c3a52 100%);overflow:hidden}
.eg-offset{padding-top:calc(80px + clamp(20px,4vw,48px))}
.eg-back{display:block;margin:18px auto 0;padding:8px 12px;min-height:40px;background:none;border:none;color:#64748B;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit}
.eg-grid{width:100%;max-width:1060px;display:grid;grid-template-columns:1fr;gap:clamp(28px,5vw,56px);align-items:center}
.eg-card{background:#fff;border-radius:24px;width:100%;max-width:520px;margin:0 auto;padding:clamp(28px,5vw,48px) clamp(22px,5vw,40px);box-shadow:0 32px 80px rgba(0,0,0,.30)}
.eg-trust{display:flex;justify-content:center;gap:8px 18px;margin-top:16px;flex-wrap:wrap}
.eg-trust span{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#94A3B8}
.eg-news{width:100%;max-width:440px;margin:0 auto;color:#E2E8F0}
.eg-news-kicker{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:5px 12px;border-radius:999px;background:rgba(14,165,233,.18);border:1px solid rgba(56,189,248,.45);color:#7DD3FC;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.eg-news-title{margin:0 0 26px;font-family:var(--font-heading);font-size:clamp(20px,2.6vw,26px);font-weight:800;line-height:1.25;color:#fff}
.eg-mail{position:relative;margin:0 auto 26px;max-width:360px;border-radius:18px;background:#fff;color:#0F172A;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.40);transform:rotate(-4deg);transition:transform .3s}
.eg-news:hover .eg-mail{transform:rotate(-2deg) translateY(-3px)}
.eg-mail-bar{display:flex;align-items:center;gap:5px;padding:9px 12px;background:#F1F5F9;border-bottom:1px solid #E2E8F0}
.eg-mail-bar i{width:8px;height:8px;border-radius:50%;background:#CBD5E1}
.eg-mail-bar i:first-child{background:#F87171}.eg-mail-bar i:nth-child(2){background:#FBBF24}.eg-mail-bar i:nth-child(3){background:#34D399}
.eg-mail-bar span{margin-left:8px;font-size:10.5px;font-weight:700;color:#64748B}
.eg-mail-meta{display:flex;flex-direction:column;gap:1px;padding:10px 14px;border-bottom:1px solid #F1F5F9}
.eg-mail-meta b{font-size:12px;color:#0284C7}
.eg-mail-meta span{font-size:12.5px;font-weight:700}
.eg-mail-hero{position:relative;aspect-ratio:16/8;margin:12px 14px 0;border-radius:12px;overflow:hidden;background:#BAE6FD}
.eg-mail-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.eg-mail-hero span{position:absolute;left:10px;bottom:10px;padding:4px 10px;border-radius:999px;background:rgba(15,23,42,.65);color:#fff;font-size:11px;font-weight:800}
.eg-mail-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 14px 0}
.eg-mail-tiles div{display:flex;flex-direction:column;gap:5px}
.eg-mail-tiles img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:9px;background:#E2E8F0}
.eg-mail-tiles span{font-size:10.5px;font-weight:700;line-height:1.3;color:#334155}
.eg-mail-btn{margin:12px 14px 16px;padding:9px;border-radius:10px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;font-size:12px;font-weight:800;text-align:center}
.eg-mail-tag{position:absolute;top:44px;right:12px;padding:2px 8px;border-radius:6px;background:#FEF3C7;color:#92400E;font-size:10px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.eg-news-list{display:flex;flex-direction:column;gap:10px;margin:0 0 14px;padding:0;list-style:none}
.eg-news-list li{display:flex;align-items:center;gap:10px;font-size:14px;color:#E2E8F0}
.eg-news-list li>svg{flex-shrink:0;width:22px;height:22px;padding:4px;border-radius:50%;background:#22C55E;color:#fff}
.eg-news-list li span{display:inline-flex;align-items:center;gap:6px}
.eg-news-list li span svg{color:#7DD3FC}
.eg-news-note{margin:0;font-size:12.5px;line-height:1.55;color:#94A3B8}
@media (min-width:920px){
  .eg-grid{grid-template-columns:minmax(0,520px) minmax(0,1fr)}
  .eg-card{margin:0}
  .eg-news{margin:0 0 0 auto}
}
@media (max-width:919px){
  .eg-mail{max-width:300px;transform:rotate(-3deg)}
  .eg-news{text-align:left}
}
`;
