import Link from 'next/link';
import {
  Plane, ArrowRight, Check, X, Sparkles, MessageCircleHeart, SlidersHorizontal,
  MapPin, Wallet, CalendarDays, Backpack, Hotel, Info, BadgeCheck, Compass,
  BookOpen, Trees, Tent, Users, HeartHandshake, ShieldCheck, Clock, Gift,
  Sun, Lightbulb, ChevronDown,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import { withOg } from '@/lib/seo/og';

// ─────────────────────────────────────────────────────────────────────────────
// So funktioniert ApeAround – Ablauf des Reisefinders, Inhalt der Auswertung,
// Transparenz (Partnerlinks) und FAQ.
// ─────────────────────────────────────────────────────────────────────────────

export const metadata = withOg({
  title: 'So funktioniert ApeAround | Reiseplanung einfach erklärt',
  description:
    'So funktioniert der kostenlose Reisefinder: vier Fragen beantworten und passende Reiseziele mit Kostenüberblick, Reiseplan und Packliste bekommen.',
  alternates: { canonical: '/so-funktionierts' },
}, 'so-funktionierts');

const QUESTIONS = [
  { icon: Sun,          label: 'Stimmung',  text: 'Strand, Stadt, Natur, Abenteuer – wonach soll sich dein Urlaub anfühlen?' },
  { icon: CalendarDays, label: 'Reisezeit', text: 'Wann möchtest du los? Davon hängt ab, welche Ziele gerade Saison haben.' },
  { icon: Wallet,       label: 'Budget',    text: 'Wie viel möchtest du ungefähr ausgeben?' },
  { icon: Clock,        label: 'Dauer',     text: 'Kurztrip, eine Woche oder länger unterwegs?' },
];

const WISHES = ['Kurze Flugzeit', 'Wenig Touristen', 'Gutes Essen', 'Familienfreundlich', 'Viel Natur', 'Direkt am Strand'];

const RESULT = [
  { icon: MapPin,             title: 'Passende Reiseziele',  text: 'Mehrere Vorschläge zum Vergleichen statt einer einzigen Pauschalantwort.' },
  { icon: MessageCircleHeart, title: 'Warum es passt',       text: 'Zu jedem Ziel erfährst du, warum es zu deinen Antworten passt.' },
  { icon: Wallet,             title: 'Kostenüberblick',      text: 'Eine grobe Einschätzung, womit du rechnen kannst – als unverbindlicher Richtwert.' },
  { icon: CalendarDays,       title: 'Reiseplan',            text: 'Ideen, wie deine Tage vor Ort aussehen könnten.' },
  { icon: Backpack,           title: 'Packliste',            text: 'Eine Packliste passend zu Reiseziel und Reiseart.' },
  { icon: Hotel,              title: 'Unterkunft & Angebote', text: 'Wenn du magst, vergleichst du passende Angebote direkt bei Reiseanbietern.' },
];

const CLASSIC = [
  'Du musst Ziel, Hotel und Zeitraum schon kennen',
  'Viele Filter, viele Tabs, viele Angebote',
  'Keine Einordnung, was zu dir passt',
  'Am Ende entscheidest du ohne Orientierung',
];
const APE = [
  'Startet bei deinem Reisewunsch, nicht bei Suchfeldern',
  'Wenige Fragen statt endloser Filter',
  'Vorschläge mit Begründung, die du vergleichen kannst',
  'Danach geht es zu passenden Anbietern – wenn du willst',
];

const MORE = [
  { href: '/reiseziele',                   icon: Compass,        title: 'Reiseziele',                 text: 'Reiseführer mit Highlights, Reisezeit und Tipps.' },
  { href: '/reiseblog',                    icon: BookOpen,       title: 'Reiseblog',                  text: 'Ratgeber und Reiseberichte für deine Planung.' },
  { href: '/ferienparks',                  icon: Trees,          title: 'Ferienparks',                text: 'Park-Finder mit Karte, Vergleich und Fahrzeiten.' },
  { href: '/campingurlaub',                icon: Tent,           title: 'Campingurlaub',              text: 'Camping-Arten, Packliste und Tipps.' },
  { href: '/urlaub-fuer-alleinerziehende', icon: HeartHandshake, title: 'Urlaub für Alleinerziehende', text: 'Reiseideen und eigener Planer für dich und dein Kind.' },
  { href: '/creator',                      icon: Users,          title: 'Unsere Creator',             text: 'Reiseguides, Tipps und Routen von echten Reisenden.' },
];

const FAQS = [
  { q: 'Kostet der Reisefinder etwas?', a: 'Nein. Der Reisefinder und alle Inhalte auf ApeAround sind kostenlos und ohne Anmeldung nutzbar.' },
  { q: 'Bucht ApeAround die Reise für mich?', a: 'Nein. ApeAround ist kein Reisebüro und verkauft keine Reisen. Wenn dir ein Vorschlag gefällt, vergleichst und buchst du direkt bei einem Reiseanbieter oder Buchungsportal.' },
  { q: 'Woher kommen die Reisevorschläge?', a: 'Aus unserer redaktionell gepflegten Auswahl an Reisezielen. Jedes Ziel wird mit deinen Angaben zu Stimmung, Reisezeit, Budget und Dauer abgeglichen. Die passendsten zeigen wir dir zuerst.' },
  { q: 'Verdient ApeAround an meiner Buchung?', a: 'Manche Links führen zu Partnern und sind als „Anzeige“ gekennzeichnet. Buchst du über einen solchen Link, kann ApeAround eine Provision erhalten. Für dich ändert sich am Preis nichts. Welche Reiseziele du vorgeschlagen bekommst, hängt von deinen Angaben ab, nicht von Provisionen.' },
  { q: 'Sind die Preise und Kosten verbindlich?', a: 'Nein. Kostenangaben im Ergebnis sind grobe Richtwerte zur Orientierung. Aktuelle Preise und Verfügbarkeiten siehst du beim jeweiligen Anbieter.' },
  { q: 'Warum bekomme ich mehrere Vorschläge?', a: 'Weil Urlaub selten nur eine richtige Antwort hat. Mit mehreren passenden Richtungen kannst du vergleichen und die Reiseidee wählen, die sich für dich am besten anfühlt.' },
];

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'So findest du mit ApeAround dein passendes Reiseziel',
    description: 'Mit dem kostenlosen Reisefinder von ApeAround in drei Schritten zu passenden Reisezielen.',
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Vier Fragen beantworten', text: 'Beantworte Fragen zu Stimmung, Reisezeit, Budget und Dauer und ergänze auf Wunsch weitere Wünsche.' },
      { '@type': 'HowToStep', position: 2, name: 'Abgleich mit Reisezielen', text: 'ApeAround gleicht deine Angaben mit einer redaktionell gepflegten Auswahl an Reisezielen ab.' },
      { '@type': 'HowToStep', position: 3, name: 'Vorschläge erhalten', text: 'Du bekommst passende Reiseziele mit Begründung, Kostenüberblick, Reiseplan und Packliste.' },
    ],
  },
];

export default function SoFunktionierts() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main className="sf">
        <style>{CSS}</style>

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="sf-hero">
          <Container>
            <div className="sf-hero-grid">
              <div>
                <span className="sf-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />Reisefinder</span>
                <h1 className="sf-h1">So funktioniert <span>ApeAround</span></h1>
                <p className="sf-lede">Du sagst uns, wonach sich dein Urlaub anfühlen soll – wir zeigen dir, wohin es passen könnte. Mit Begründung, Kostenüberblick, Reiseplan und Packliste.</p>
                <div className="sf-actions">
                  <Link href="/#reiseplaner" className="sf-btn sf-btn-primary"><Plane size={17} strokeWidth={2.3} aria-hidden="true" />Reisefinder starten</Link>
                  <a href="#ablauf" className="sf-btn sf-btn-ghost">Ablauf ansehen<ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" /></a>
                </div>
                <ul className="sf-trust">
                  <li><Check size={15} strokeWidth={2.8} aria-hidden="true" />Kostenlos</li>
                  <li><Check size={15} strokeWidth={2.8} aria-hidden="true" />Ohne Anmeldung</li>
                  <li><Check size={15} strokeWidth={2.8} aria-hidden="true" />Nur 4 Fragen</li>
                </ul>
              </div>
              <div className="sf-hero-media">
                <img src="/images/how-it-works/reisemonkey-ki-reiseplanung.webp" alt="Zwei ApeAround-Affen planen gemeinsam eine Reise mit Karten und Reisezielen" width={1400} height={788} fetchPriority="high" />
                <div className="sf-float sf-float-a"><MapPin size={15} strokeWidth={2.4} aria-hidden="true" /><span><b>Passende Ziele</b>zum Vergleichen</span></div>
                <div className="sf-float sf-float-b"><Backpack size={15} strokeWidth={2.4} aria-hidden="true" /><span><b>Inkl. Packliste</b>und Reiseplan</span></div>
              </div>
            </div>
          </Container>
        </section>

        {/* ── Ablauf ───────────────────────────────────────────────────── */}
        <section id="ablauf" className="sf-sec">
          <Container>
            <div className="sf-head">
              <span className="sf-eyebrow">Der Ablauf</span>
              <h2 className="sf-h2">In 3 Schritten zu deiner Reiseidee</h2>
              <p className="sf-sub">Kein stundenlanges Suchen, kein Filter-Chaos. Ein paar Klicks – und du weißt, wohin es gehen könnte.</p>
            </div>

            <ol className="sf-steps">
              {/* Schritt 1 */}
              <li className="sf-step">
                <div className="sf-step-media"><img src="/images/how-it-works/step-1-fragen.webp" alt="ApeAround-Affe beantwortet die Fragen des Reisefinders" width={1400} height={1120} loading="lazy" /></div>
                <div className="sf-step-body">
                  <span className="sf-step-num">Schritt 1</span>
                  <h3 className="sf-h3">Du beantwortest vier kurze Fragen</h3>
                  <p className="sf-p">Statt dich durch hunderte Angebote zu klicken, wählst du einfach aus, was dir wichtig ist:</p>
                  <ul className="sf-q">
                    {QUESTIONS.map(({ icon: Icon, label, text }) => (
                      <li key={label}><span className="sf-q-ico"><Icon size={17} strokeWidth={2.2} aria-hidden="true" /></span><span><b>{label}</b>{text}</span></li>
                    ))}
                  </ul>
                  <p className="sf-note"><SlidersHorizontal size={14} strokeWidth={2.4} aria-hidden="true" />Optional: Wünsche wie</p>
                  <div className="sf-chips">{WISHES.map(w => <span key={w}>{w}</span>)}</div>
                </div>
              </li>

              {/* Schritt 2 */}
              <li className="sf-step sf-step-rev">
                <div className="sf-step-media"><img src="/images/how-it-works/step-2-analyse.webp" alt="ApeAround-Affe gleicht Reisewünsche mit Reisezielen ab" width={1400} height={1120} loading="lazy" /></div>
                <div className="sf-step-body">
                  <span className="sf-step-num">Schritt 2</span>
                  <h3 className="sf-h3">Wir gleichen deine Angaben mit unseren Reisezielen ab</h3>
                  <p className="sf-p">Jedes Reiseziel aus unserer redaktionell gepflegten Auswahl wird mit deinen Antworten verglichen: Passt die Stimmung? Ist zu deiner Reisezeit Saison? Passen Budget und Dauer?</p>
                  <ul className="sf-checks">
                    <li><Check size={16} strokeWidth={2.8} aria-hidden="true" />Über 130 Reiseziele in Europa und weltweit</li>
                    <li><Check size={16} strokeWidth={2.8} aria-hidden="true" />Reisezeit und Saison werden berücksichtigt</li>
                    <li><Check size={16} strokeWidth={2.8} aria-hidden="true" />Die passendsten Ziele landen ganz oben</li>
                  </ul>
                </div>
              </li>

              {/* Schritt 3 */}
              <li className="sf-step">
                <div className="sf-step-media"><img src="/images/how-it-works/step-3-ergebnis.webp" alt="ApeAround-Affe freut sich über seine Reisevorschläge" width={1400} height={1120} loading="lazy" /></div>
                <div className="sf-step-body">
                  <span className="sf-step-num">Schritt 3</span>
                  <h3 className="sf-h3">Du bekommst deine persönlichen Vorschläge</h3>
                  <p className="sf-p">Dein Ergebnis zeigt dir passende Reiseziele – jeweils mit Begründung, warum sie zu dir passen. Dazu Kostenüberblick, Reiseplan und Packliste.</p>
                  <p className="sf-p">Gefällt dir ein Ziel, kannst du direkt passende Unterkünfte und Angebote vergleichen. Musst du aber nicht.</p>
                  <Link href="/#reiseplaner" className="sf-link">Jetzt ausprobieren<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></Link>
                </div>
              </li>
            </ol>
          </Container>
        </section>

        {/* ── Auswertung ───────────────────────────────────────────────── */}
        <section className="sf-sec sf-sec-tint">
          <Container>
            <div className="sf-head">
              <span className="sf-eyebrow">Dein Ergebnis</span>
              <h2 className="sf-h2">Das steckt in deiner Auswertung</h2>
              <p className="sf-sub">Kein Werbeprospekt, sondern ein Überblick, mit dem du wirklich entscheiden kannst.</p>
            </div>
            <ul className="sf-grid">
              {RESULT.map(({ icon: Icon, title, text }) => (
                <li key={title} className="sf-card">
                  <span className="sf-card-ico"><Icon size={20} strokeWidth={2.1} aria-hidden="true" /></span>
                  <h3 className="sf-card-title">{title}</h3>
                  <p className="sf-card-text">{text}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* ── Vergleich ────────────────────────────────────────────────── */}
        <section className="sf-sec">
          <Container>
            <div className="sf-head">
              <span className="sf-eyebrow">Der Unterschied</span>
              <h2 className="sf-h2">Warum ApeAround anders ist</h2>
            </div>
            <div className="sf-vs">
              <div className="sf-vs-col sf-vs-old">
                <div className="sf-vs-img"><img src="/images/so-funktionierts/unterschied-klassisch.jpg" alt="Gestresster Affe vor Laptop, Prospekten und Notizzetteln" width={1000} height={563} loading="lazy" /></div>
                <div className="sf-vs-body">
                  <h3 className="sf-vs-title">Klassische Reisesuche</h3>
                  <ul>{CLASSIC.map(t => <li key={t}><X size={16} strokeWidth={2.8} aria-hidden="true" />{t}</li>)}</ul>
                </div>
              </div>
              <div className="sf-vs-col sf-vs-new">
                <div className="sf-vs-img"><img src="/images/so-funktionierts/unterschied-apearound.jpg" alt="Entspannter Affe in der Hängematte mit Blick aufs Meer" width={1000} height={563} loading="lazy" /></div>
                <div className="sf-vs-body">
                  <h3 className="sf-vs-title">Mit ApeAround</h3>
                  <ul>{APE.map(t => <li key={t}><Check size={16} strokeWidth={2.8} aria-hidden="true" />{t}</li>)}</ul>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* ── Transparenz ──────────────────────────────────────────────── */}
        <section className="sf-sec sf-sec-tint">
          <Container>
            <div className="sf-trans">
              <span className="sf-trans-ico"><ShieldCheck size={26} strokeWidth={2} aria-hidden="true" /></span>
              <div>
                <span className="sf-eyebrow">Transparenz</span>
                <h2 className="sf-h2 sf-h2-left">So bleibt ApeAround kostenlos</h2>
                <div className="sf-trans-grid">
                  <div><Gift size={18} strokeWidth={2.2} aria-hidden="true" /><p><b>Für dich kostenlos.</b> Reisefinder, Reiseziele und Ratgeber kannst du ohne Anmeldung und ohne Kosten nutzen.</p></div>
                  <div><Info size={18} strokeWidth={2.2} aria-hidden="true" /><p><b>Partnerlinks sind gekennzeichnet.</b> Buchst du über einen als „Anzeige“ markierten Link, kann ApeAround eine Provision erhalten. Am Preis ändert sich für dich nichts.</p></div>
                  <div><BadgeCheck size={18} strokeWidth={2.2} aria-hidden="true" /><p><b>Deine Angaben entscheiden.</b> Welche Reiseziele du vorgeschlagen bekommst, richtet sich nach deinen Antworten, nicht nach Provisionen.</p></div>
                  <div><Lightbulb size={18} strokeWidth={2.2} aria-hidden="true" /><p><b>Gebucht wird beim Anbieter.</b> ApeAround ist kein Reisebüro. Kosten im Ergebnis sind unverbindliche Richtwerte.</p></div>
                </div>
                <Link href="/affiliate-hinweis" className="sf-link">Mehr zum Affiliate-Hinweis<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></Link>
              </div>
            </div>
          </Container>
        </section>

        {/* ── Mehr entdecken ───────────────────────────────────────────── */}
        <section className="sf-sec">
          <Container>
            <div className="sf-head">
              <span className="sf-eyebrow">Mehr als ein Reisefinder</span>
              <h2 className="sf-h2">Alles für deine Reiseplanung</h2>
            </div>
            <ul className="sf-more">
              {MORE.map(({ href, icon: Icon, title, text }) => (
                <li key={href}>
                  <Link href={href} className="sf-more-item">
                    <span className="sf-more-ico"><Icon size={20} strokeWidth={2.1} aria-hidden="true" /></span>
                    <span className="sf-more-txt"><b>{title}</b>{text}</span>
                    <ArrowRight className="sf-more-arrow" size={17} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section className="sf-sec sf-sec-tint">
          <Container>
            <div className="sf-head">
              <span className="sf-eyebrow">Häufige Fragen</span>
              <h2 className="sf-h2">Deine Fragen – unsere Antworten</h2>
            </div>
            <div className="sf-faq">
              {FAQS.map(f => (
                <details key={f.q}>
                  <summary>{f.q}<ChevronDown size={18} strokeWidth={2.4} aria-hidden="true" /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        {/* ── Abschluss ────────────────────────────────────────────────── */}
        <section className="sf-sec sf-end-wrap">
          <Container>
            <div className="sf-end">
              <div className="sf-end-txt">
                <span className="sf-end-kicker"><Plane size={13} strokeWidth={2.4} aria-hidden="true" />Bereit?</span>
                <h2 className="sf-end-title">Finde jetzt deine passende Reiseidee</h2>
                <p className="sf-end-text">Vier Fragen, ein paar Klicks – und du hast passende Reiseziele zum Vergleichen.</p>
                <Link href="/#reiseplaner" className="sf-btn sf-btn-primary">Reisefinder starten<ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" /></Link>
                <p className="sf-end-small">Kostenlos · Ohne Anmeldung</p>
              </div>
              <div className="sf-end-media" aria-hidden="true">
                <img src="/images/reisefinder.jpg" alt="Der Reisefinder von ApeAround" width={1000} height={625} loading="lazy" />
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}

const CSS = `
.sf{background:#fff;padding-top:72px}
.sf-kicker{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(14,165,233,.1);border:1px solid rgba(14,165,233,.25);color:#0369A1;font:800 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.sf-eyebrow{display:inline-block;margin-bottom:10px;color:#0284C7;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase}
.sf-h1{margin:16px 0 16px;font:800 clamp(32px,5vw,56px)/1.08 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.025em}
.sf-h1 span{background:linear-gradient(135deg,#0EA5E9,#06B6D4);-webkit-background-clip:text;background-clip:text;color:transparent}
.sf-lede{margin:0;max-width:520px;color:#475569;font-size:clamp(16px,1.8vw,18.5px);line-height:1.7}
.sf-h2{margin:0;font:800 clamp(26px,3.4vw,40px)/1.18 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.02em}
.sf-h3{margin:8px 0 10px;font:800 clamp(20px,2.3vw,26px)/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.sf-p{margin:0 0 12px;color:#475569;font-size:16px;line-height:1.7}
.sf-sub{margin:12px auto 0;max-width:620px;color:#64748B;font-size:16.5px;line-height:1.65}
.sf-head{text-align:center;margin-bottom:clamp(32px,4.5vw,52px)}
.sf-sec{padding:clamp(56px,8vw,100px) 0}
.sf-sec-tint{background:#F8FAFF}
/* Knöpfe: am Rechner so breit wie der Text */
.sf-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.sf-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 24px;border-radius:14px;font:700 15.5px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;transition:transform .2s,box-shadow .2s,background .2s}
.sf-btn:hover{transform:translateY(-1px)}
.sf-btn-primary{background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;box-shadow:0 10px 26px rgba(14,165,233,.32)}
.sf-btn-ghost{background:#fff;color:#0F172A;border:1.5px solid #E2E8F0}
.sf-btn-ghost:hover{border-color:#BAE6FD}
.sf-link{display:inline-flex;align-items:center;gap:6px;margin-top:6px;color:#0284C7;font:700 15px/1.3 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.sf-link:hover{text-decoration:underline}
/* Hero */
.sf-hero{position:relative;overflow:hidden;padding:clamp(40px,6vw,80px) 0 clamp(24px,3vw,40px);background:radial-gradient(90% 120% at 100% 0%,#E0F2FE 0%,rgba(224,242,254,0) 60%),linear-gradient(180deg,#F0F9FF 0%,#FFFFFF 100%)}
.sf-hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(32px,5vw,72px);align-items:center}
.sf-trust{list-style:none;margin:22px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 18px;color:#334155;font-size:14.5px;font-weight:600}
.sf-trust li{display:inline-flex;align-items:center;gap:6px}
.sf-trust svg{color:#10B981}
.sf-hero-media{position:relative}
.sf-hero-media img{display:block;width:100%;height:auto;border-radius:24px;box-shadow:0 28px 60px rgba(15,23,42,.18)}
.sf-float{position:absolute;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.96);box-shadow:0 14px 34px rgba(15,23,42,.16);font-size:12.5px;color:#64748B;line-height:1.3}
.sf-float svg{flex-shrink:0;color:#0EA5E9}
.sf-float b{display:block;color:#0F172A;font-size:13.5px}
.sf-float-a{left:-18px;bottom:22%}
.sf-float-b{right:-14px;top:12%}
/* Schritte */
.sf-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:clamp(36px,6vw,72px)}
.sf-step{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(28px,5vw,64px);align-items:center}
.sf-step-rev .sf-step-media{order:2}
.sf-step-media img{display:block;width:100%;height:auto;aspect-ratio:5/4;object-fit:cover;border-radius:22px;box-shadow:0 20px 44px rgba(15,23,42,.12)}
.sf-step-num{display:inline-block;padding:6px 12px;border-radius:999px;background:#E0F2FE;color:#0369A1;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.sf-q{list-style:none;margin:4px 0 18px;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sf-q li{display:flex;gap:10px;padding:12px;border-radius:14px;background:#F8FAFF;border:1px solid #E2E8F0;font-size:13.5px;line-height:1.45;color:#64748B}
.sf-q b{display:block;color:#0F172A;font-size:14.5px;margin-bottom:2px}
.sf-q-ico{flex-shrink:0;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:#fff;border:1px solid #E2E8F0;color:#0EA5E9}
.sf-note{display:flex;align-items:center;gap:6px;margin:0 0 8px;color:#64748B;font-size:14px;font-weight:600}
.sf-chips{display:flex;flex-wrap:wrap;gap:6px}
.sf-chips span{padding:6px 11px;border-radius:999px;background:#F1F5F9;color:#334155;font-size:13px;font-weight:600}
.sf-checks{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.sf-checks li{display:flex;align-items:flex-start;gap:10px;color:#334155;font-size:15.5px;line-height:1.5;font-weight:600}
.sf-checks svg{flex-shrink:0;margin-top:2px;color:#10B981}
/* Auswertung */
.sf-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(14px,2vw,22px)}
.sf-card{padding:24px;border-radius:20px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 8px 24px rgba(15,23,42,.04);transition:transform .2s,box-shadow .2s}
.sf-card:hover{transform:translateY(-2px);box-shadow:0 16px 36px rgba(15,23,42,.08)}
.sf-card-ico{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#E0F2FE,#CFFAFE);color:#0369A1}
.sf-card-title{margin:16px 0 6px;font:800 17.5px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.sf-card-text{margin:0;color:#64748B;font-size:14.5px;line-height:1.6}
/* Vergleich */
.sf-vs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,2.5vw,28px)}
.sf-vs-col{border-radius:22px;overflow:hidden;background:#fff;border:1px solid #E2E8F0}
.sf-vs-new{border:2px solid #7DD3FC;box-shadow:0 20px 44px rgba(14,165,233,.14)}
.sf-vs-img img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
.sf-vs-old .sf-vs-img img{filter:saturate(.75)}
.sf-vs-body{padding:22px 24px 26px}
.sf-vs-title{margin:0 0 14px;font:800 20px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.sf-vs-body ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
.sf-vs-body li{display:flex;align-items:flex-start;gap:10px;font-size:15px;line-height:1.5;color:#475569}
.sf-vs-body svg{flex-shrink:0;margin-top:2px}
.sf-vs-old svg{color:#F87171}
.sf-vs-new svg{color:#10B981}
.sf-vs-new li{color:#0F172A;font-weight:600}
/* Transparenz */
.sf-trans{display:flex;gap:clamp(18px,3vw,32px);padding:clamp(24px,4vw,44px);border-radius:24px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 14px 40px rgba(15,23,42,.06)}
.sf-trans-ico{flex-shrink:0;display:grid;place-items:center;width:60px;height:60px;border-radius:18px;background:linear-gradient(135deg,#10B981,#0EA5E9);color:#fff}
.sf-h2-left{font-size:clamp(22px,2.8vw,32px);margin-bottom:20px}
.sf-trans-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 24px;margin-bottom:18px}
.sf-trans-grid>div{display:flex;gap:10px;align-items:flex-start}
.sf-trans-grid svg{flex-shrink:0;margin-top:3px;color:#0EA5E9}
.sf-trans-grid p{margin:0;color:#475569;font-size:15px;line-height:1.6}
.sf-trans-grid b{color:#0F172A}
/* Mehr entdecken */
.sf-more{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.sf-more-item{display:flex;align-items:center;gap:14px;height:100%;padding:16px 18px;border-radius:16px;border:1px solid #E2E8F0;background:#fff;text-decoration:none;color:inherit;transition:border-color .2s,background .2s,transform .2s}
.sf-more-item:hover{border-color:#BAE6FD;background:#F0F9FF;transform:translateY(-1px)}
.sf-more-ico{flex-shrink:0;display:grid;place-items:center;width:44px;height:44px;border-radius:13px;background:#F0F9FF;color:#0284C7}
.sf-more-txt{min-width:0;font-size:13.5px;line-height:1.45;color:#64748B}
.sf-more-txt b{display:block;color:#0F172A;font:700 15.5px/1.3 var(--font-heading,Poppins),sans-serif;margin-bottom:2px}
.sf-more-arrow{margin-left:auto;flex-shrink:0;color:#94A3B8}
/* FAQ */
.sf-faq{max-width:780px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.sf-faq details{border-radius:16px;background:#fff;border:1px solid #E2E8F0;transition:border-color .2s}
.sf-faq details[open]{border-color:#BAE6FD;box-shadow:0 10px 26px rgba(15,23,42,.05)}
.sf-faq summary{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 20px;cursor:pointer;list-style:none;font:700 16px/1.4 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.sf-faq summary::-webkit-details-marker{display:none}
.sf-faq summary svg{flex-shrink:0;color:#94A3B8;transition:transform .2s}
.sf-faq details[open] summary svg{transform:rotate(180deg);color:#0EA5E9}
.sf-faq details p{margin:0;padding:0 20px 20px;color:#475569;font-size:15.5px;line-height:1.7}
/* Abschluss */
.sf-end-wrap{background:#F8FAFF;padding-top:0}
.sf-end{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:stretch;border-radius:28px;background:linear-gradient(135deg,#0C1A3A 0%,#0B3D6B 55%,#0369A1 100%);color:#fff}
.sf-end-txt{padding:clamp(28px,5vw,56px)}
.sf-end-kicker{display:inline-flex;align-items:center;gap:6px;color:#7DD3FC;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.sf-end-title{margin:12px 0 10px;font:800 clamp(24px,3.2vw,36px)/1.18 var(--font-heading,Poppins),sans-serif;color:#fff}
.sf-end-text{margin:0 0 24px;max-width:440px;color:#CBD5E1;font-size:16px;line-height:1.65}
.sf-end-small{margin:12px 0 0;color:#94A3B8;font-size:13px}
.sf-end-media{position:relative;min-height:260px}
.sf-end-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:30% 40%;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 35%);mask-image:linear-gradient(90deg,transparent 0%,#000 35%)}
/* Tablet */
@media (max-width:980px){
  .sf-grid,.sf-more{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* Handy */
@media (max-width:760px){
  .sf-hero-grid,.sf-step,.sf-vs,.sf-trans-grid,.sf-end{grid-template-columns:1fr}
  .sf-hero-media{order:-1}
  .sf-float-a{left:10px;bottom:-14px}
  .sf-float-b{right:10px;top:-14px}
  .sf-step-rev .sf-step-media{order:0}
  .sf-q{grid-template-columns:1fr}
  .sf-grid,.sf-more{grid-template-columns:1fr}
  .sf-trans{flex-direction:column}
  .sf-actions .sf-btn,.sf-end .sf-btn{width:100%}
  .sf-end-media{order:-1;min-height:0;aspect-ratio:16/9}
  .sf-end-media img{-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent 100%);mask-image:linear-gradient(180deg,#000 55%,transparent 100%)}
  .sf-end-txt{padding-top:0}
}
@media (hover:none){.sf-btn:hover,.sf-card:hover,.sf-more-item:hover{transform:none}}
`;
